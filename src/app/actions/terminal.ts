"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireOwnerForAction } from "@/lib/auth";
import {
  addKeyHolder,
  addSupportMessage,
  createInstallRequest,
  createSupportRequest,
  getLockbox,
  isOwnerLockboxPaid,
  listLockboxes,
  ownerHasMembership,
  relocateLockbox,
  removeKeyHolder,
  removeLockbox,
  setLockboxMasterCode,
  updateInstallRequestStatus,
} from "@/lib/db";
import {
  notifyInstallScheduled,
  notifySupportReceived,
  notifyVirtualKeyIssued,
} from "@/lib/integrations/notify";
import {
  deleteUploadedLockboxPhoto,
  uploadLockboxPhoto,
} from "@/lib/lockbox-photo-upload";

export type ActionState = {
  error?: string;
  success?: string;
};

function revalidateOwnerAdminSurfaces() {
  revalidatePath("/terminal");
  revalidatePath("/terminal/schedule");
  revalidatePath("/terminal/support");
  revalidatePath("/admin");
  revalidatePath("/admin/installs");
  revalidatePath("/admin/orders");
  revalidatePath("/admin/support");
  revalidatePath("/admin/customers");
  revalidatePath("/admin/lockboxes");
}

export async function requestInstall(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const owner = await requireOwnerForAction();

    const addressLine1 = String(formData.get("addressLine1") || "").trim();
    const addressLine2 = String(formData.get("addressLine2") || "").trim();
    const city = String(formData.get("city") || "").trim();
    const state = String(formData.get("state") || "IL").trim();
    const zip = String(formData.get("zip") || "").trim();
    const preferredDate = String(formData.get("preferredDate") || "").trim();
    const preferredWindow =
      String(formData.get("preferredWindow") || "").trim() || "flexible";
    const notes = String(formData.get("notes") || "").trim();
    const label = String(formData.get("label") || "").trim();

    if (!addressLine1 || !city || !zip || !preferredDate) {
      return {
        error: "Address, city, ZIP, and preferred date are required.",
      };
    }

    const placement = String(formData.get("placement") || "new").trim();
    // Count unpaid reserved locks too — otherwise a second form submit
    // before checkout would look like a first activation.
    const existingBoxes = await listLockboxes(owner.id, {
      includeUnpaid: true,
    });
    const hasMembership = await ownerHasMembership(owner.id);
    const feeKind =
      placement === "convert"
        ? "convert"
        : existingBoxes.length === 0
          ? "activation"
          : "additional";

    const convertPhoto =
      feeKind === "convert" ? formData.get("photo") : null;
    const convertCaption =
      feeKind === "convert"
        ? String(formData.get("caption") || "").trim()
        : "";
    if (
      convertPhoto instanceof File &&
      convertPhoto.size > 0 &&
      convertPhoto.size > 5 * 1024 * 1024
    ) {
      return { error: "Photo must be 5 MB or smaller." };
    }
    if (
      convertPhoto instanceof File &&
      convertPhoto.size > 0 &&
      !/^image\/(jpeg|png|webp|gif)$/.test(convertPhoto.type)
    ) {
      return { error: "Use a JPEG, PNG, WebP, or GIF image." };
    }

    const { lockbox } = await createInstallRequest({
      ownerId: owner.id,
      addressLine1,
      addressLine2: addressLine2 || undefined,
      city,
      state,
      zip,
      preferredDate,
      preferredWindow,
      notes: notes || undefined,
      label: label || undefined,
      feeKind,
      hasMembership,
    });

    if (convertPhoto instanceof File && convertPhoto.size > 0) {
      const uploaded = await uploadLockboxPhoto({
        lockboxId: lockbox.id,
        file: convertPhoto,
        caption: convertCaption || "Where my lockbox is located",
        uploadedById: owner.id,
        uploadedByRole: "owner",
        ownerId: owner.id,
      });
      if (!uploaded.ok) {
        return { error: uploaded.error };
      }
    }

    await notifyInstallScheduled({
      ownerEmail: owner.email,
      ownerName: owner.name,
      address: `${addressLine1}, ${city}, ${state} ${zip}`,
      preferredDate,
      preferredWindow,
    });

    revalidateOwnerAdminSurfaces();
    revalidatePath("/terminal/billing");
    const purchase =
      feeKind === "convert"
        ? "convert"
        : feeKind === "additional"
          ? "additional"
          : "1";
    redirect(
      `/terminal/billing?purchase=${purchase}&box=${encodeURIComponent(lockbox.id)}`,
    );
  } catch (err) {
    unstable_rethrow(err);
    console.error("[loksy:terminal:install]", err);
    return {
      error:
        err instanceof Error
          ? err.message
          : "Could not schedule this install — try again.",
    };
  }
}

export async function relocateOwnedLockbox(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const owner = await requireOwnerForAction();
  const lockboxId = String(formData.get("lockboxId") || "").trim();
  const addressLine1 = String(formData.get("addressLine1") || "").trim();
  const addressLine2 = String(formData.get("addressLine2") || "").trim();
  const city = String(formData.get("city") || "").trim();
  const state = String(formData.get("state") || "IL").trim();
  const zip = String(formData.get("zip") || "").trim();
  const preferredDate = String(formData.get("preferredDate") || "").trim();
  const preferredWindow =
    String(formData.get("preferredWindow") || "").trim() || "flexible";
  const notes = String(formData.get("notes") || "").trim();
  const label = String(formData.get("label") || "").trim();

  if (!lockboxId || !addressLine1 || !city || !zip || !preferredDate) {
    return { error: "Address, city, ZIP, and preferred date are required." };
  }

  if (!(await isOwnerLockboxPaid(owner.id, lockboxId))) {
    return {
      error: "Complete payment before relocating this virtual lock.",
    };
  }

  try {
    const result = await relocateLockbox({
      ownerId: owner.id,
      lockboxId,
      addressLine1,
      addressLine2: addressLine2 || undefined,
      city,
      state,
      zip,
      preferredDate,
      preferredWindow,
      notes: notes || undefined,
      label: label || undefined,
    });

    if (!result) {
      return { error: "Lockbox not found." };
    }

    await notifyInstallScheduled({
      ownerEmail: owner.email,
      ownerName: owner.name,
      address: `${addressLine1}, ${city}, ${state} ${zip}`,
      preferredDate,
      preferredWindow,
    });

    revalidateOwnerAdminSurfaces();
    revalidatePath(`/terminal/boxes/${lockboxId}`);
    revalidatePath("/terminal/install");
    redirect(`/terminal/boxes/${lockboxId}?relocated=1`);
  } catch (err) {
    // redirect() throws NEXT_REDIRECT — must not surface as form error text.
    unstable_rethrow(err);
    console.error("[loksy:terminal:relocate]", err);
    return {
      error:
        err instanceof Error
          ? err.message
          : "Could not schedule this relocation — try again.",
    };
  }
}

export async function removeOwnedLockbox(formData: FormData): Promise<void> {
  const owner = await requireOwnerForAction();
  const lockboxId = String(formData.get("lockboxId") || "").trim();
  if (!lockboxId) return;

  await removeLockbox(owner.id, lockboxId);
  revalidateOwnerAdminSurfaces();
  redirect("/terminal");
}

export async function schedulePublicInstall(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  // Public schedule CTA: create account path via signup with install intent
  const preferredDate = String(formData.get("preferredDate") || "").trim();
  const preferredWindow =
    String(formData.get("preferredWindow") || "").trim() || "flexible";
  const addressLine1 = String(formData.get("addressLine1") || "").trim();
  const city = String(formData.get("city") || "").trim();
  const zip = String(formData.get("zip") || "").trim();

  if (!preferredDate || !addressLine1 || !city || !zip) {
    return {
      error: "Pick a preferred date and service-area address to continue.",
    };
  }

  const params = new URLSearchParams({
    preferredDate,
    preferredWindow,
    addressLine1,
    city,
    zip,
    state: "IL",
  });

  redirect(`/signup?${params.toString()}`);
}

export type PhotoActionState = {
  error?: string;
  success?: string;
};

export async function uploadLockboxInstallPhoto(
  _prev: PhotoActionState,
  formData: FormData,
): Promise<PhotoActionState> {
  const owner = await requireOwnerForAction();
  const lockboxId = String(formData.get("lockboxId") || "").trim();
  const caption = String(formData.get("caption") || "").trim();
  const file = formData.get("photo");

  if (!lockboxId) return { error: "Lockbox is required." };
  if (!(file instanceof File)) return { error: "Choose a photo to upload." };

  const result = await uploadLockboxPhoto({
    lockboxId,
    file,
    caption,
    uploadedById: owner.id,
    uploadedByRole: "owner",
    ownerId: owner.id,
  });

  if (!result.ok) return { error: result.error };

  revalidatePath(`/terminal/boxes/${lockboxId}`);
  revalidatePath("/admin/lockboxes");
  return { success: "Photo added." };
}

export async function deleteLockboxInstallPhoto(
  formData: FormData,
): Promise<void> {
  const owner = await requireOwnerForAction();
  const lockboxId = String(formData.get("lockboxId") || "").trim();
  const photoId = String(formData.get("photoId") || "").trim();
  await deleteUploadedLockboxPhoto({
    lockboxId,
    photoId,
    ownerId: owner.id,
  });
  revalidatePath(`/terminal/boxes/${lockboxId}`);
  revalidatePath("/admin/lockboxes");
}

export async function setInstallStatus(
  requestId: string,
  status: "scheduled" | "canceled",
): Promise<void> {
  const owner = await requireOwnerForAction();
  // Owners may cancel (or keep scheduled). Completing installs / fulfilling
  // orders is admin-only so unpaid fees cannot be bypassed.
  await updateInstallRequestStatus(owner.id, requestId, status);
  revalidateOwnerAdminSurfaces();
}

function mintFourDigitCode(): string {
  return String(1000 + Math.floor(Math.random() * 9000));
}

function parseFourDigitCode(raw: string): string | null {
  const code = raw.trim();
  return /^\d{4}$/.test(code) ? code : null;
}

/** Owner mints a random 4-digit unlock code or sets a custom one. */
export async function setMasterUnlockCode(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const owner = await requireOwnerForAction();
  const lockboxId = String(formData.get("lockboxId") || "").trim();
  const mode = String(formData.get("mode") || "").trim(); // mint | custom

  if (!lockboxId) {
    return { error: "Lockbox is required." };
  }
  if (!(await isOwnerLockboxPaid(owner.id, lockboxId))) {
    return { error: "Complete payment before setting an unlock code." };
  }

  const code =
    mode === "mint"
      ? mintFourDigitCode()
      : parseFourDigitCode(String(formData.get("code") || ""));

  if (!code) {
    return { error: "Enter a 4-digit code (0000–9999), or mint one." };
  }

  const box = await setLockboxMasterCode(owner.id, lockboxId, code);
  if (!box) {
    return { error: "Lockbox not found." };
  }

  revalidatePath("/terminal");
  revalidatePath(`/terminal/boxes/${lockboxId}`);
  revalidatePath("/terminal/access");
  revalidatePath("/admin/lockboxes");
  revalidatePath(`/admin/customers/${owner.id}`);
  revalidatePath("/admin/installs");

  return {
    success:
      mode === "mint"
        ? `Minted unlock code ${code}.`
        : `Unlock code set to ${code}.`,
  };
}

export async function addAccessCode(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const owner = await requireOwnerForAction();
  const lockboxId = String(formData.get("lockboxId") || "");
  const name = String(formData.get("name") || "").trim();
  const code = String(formData.get("code") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const notes = String(formData.get("notes") || "").trim();

  if (!lockboxId || !name || !code) {
    return { error: "Lockbox, name, and code are required." };
  }
  if (!email || !email.includes("@")) {
    return { error: "Email is required — the access code is sent by email." };
  }
  if (!(await isOwnerLockboxPaid(owner.id, lockboxId))) {
    return { error: "Complete payment before managing access codes." };
  }

  const box = await addKeyHolder(owner.id, lockboxId, {
    name,
    code,
    email,
    notes: notes || undefined,
  });

  if (!box) {
    return { error: "Lockbox not found." };
  }

  const mailed = await notifyVirtualKeyIssued({
    recipientEmail: email,
    recipientName: name,
    lockLabel: box.label,
    address: `${box.addressLine1}, ${box.city}, ${box.state} ${box.zip}`,
    code,
    ownerName: owner.name,
    notes: notes || undefined,
  });

  revalidatePath("/terminal/access");
  revalidatePath(`/terminal/boxes/${lockboxId}`);

  if (!mailed.ok) {
    return {
      error: `Key saved, but email failed: ${mailed.error}`,
    };
  }
  if (mailed.mode === "sample") {
    return {
      success:
        "Virtual key saved — email is sample-only here (Resend not in this process env). Real sends need the published app with RESEND_API_KEY.",
    };
  }
  return { success: "Virtual key issued — access code emailed." };
}

export async function deleteAccessCode(formData: FormData): Promise<void> {
  const owner = await requireOwnerForAction();
  const lockboxId = String(formData.get("lockboxId") || "");
  const keyHolderId = String(formData.get("keyHolderId") || "");
  await removeKeyHolder(owner.id, lockboxId, keyHolderId);
  revalidatePath("/terminal/access");
  revalidatePath(`/terminal/boxes/${lockboxId}`);
}

export async function submitSupport(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const owner = await requireOwnerForAction();
  const subject = String(formData.get("subject") || "").trim();
  const message = String(formData.get("message") || "").trim();
  const lockboxId = String(formData.get("lockboxId") || "").trim();

  if (!subject || !message) {
    return { error: "Subject and message are required." };
  }

  const request = await createSupportRequest({
    ownerId: owner.id,
    subject,
    message,
    lockboxId: lockboxId || undefined,
  });

  const box = lockboxId ? await getLockbox(owner.id, lockboxId) : null;

  await notifySupportReceived({
    ownerEmail: owner.email,
    ownerName: owner.name,
    subject,
    message,
    lockboxLabel: box
      ? `${box.label} — ${box.addressLine1}`
      : undefined,
  });

  revalidateOwnerAdminSurfaces();
  redirect(`/terminal/support/${request.id}`);
}

export async function replyOwnerSupport(
  requestId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const owner = await requireOwnerForAction();
  const body = String(formData.get("body") || "").trim();
  if (!body) return { error: "Write a reply before sending." };

  const updated = await addSupportMessage({
    requestId,
    authorRole: "owner",
    authorId: owner.id,
    body,
    ownerId: owner.id,
  });
  if (!updated) return { error: "Thread not found." };

  revalidateOwnerAdminSurfaces();
  revalidatePath(`/terminal/support/${requestId}`);
  revalidatePath(`/admin/support/${requestId}`);
  return { success: "Reply sent." };
}

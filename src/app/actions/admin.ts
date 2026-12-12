"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdminForAction } from "@/lib/auth";
import {
  addSupportMessage,
  findUserById,
  listAllSupportRequests,
  releaseLockboxRelocationRedemption,
  updateInstallRequestStatusAsAdmin,
  updatePricingSettings,
  updateSupportStatusAsAdmin,
} from "@/lib/db";
import {
  notifyOwnerInstallStatus,
  notifyOwnerSupportStatus,
} from "@/lib/integrations/notify";
import {
  deleteUploadedLockboxPhoto,
  uploadLockboxPhoto,
} from "@/lib/lockbox-photo-upload";
import { formatMoney, PRICING } from "@/lib/pricing";

function revalidateAdminBusiness() {
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/installs");
  revalidatePath("/admin/orders");
  revalidatePath("/admin/payments");
  revalidatePath("/admin/pricing");
  revalidatePath("/admin/lockboxes");
  revalidatePath("/admin/customers");
  revalidatePath("/admin/support");
  revalidatePath("/terminal");
  revalidatePath("/terminal/schedule");
  revalidatePath("/terminal/support");
  revalidatePath("/terminal/billing");
  revalidatePath("/terminal/install");
}

export type PricingActionState = {
  error?: string;
  ok?: string;
};

function parseAmount(raw: FormDataEntryValue | null, label: string): number | { error: string } {
  const value = Number(String(raw ?? "").trim());
  if (!Number.isFinite(value) || value < 0) {
    return { error: `${label} must be a non-negative number.` };
  }
  return Math.round(value);
}

export type AdminPhotoActionState = {
  error?: string;
  success?: string;
};

export async function uploadAdminLockboxPhoto(
  _prev: AdminPhotoActionState,
  formData: FormData,
): Promise<AdminPhotoActionState> {
  const admin = await requireAdminForAction();
  const lockboxId = String(formData.get("lockboxId") || "").trim();
  const caption = String(formData.get("caption") || "").trim();
  const file = formData.get("photo");

  if (!lockboxId) return { error: "Lockbox is required." };
  if (!(file instanceof File)) return { error: "Choose a photo to upload." };

  const result = await uploadLockboxPhoto({
    lockboxId,
    file,
    caption,
    uploadedById: admin.id,
    uploadedByRole: "admin",
  });

  if (!result.ok) return { error: result.error };

  revalidateAdminBusiness();
  revalidatePath(`/terminal/boxes/${lockboxId}`);
  return { success: "Photo added." };
}

export async function deleteAdminLockboxPhoto(
  formData: FormData,
): Promise<void> {
  await requireAdminForAction();
  const lockboxId = String(formData.get("lockboxId") || "").trim();
  const photoId = String(formData.get("photoId") || "").trim();
  await deleteUploadedLockboxPhoto({ lockboxId, photoId });
  revalidateAdminBusiness();
  revalidatePath(`/terminal/boxes/${lockboxId}`);
}

export async function releaseAdminRelocationRedemption(
  formData: FormData,
): Promise<void> {
  await requireAdminForAction();
  const ownerId = String(formData.get("ownerId") || "").trim();
  const lockboxId = String(formData.get("lockboxId") || "").trim();
  if (!ownerId || !lockboxId) return;
  await releaseLockboxRelocationRedemption(ownerId, lockboxId);
  revalidateAdminBusiness();
  revalidatePath(`/admin/customers/${ownerId}`);
  revalidatePath(`/terminal/boxes/${lockboxId}`);
  revalidatePath("/terminal/install");
}

export async function setAdminInstallStatus(
  requestId: string,
  status: "scheduled" | "completed" | "canceled",
): Promise<void> {
  await requireAdminForAction();
  const updated = await updateInstallRequestStatusAsAdmin(requestId, status);
  if (updated && (status === "completed" || status === "canceled")) {
    const owner = await findUserById(updated.ownerId);
    if (owner) {
      await notifyOwnerInstallStatus({
        ownerEmail: owner.email,
        ownerName: owner.name,
        address: `${updated.addressLine1}, ${updated.city}, ${updated.state} ${updated.zip}`,
        status,
      });
    }
  }
  revalidateAdminBusiness();
}

export async function setAdminSupportStatus(
  requestId: string,
  status: "open" | "in_progress" | "resolved",
): Promise<void> {
  await requireAdminForAction();
  const before = (await listAllSupportRequests()).find((r) => r.id === requestId);
  const updated = await updateSupportStatusAsAdmin(requestId, status);
  if (
    updated &&
    before &&
    before.status !== status &&
    (status === "in_progress" || status === "resolved")
  ) {
    const owner = await findUserById(updated.ownerId);
    if (owner) {
      await notifyOwnerSupportStatus({
        ownerEmail: owner.email,
        ownerName: owner.name,
        subject: updated.subject,
        status,
      });
    }
  }
  revalidateAdminBusiness();
  revalidatePath(`/admin/support/${requestId}`);
  revalidatePath(`/terminal/support/${requestId}`);
}

export type AdminSupportReplyState = {
  error?: string;
  success?: string;
};

export async function replyAdminSupport(
  requestId: string,
  _prev: AdminSupportReplyState,
  formData: FormData,
): Promise<AdminSupportReplyState> {
  const admin = await requireAdminForAction();
  const body = String(formData.get("body") || "").trim();
  if (!body) return { error: "Write a reply before sending." };

  const updated = await addSupportMessage({
    requestId,
    authorRole: "admin",
    authorId: admin.id,
    body,
  });
  if (!updated) return { error: "Thread not found." };

  const owner = await findUserById(updated.ownerId);
  if (owner) {
    await notifyOwnerSupportStatus({
      ownerEmail: owner.email,
      ownerName: owner.name,
      subject: updated.subject,
      status: "in_progress",
    });
  }

  revalidateAdminBusiness();
  revalidatePath(`/admin/support/${requestId}`);
  revalidatePath(`/terminal/support/${requestId}`);
  return { success: "Reply sent to owner." };
}

export async function saveAdminPricing(
  _prev: PricingActionState,
  formData: FormData,
): Promise<PricingActionState> {
  await requireAdminForAction();

  const lockbox = parseAmount(formData.get("lockboxAmount"), "Lockbox");
  const install = parseAmount(formData.get("installFeeAmount"), "Install fee");
  const conversion = parseAmount(
    formData.get("conversionFeeAmount"),
    "Conversion fee",
  );

  for (const parsed of [lockbox, install, conversion]) {
    if (typeof parsed === "object") return parsed;
  }

  const pricing = await updatePricingSettings({
    // Keep “starting at” display aligned with Starter; tiers live in code.
    membershipAmount: PRICING.subscriptionAmount,
    lockboxAmount: lockbox as number,
    installFeeAmount: install as number,
    conversionFeeAmount: conversion as number,
  });

  updateTag("pricing");
  revalidateAdminBusiness();
  return {
    ok: `Saved. New lock ${formatMoney(pricing.lockboxAmount + pricing.installFeeAmount)} · convert ${formatMoney(pricing.conversionFeeAmount)}. Membership tiers stay Starter/Professional/Business.`,
  };
}

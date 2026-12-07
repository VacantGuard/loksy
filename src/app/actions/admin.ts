"use server";

import { revalidatePath } from "next/cache";
import { requireAdminForAction } from "@/lib/auth";
import {
  findUserById,
  listAllSupportRequests,
  updateInstallRequestStatusAsAdmin,
  updateSupportStatusAsAdmin,
} from "@/lib/db";
import {
  notifyOwnerInstallStatus,
  notifyOwnerSupportStatus,
} from "@/lib/integrations/notify";

function revalidateAdminBusiness() {
  revalidatePath("/admin");
  revalidatePath("/admin/installs");
  revalidatePath("/admin/orders");
  revalidatePath("/admin/payments");
  revalidatePath("/admin/lockboxes");
  revalidatePath("/admin/customers");
  revalidatePath("/admin/support");
  revalidatePath("/terminal");
  revalidatePath("/terminal/schedule");
  revalidatePath("/terminal/support");
  revalidatePath("/terminal/billing");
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
}

"use server";

import { revalidatePath } from "next/cache";
import { requireAdminForAction } from "@/lib/auth";
import {
  updateInstallRequestStatusAsAdmin,
  updateSupportStatusAsAdmin,
} from "@/lib/db";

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
  await updateInstallRequestStatusAsAdmin(requestId, status);
  revalidateAdminBusiness();
}

export async function setAdminSupportStatus(
  requestId: string,
  status: "open" | "in_progress" | "resolved",
): Promise<void> {
  await requireAdminForAction();
  await updateSupportStatusAsAdmin(requestId, status);
  revalidateAdminBusiness();
}

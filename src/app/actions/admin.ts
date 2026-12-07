"use server";

import { revalidatePath } from "next/cache";
import { requireAdminForAction } from "@/lib/auth";
import { updateInstallRequestStatusAsAdmin } from "@/lib/db";

export async function setAdminInstallStatus(
  requestId: string,
  status: "scheduled" | "completed" | "canceled",
): Promise<void> {
  await requireAdminForAction();
  await updateInstallRequestStatusAsAdmin(requestId, status);
  revalidatePath("/admin");
  revalidatePath("/admin/lockboxes");
  revalidatePath("/terminal");
  revalidatePath("/terminal/schedule");
}

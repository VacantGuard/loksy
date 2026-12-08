"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  createInstallRequest,
  createUser,
  findUserByEmail,
  verifyPassword,
} from "@/lib/db";
import { notifyInstallScheduled } from "@/lib/integrations/notify";
import { clearSession, setSession } from "@/lib/session";

export type AuthState = {
  error?: string;
};

export async function signup(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  const acceptTerms = String(formData.get("acceptTerms") || "") === "1";

  if (!name || !email || password.length < 8 || !acceptTerms) {
    return {
      error:
        "Name, email, a password of at least 8 characters, and accepting the Terms are required.",
    };
  }

  const intentDate = String(formData.get("intentDate") || "").trim();
  const intentWindow = String(formData.get("intentWindow") || "").trim();
  const intentAddress = String(formData.get("intentAddress") || "").trim();
  const intentCity = String(formData.get("intentCity") || "").trim();
  const intentZip = String(formData.get("intentZip") || "").trim();
  const intentState = String(formData.get("intentState") || "IL").trim();

  let redirectTo = "/terminal";

  try {
    const user = await createUser({ name, email, password });
    await setSession({ userId: user.id });

    if (intentDate && intentWindow && intentAddress && intentCity && intentZip) {
      const { lockbox } = await createInstallRequest({
        ownerId: user.id,
        addressLine1: intentAddress,
        city: intentCity,
        state: intentState || "IL",
        zip: intentZip,
        preferredDate: intentDate,
        preferredWindow: intentWindow,
      });
      await notifyInstallScheduled({
        ownerEmail: user.email,
        ownerName: user.name,
        address: `${intentAddress}, ${intentCity}, ${intentState || "IL"} ${intentZip}`,
        preferredDate: intentDate,
        preferredWindow: intentWindow,
      });
      revalidatePath("/admin");
      revalidatePath("/admin/installs");
      revalidatePath("/admin/orders");
      revalidatePath("/terminal/billing");
      redirectTo = `/terminal/billing?purchase=1&box=${encodeURIComponent(lockbox.id)}`;
    }
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Could not create account.",
    };
  }

  redirect(redirectTo);
}

export async function login(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");

  const user = await findUserByEmail(email);
  if (!user || !(await verifyPassword(user, password))) {
    return { error: "Invalid email or password." };
  }

  await setSession({ userId: user.id });
  redirect(user.role === "admin" ? "/admin" : "/terminal");
}

export async function logout(): Promise<void> {
  await clearSession();
  redirect("/");
}

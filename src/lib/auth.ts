import "server-only";

import { redirect } from "next/navigation";
import { getSession } from "./session";
import { findUserById } from "./db";
import type { UserRole } from "./types";

export type Account = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
};

export type Owner = {
  id: string;
  email: string;
  name: string;
};

export type Admin = {
  id: string;
  email: string;
  name: string;
};

async function loadAccount(): Promise<Account | null> {
  const { userId } = await getSession();
  if (!userId) return null;

  const user = await findUserById(userId);
  if (!user) return null;

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role ?? "owner",
  };
}

/** Cached private read for RSC UI behind Suspense. */
export async function getCurrentAccount(): Promise<Account | null> {
  "use cache: private";
  return loadAccount();
}

export async function getCurrentOwner(): Promise<Owner | null> {
  "use cache: private";
  const account = await loadAccount();
  if (!account || account.role !== "owner") return null;
  return { id: account.id, email: account.email, name: account.name };
}

export async function requireOwner(): Promise<Owner> {
  // Fresh session/store read — do not use private cache here. After signup/login
  // redirects, a cached null account would bounce owners back to /login.
  const account = await loadAccount();
  if (!account) redirect("/login");
  if (account.role === "admin") redirect("/admin");
  if (account.role !== "owner") redirect("/login");
  return { id: account.id, email: account.email, name: account.name };
}

export async function requireOwnerForAction(): Promise<Owner> {
  const account = await loadAccount();
  if (!account || account.role !== "owner") {
    redirect("/login");
  }
  return { id: account.id, email: account.email, name: account.name };
}

export async function requireAdmin(): Promise<Admin> {
  const account = await loadAccount();
  if (!account) redirect("/login");
  if (account.role !== "admin") redirect("/terminal");
  return { id: account.id, email: account.email, name: account.name };
}

export async function requireAdminForAction(): Promise<Admin> {
  const account = await loadAccount();
  if (!account || account.role !== "admin") {
    redirect("/login");
  }
  return { id: account.id, email: account.email, name: account.name };
}

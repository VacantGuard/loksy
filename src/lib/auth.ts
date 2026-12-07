import "server-only";

import { redirect } from "next/navigation";
import { getSession } from "./session";
import { findUserById } from "./db";

export type Owner = {
  id: string;
  email: string;
  name: string;
};

async function loadOwner(): Promise<Owner | null> {
  const { userId } = await getSession();
  if (!userId) return null;

  const user = await findUserById(userId);
  if (!user) return null;

  return { id: user.id, email: user.email, name: user.name };
}

/** Cached private read for RSC UI behind Suspense. */
export async function getCurrentOwner(): Promise<Owner | null> {
  "use cache: private";
  return loadOwner();
}

/**
 * Prefer this in RSC pages/layouts so iron-session's time check
 * stays inside a private cache scope.
 */
export async function requireOwner(): Promise<Owner> {
  const owner = await getCurrentOwner();
  if (!owner) {
    redirect("/login");
  }
  return owner;
}

/** Uncached owner for Server Actions / mutations. */
export async function requireOwnerForAction(): Promise<Owner> {
  const owner = await loadOwner();
  if (!owner) {
    redirect("/login");
  }
  return owner;
}

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Client replace — avoids Server Component redirect() aborting React's prerender timing. */
export function ClientRedirect({ href }: { href: string }) {
  const router = useRouter();

  useEffect(() => {
    router.replace(href);
  }, [href, router]);

  return <p className="text-sm text-fog">Redirecting…</p>;
}

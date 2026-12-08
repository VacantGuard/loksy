import { requireOwner } from "@/lib/auth";
import { listLockboxes } from "@/lib/db";
import { AccessManager } from "./access-manager";

export const metadata = {
  title: "Virtual keys",
};

export const instant = false;

export default async function AccessPage() {
  const owner = await requireOwner();
  const boxes = await listLockboxes(owner.id);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-3xl font-bold text-ink">Virtual keys</h1>
      <p className="mt-2 text-sm text-slate">
        Mint codes for people who need access. Codes are emailed to the key
        holder — only you sign in; they never get a terminal login.
      </p>
      <div className="mt-8">
        <AccessManager
          boxes={boxes.map((b) => ({
            id: b.id,
            label: b.label,
            address: `${b.addressLine1}, ${b.city}`,
            masterCode: b.masterCode,
            keyHolders: b.keyHolders,
          }))}
        />
      </div>
    </div>
  );
}

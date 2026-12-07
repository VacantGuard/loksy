import { requireOwner } from "@/lib/auth";
import { listLockboxes } from "@/lib/db";
import { AccessManager } from "./access-manager";

export const metadata = {
  title: "Codes & key holders",
};

export default async function AccessPage() {
  const owner = await requireOwner();
  const boxes = await listLockboxes(owner.id);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-3xl font-bold text-ink">Codes & key holders</h1>
      <p className="mt-2 text-sm text-slate">
        Only you sign in. Share codes with people who need access — they never get a
        terminal login.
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

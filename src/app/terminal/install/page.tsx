import { requireOwner } from "@/lib/auth";
import { listLockboxes, ownerHasMembership } from "@/lib/db";
import { InstallForm } from "./install-form";

export const metadata = {
  title: "Activate virtual lock",
};

export default async function InstallRequestPage() {
  const owner = await requireOwner();
  const boxes = await listLockboxes(owner.id);
  const hasMembership = await ownerHasMembership(owner.id);
  const needsPurchase = boxes.length === 0;

  return (
    <InstallForm
      needsPurchase={needsPurchase}
      existingCount={boxes.length}
      hasMembership={hasMembership}
      ownedLocks={boxes.map((box) => ({
        id: box.id,
        label: box.label,
        addressLine1: box.addressLine1,
        city: box.city,
        state: box.state,
        zip: box.zip,
      }))}
    />
  );
}

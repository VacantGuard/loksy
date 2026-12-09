import { requireOwner } from "@/lib/auth";
import {
  getLivePricing,
  getLockboxRelocationStatus,
  listLockboxes,
  ownerHasMembership,
} from "@/lib/db";
import { InstallForm } from "./install-form";

export const metadata = {
  title: "Activate digital lock",
};

export const instant = false;

export default async function InstallRequestPage() {
  const owner = await requireOwner();
  const boxes = await listLockboxes(owner.id);
  const [hasMembership, pricing] = await Promise.all([
    ownerHasMembership(owner.id),
    getLivePricing(),
  ]);
  const needsPurchase = boxes.length === 0;
  const ownedLocks = await Promise.all(
    boxes.map(async (box) => {
      const relocation = await getLockboxRelocationStatus(owner.id, box.id);
      return {
        id: box.id,
        label: box.label,
        addressLine1: box.addressLine1,
        city: box.city,
        state: box.state,
        zip: box.zip,
        complimentaryAvailable: relocation.complimentaryAvailable,
        pendingAmendable: relocation.pendingAmendable,
        periodKey: relocation.periodKey,
      };
    }),
  );

  return (
    <InstallForm
      needsPurchase={needsPurchase}
      existingCount={boxes.length}
      hasMembership={hasMembership}
      pricing={{
        lockboxAmount: pricing.lockboxAmount,
        installFeeAmount: pricing.installFeeAmount,
        conversionFeeAmount: pricing.conversionFeeAmount,
      }}
      ownedLocks={ownedLocks}
    />
  );
}

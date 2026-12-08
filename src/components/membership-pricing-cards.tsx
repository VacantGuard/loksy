import Link from "next/link";
import {
  MEMBERSHIP_PLAN_LIST,
  maxMonthlyRelocations,
} from "@/lib/membership-plans";
import { formatMoney } from "@/lib/pricing";

export function MembershipPricingCards({
  setupTotal,
  ctaHref = "#schedule",
}: {
  setupTotal: string;
  ctaHref?: string;
}) {
  return (
    <div className="mt-12 grid gap-6 lg:grid-cols-3">
      {MEMBERSHIP_PLAN_LIST.map((plan) => {
        const featured = plan.id === "professional";
        return (
          <div
            key={plan.id}
            className={`rounded-2xl border px-6 py-8 sm:px-7 ${
              featured
                ? "border-brass/40 bg-loksy-white shadow-[0_8px_32px_rgba(20,35,61,0.08)]"
                : "border-steel/10 bg-paper/80"
            }`}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brass">
              {plan.name}
            </p>
            <p className="mt-2 text-sm font-medium text-slate">{plan.audience}</p>
            <p className="font-display mt-4 text-5xl font-bold text-ink">
              {formatMoney(plan.amount)}
              <span className="text-lg font-semibold text-fog">/mo</span>
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate">
              {plan.summary}
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-steel">
              <li>
                Up to {plan.maxActiveBoxes} active lockbox
                {plan.maxActiveBoxes === 1 ? "" : "es"}
              </li>
              <li>
                1 complimentary relocation per active lockbox per month
                {plan.maxActiveBoxes > 1
                  ? ` (up to ${maxMonthlyRelocations(plan)} at full capacity)`
                  : ""}
              </li>
              <li>Unlimited virtual keys · live codes · owner terminal</li>
              <li>New lockbox setup separate: {setupTotal} each</li>
            </ul>
            <Link
              href={
                ctaHref.startsWith("#")
                  ? `/?plan=${plan.id}${ctaHref}`
                  : `${ctaHref}${ctaHref.includes("?") ? "&" : "?"}plan=${plan.id}`
              }
              className={`mt-8 inline-flex w-full justify-center ${
                featured ? "btn-primary" : "btn-secondary-light"
              }`}
            >
              Choose {plan.name}
            </Link>
          </div>
        );
      })}
    </div>
  );
}

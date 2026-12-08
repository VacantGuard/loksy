"use client";

import Link from "next/link";
import { useState } from "react";
import {
  MEMBERSHIP_PLAN_LIST,
  maxMonthlyRelocations,
  type MembershipPlanId,
} from "@/lib/membership-plans";
import { formatMoney } from "@/lib/pricing";

type HoverTarget = "setup" | MembershipPlanId | null;

function ctaClass(active: boolean) {
  return `mt-8 inline-flex w-full justify-center transition ${
    active
      ? "btn-primary cta-pulse scale-[1.02]"
      : "btn-secondary-light opacity-70"
  }`;
}

export function MembershipPricingCards({
  setupTotal,
  lockboxAmount,
  installFeeAmount,
  convertWith,
  convertWithout,
  membershipFrom,
  ctaHref = "#schedule",
}: {
  setupTotal: string;
  lockboxAmount: string;
  installFeeAmount: string;
  convertWith: string;
  convertWithout: string;
  membershipFrom: string;
  ctaHref?: string;
}) {
  const [hovered, setHovered] = useState<HoverTarget>("setup");

  function planHref(planId: MembershipPlanId) {
    return ctaHref.startsWith("#")
      ? `/?plan=${planId}${ctaHref}`
      : `${ctaHref}${ctaHref.includes("?") ? "&" : "?"}plan=${planId}`;
  }

  return (
    <div className="mt-12 space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div
          className={`rounded-2xl border px-6 py-8 transition sm:px-8 ${
            hovered === "setup"
              ? "border-brass/45 bg-loksy-white shadow-[0_8px_32px_rgba(20,35,61,0.08)]"
              : "border-steel/10 bg-paper/80"
          }`}
          onMouseEnter={() => setHovered("setup")}
          onFocusCapture={() => setHovered("setup")}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brass">
            One-time setup
          </p>
          <p className="font-display mt-3 text-5xl font-bold text-ink">
            {setupTotal}
          </p>
          <p className="mt-2 text-sm text-slate">
            New lockbox: {lockboxAmount} hardware + {installFeeAmount}{" "}
            installation. Paid per box — not included in membership.
          </p>
          <ul className="mt-6 space-y-2.5 text-sm text-steel">
            <li>
              Convert owned lockbox: {convertWith} with membership, or{" "}
              {convertWithout} without
            </li>
            <li>Paid before the virtual lock appears in your terminal</li>
          </ul>
          <Link
            href={ctaHref.startsWith("#") ? `/${ctaHref}` : ctaHref}
            className={ctaClass(hovered === "setup")}
          >
            Get Started
          </Link>
        </div>

        <div
          className={`rounded-2xl border px-6 py-8 transition sm:px-8 ${
            hovered !== "setup" && hovered !== null
              ? "border-brass/45 bg-loksy-white shadow-[0_8px_32px_rgba(20,35,61,0.08)]"
              : "border-steel/10 bg-paper/80"
          }`}
          onMouseEnter={() => {
            if (hovered === "setup" || hovered === null) {
              setHovered("professional");
            }
          }}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brass">
            Owner membership
          </p>
          <p className="font-display mt-3 text-5xl font-bold text-ink">
            {membershipFrom.replace(/\/.*/, "")}
            <span className="text-lg font-semibold text-fog">/mo+</span>
          </p>
          <p className="mt-2 text-sm text-slate">
            Memberships starting at {membershipFrom} per owner account. Hover a
            plan below — Get Started follows what you&apos;re looking at.
          </p>
          <ul className="mt-6 space-y-2.5 text-sm text-steel">
            <li>Starter, Professional, and Business tiers</li>
            <li>1 complimentary relocation per active lockbox / month</li>
            <li>Unlimited virtual keys · live codes · owner terminal</li>
          </ul>
          <Link
            href={planHref(
              hovered !== "setup" && hovered ? hovered : "professional",
            )}
            className={ctaClass(hovered !== "setup")}
            onMouseEnter={() =>
              setHovered(
                hovered !== "setup" && hovered ? hovered : "professional",
              )
            }
            onFocus={() =>
              setHovered(
                hovered !== "setup" && hovered ? hovered : "professional",
              )
            }
          >
            Get Started
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {MEMBERSHIP_PLAN_LIST.map((plan) => {
          const active = hovered === plan.id;
          return (
            <div
              key={plan.id}
              className={`rounded-2xl border px-6 py-7 transition sm:px-7 ${
                active
                  ? "border-brass/45 bg-loksy-white shadow-[0_8px_32px_rgba(20,35,61,0.08)]"
                  : "border-steel/10 bg-paper/60"
              }`}
              onMouseEnter={() => setHovered(plan.id)}
              onFocusCapture={() => setHovered(plan.id)}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brass">
                {plan.name}
              </p>
              <p className="mt-2 text-sm font-medium text-slate">
                {plan.audience}
              </p>
              <p className="font-display mt-4 text-4xl font-bold text-ink">
                {formatMoney(plan.amount)}
                <span className="text-base font-semibold text-fog">/mo</span>
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate">
                {plan.summary}
              </p>
              <ul className="mt-5 space-y-2 text-sm text-steel">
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
                <li>New lockbox setup separate: {setupTotal} each</li>
              </ul>
              <Link href={planHref(plan.id)} className={ctaClass(active)}>
                Get Started
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}

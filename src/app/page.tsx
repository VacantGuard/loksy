import Link from "next/link";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { ScheduleCalendar } from "@/components/schedule-calendar";
import { HomeJsonLd } from "@/components/json-ld";
import { HowSteps } from "@/components/how-steps";
import { AccessDemo } from "@/components/access-demo";
import { FaqAccordion } from "@/components/faq-accordion";
import { BrandLogo } from "@/components/brand-logo";
import { getLivePricing } from "@/lib/db";
import {
  convertLockTotal,
  formatMoney,
  newLockTotal,
} from "@/lib/pricing";
import { SERVICE_COUNTIES } from "@/lib/site";

const AUDIENCE = [
  {
    title: "Real estate agents",
    body: "Simplify property showings and day-of access for buyers and partners.",
  },
  {
    title: "Property managers",
    body: "Organize access across units without chasing physical keys.",
  },
  {
    title: "Contractors",
    body: "Coordinate crew access for jobs without leaving codes on a notepad.",
  },
  {
    title: "Landlords",
    body: "Share access with maintenance teams and revoke it when the work is done.",
  },
  {
    title: "Real estate investors",
    body: "Manage vacant and renovation properties from one owner terminal.",
  },
  {
    title: "Short-term rentals",
    body: "Coordinate guest turnover and cleaner access without door-key handoffs.",
  },
] as const;

const FEATURES = [
  {
    title: "Virtual locks",
    body: "One digital lock per address — status, codes, and keys in your owner terminal.",
    icon: "lock",
  },
  {
    title: "Live codes",
    body: "Reveal and rotate codes when access needs change — without a truck roll for every update.",
    icon: "code",
  },
  {
    title: "Virtual keys",
    body: "Issue short-lived keys by email for agents, crews, or family — revoke anytime.",
    icon: "key",
  },
  {
    title: "Install & relocate",
    body: "We install and relocate lockboxes for you. Membership includes relocation under current terms.",
    icon: "truck",
  },
  {
    title: "Owner terminal",
    body: "Billing, schedule, photos, and access in one dashboard for people who run places.",
    icon: "terminal",
  },
  {
    title: "Chicagoland coverage",
    body: `${SERVICE_COUNTIES.join(", ")} Counties — homes, shops, and crews across the metro.`,
    icon: "map",
  },
] as const;

function FeatureIcon({ name }: { name: string }) {
  const common = {
    viewBox: "0 0 24 24",
    className: "h-5 w-5",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    "aria-hidden": true as const,
  };
  switch (name) {
    case "lock":
      return (
        <svg {...common}>
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          <rect x="5" y="11" width="14" height="10" rx="2" />
        </svg>
      );
    case "code":
      return (
        <svg {...common}>
          <path d="M8 8 4 12l4 4M16 8l4 4-4 4M14 6l-4 12" />
        </svg>
      );
    case "key":
      return (
        <svg {...common}>
          <circle cx="8" cy="14" r="3" />
          <path d="M10.5 12.5 20 3m-4 0h4v4" />
        </svg>
      );
    case "truck":
      return (
        <svg {...common}>
          <path d="M3 7h11v10H3zM14 10h4l3 3v4h-7V10Z" />
          <circle cx="7" cy="17" r="1.5" />
          <circle cx="17" cy="17" r="1.5" />
        </svg>
      );
    case "terminal":
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="14" rx="2" />
          <path d="M7 9h4M7 13h10" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7Z" />
          <circle cx="12" cy="9" r="2.5" />
        </svg>
      );
  }
}

export default async function HomePage() {
  const pricing = await getLivePricing();
  const membership = `${formatMoney(pricing.subscriptionAmount)}/${pricing.subscriptionPeriod}`;
  const newTotal = formatMoney(newLockTotal(pricing));
  const convertWith = formatMoney(convertLockTotal(true, pricing));
  const convertWithout = formatMoney(convertLockTotal(false, pricing));

  const FAQS = [
    {
      q: "How does installation work?",
      a: "Pick a preferred date and address, create your owner account, and complete checkout. Loksy installs the lockbox and confirms exact timing with you — we don’t promise a clock window up front.",
    },
    {
      q: "What does membership include?",
      a: `Membership is ${membership} per owner account (not per lockbox). It covers the owner terminal, virtual keys, code management, and relocation under current membership terms.`,
    },
    {
      q: "I already own a lockbox — can I convert it?",
      a: `Yes. Conversion is ${convertWith} with membership, or ${convertWithout} without (${formatMoney(pricing.conversionFeeAmount)} conversion + ${formatMoney(pricing.installFeeAmount)} install).`,
    },
    {
      q: "Does membership include lockbox relocation?",
      a: "Yes under current membership terms. Limits or tier changes are not advertised here until confirmed by Loksy.",
    },
    {
      q: "What happens when I revoke a virtual key?",
      a: "Revoking stops digital sharing from your terminal. It does not change the mechanical combination on the physical lockbox. A previously disclosed code may still open the box until someone updates it on site.",
    },
    {
      q: "Where do you install?",
      a: `Chicago and surrounding suburbs across ${SERVICE_COUNTIES.join(", ")} Counties.`,
    },
    {
      q: "Is Loksy a marketplace for other property services?",
      a: "No. Loksy is lock-access only: install, virtual locks, codes, and owner management on one brand and domain.",
    },
  ] as const;

  return (
    <div className="flex flex-1 flex-col bg-loksy-white">
      <HomeJsonLd />

      <section className="relative min-h-[100svh] overflow-hidden hero-atmosphere text-ink">
        <div className="hero-skyline pointer-events-none absolute" aria-hidden />
        <SiteHeader tone="light" />

        <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-6xl items-center px-4 pb-14 pt-[5.5rem] sm:px-5 md:px-8 md:pb-12 md:pt-28">
          <div className="relative max-w-xl">
            <div className="animate-rise relative">
              <span
                className="mb-3 block h-1 w-10 rounded-full bg-brass"
                aria-hidden
              />
              <p className="font-display text-2xl font-black tracking-tight text-ink sm:text-3xl">
                Loksy
              </p>
              <p className="mt-2 text-[0.8rem] font-bold uppercase tracking-[0.18em] text-slate">
                Install. Manage. Share.
              </p>
            </div>
            <h1 className="animate-rise-delay relative mt-4 text-[2.35rem] font-black leading-[1.08] tracking-tight text-ink sm:text-5xl md:text-[3.2rem]">
              Your property. Your access.{" "}
              <span className="relative inline-block text-brass">
                Anywhere.
                <span
                  className="perfected-underline absolute inset-x-[-4%] bottom-0"
                  aria-hidden
                />
              </span>
            </h1>
            <p className="animate-rise-delay-2 relative mt-5 max-w-md text-base font-medium leading-relaxed text-slate sm:text-lg">
              We install and relocate your lockboxes. Share property access and
              manage virtual keys from one simple dashboard.
            </p>
            <div className="animate-rise-delay-2 btn-row-mobile relative mt-8 flex flex-wrap gap-3">
              <a href="#schedule" className="btn-primary cta-pulse">
                Get Started
                <span aria-hidden>→</span>
              </a>
              <a href="#how" className="btn-secondary-light">
                How It Works
              </a>
            </div>
            <ul className="animate-rise-delay-2 relative mt-6 space-y-1.5 text-sm font-medium text-slate">
              <li>Professional lockbox installation across Chicagoland</li>
              <li>
                Membership from {membership} · owner account (not per lock)
              </li>
              <li>Relocation included under current membership terms</li>
            </ul>
          </div>
        </div>
      </section>

      <section
        id="audience"
        className="border-t border-steel/10 px-4 py-20 sm:px-5 md:px-8 md:py-24"
      >
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-lake">
            Who it&apos;s for
          </p>
          <h2 className="font-display mt-3 max-w-2xl text-3xl font-bold text-ink md:text-4xl">
            Built for people who need property access to just work.
          </h2>
          <ul className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {AUDIENCE.map((item) => (
              <li key={item.title} className="border-t border-steel/10 pt-5">
                <h3 className="font-display text-lg font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate md:text-base">
                  {item.body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        id="how"
        className="border-t border-steel/10 bg-loksy-white px-4 py-16 sm:px-5 md:px-8 md:py-20"
      >
        <div className="mx-auto max-w-6xl">
          <HowSteps />
        </div>
      </section>

      <section
        id="demo"
        className="border-t border-steel/10 px-4 py-20 sm:px-5 md:px-8 md:py-24"
      >
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-lake">
            Interactive demo
          </p>
          <h2 className="font-display mt-3 max-w-2xl text-3xl font-bold text-ink md:text-4xl">
            See how access looks in the terminal.
          </h2>
          <p className="mt-3 max-w-xl text-base text-slate md:text-lg">
            Sample Wicker Park property — explore codes and keys without touching
            live data.
          </p>
          <div className="mt-10">
            <AccessDemo />
          </div>
        </div>
      </section>

      <section
        id="features"
        className="border-t border-steel/10 px-4 py-20 sm:px-5 md:px-8 md:py-24"
      >
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-lake">
            Features
          </p>
          <h2 className="font-display mt-3 max-w-2xl text-3xl font-bold text-ink md:text-4xl">
            Everything you need for property access.
          </h2>
          <p className="mt-3 max-w-xl text-base text-slate md:text-lg">
            From install to virtual keys — without claiming remote changes to
            mechanical combinations.
          </p>
          <ul className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((item) => (
              <li key={item.title} className="border-t border-steel/10 pt-5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-lake/10 text-lake">
                  <FeatureIcon name={item.icon} />
                </span>
                <h3 className="font-display mt-4 text-xl font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate md:text-base">
                  {item.body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        id="pricing"
        className="border-t border-steel/10 px-4 py-20 sm:px-5 md:px-8 md:py-24"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-lake">
              Pricing
            </p>
            <h2 className="font-display mt-3 text-3xl font-bold text-ink md:text-4xl">
              Setup once. Membership monthly.
            </h2>
            <p className="mt-3 text-base text-slate md:text-lg">
              One-time lockbox setup is separate from the recurring owner
              membership. Amounts below match live billing configuration.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-steel/10 bg-paper/80 px-6 py-8 sm:px-8">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brass">
                One-time setup
              </p>
              <p className="font-display mt-3 text-5xl font-bold text-ink">
                {newTotal}
              </p>
              <p className="mt-2 text-sm text-slate">
                New lockbox: {formatMoney(pricing.lockboxAmount)} hardware +{" "}
                {formatMoney(pricing.installFeeAmount)} installation.
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-steel">
                <li>
                  Convert owned lockbox: {convertWith} with membership, or{" "}
                  {convertWithout} without
                </li>
                <li>Paid before the virtual lock appears in your terminal</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-steel/10 bg-loksy-white px-6 py-8 shadow-[0_8px_32px_rgba(20,35,61,0.06)] sm:px-8">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brass">
                Owner membership
              </p>
              <p className="font-display mt-3 text-5xl font-bold text-ink">
                {formatMoney(pricing.subscriptionAmount)}
                <span className="text-lg font-semibold text-fog">
                  /{pricing.subscriptionPeriod}
                </span>
              </p>
              <p className="mt-2 text-sm text-slate">
                Per owner account — dashboard, virtual keys, code management, and
                relocation under current terms.
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-steel">
                <li>Optional at new-lock checkout — add or remove before paying</li>
                <li>Recurring amount shown again before Stripe checkout</li>
              </ul>
              <a
                href="#schedule"
                className="btn-primary mt-8 inline-flex w-full justify-center"
              >
                Get Started
              </a>
            </div>
          </div>
        </div>
      </section>

      <section
        id="coverage"
        className="border-t border-steel/10 bg-loksy-white px-4 py-16 sm:px-5 md:px-8 md:py-20"
      >
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-lake">
            Service coverage
          </p>
          <h2 className="font-display mt-3 max-w-2xl text-3xl font-bold text-ink md:text-4xl">
            Chicagoland install footprint.
          </h2>
          <p className="mt-3 max-w-xl text-base text-slate md:text-lg">
            We install and relocate across Chicago and surrounding suburbs in
            these counties:
          </p>
          <ul className="mt-8 flex flex-wrap gap-3">
            {SERVICE_COUNTIES.map((county) => (
              <li
                key={county}
                className="rounded-full border border-steel/15 bg-paper px-4 py-2 text-sm font-semibold text-ink"
              >
                {county} County
              </li>
            ))}
          </ul>
          <a href="#schedule" className="btn-lake mt-8 inline-flex">
            Book activation
          </a>
        </div>
      </section>

      <section id="schedule" className="section-band px-4 py-20 sm:px-5 md:px-8 md:py-24">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-lake">
            Book activation
          </p>
          <h2 className="font-display mt-3 max-w-2xl text-3xl font-bold text-ink md:text-4xl">
            Pick a preferred date — we handle the install.
          </h2>
          <p className="mt-3 max-w-xl text-base text-slate md:text-lg">
            Enter your address, create your owner account, and checkout. Loksy
            confirms exact install timing afterward.
          </p>
          <div className="mt-10">
            <Suspense
              fallback={
                <div className="h-96 animate-pulse rounded-2xl border border-steel/10 bg-loksy-white" />
              }
            >
              <ScheduleCalendar />
            </Suspense>
          </div>
        </div>
      </section>

      <section id="faq" className="border-t border-steel/10 px-4 py-20 sm:px-5 md:px-8 md:py-24">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-lake">
            FAQ
          </p>
          <h2 className="font-display mt-3 text-3xl font-bold text-ink md:text-4xl">
            Operational clarity.
          </h2>
          <FaqAccordion items={FAQS} />
        </div>
      </section>

      <footer className="bg-ink px-4 py-10 text-white/60 sm:px-5 md:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <BrandLogo href="/" size="footer" onDark />
            <p className="text-sm">Install. Manage. Share. · Chicagoland</p>
          </div>
          <nav className="flex flex-wrap gap-4 text-sm">
            <a href="/#audience" className="hover:text-brass-soft">
              Who it&apos;s for
            </a>
            <a href="/#how" className="hover:text-brass-soft">
              How it works
            </a>
            <a href="/#pricing" className="hover:text-brass-soft">
              Pricing
            </a>
            <a href="/#schedule" className="hover:text-brass-soft">
              Activate
            </a>
            <a href="/#faq" className="hover:text-brass-soft">
              FAQ
            </a>
            <Link href="/terms" className="hover:text-brass-soft">
              Terms
            </Link>
            <Link href="/login" className="text-brass-soft hover:text-brass">
              Owner sign in
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

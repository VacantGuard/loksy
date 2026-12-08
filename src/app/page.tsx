import Link from "next/link";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { ScheduleCalendar } from "@/components/schedule-calendar";
import { HomeJsonLd } from "@/components/json-ld";
import { HowSteps } from "@/components/how-steps";
import { HeroLockPreview } from "@/components/hero-lock-preview";
import { FaqAccordion } from "@/components/faq-accordion";
import { BrandLogo } from "@/components/brand-logo";
import { getLivePricing } from "@/lib/db";
import { formatMoney, newLockTotal } from "@/lib/pricing";
import { SERVICE_AREA_LABEL, SERVICE_COUNTIES } from "@/lib/site";

const FAQS = [
  {
    q: "What is a Loksy virtual lock?",
    a: "A digital lock tied to your property address. You buy access in the owner terminal — mint a master code, issue virtual keys, and revoke them anytime. No heavy hardware marketplace.",
  },
  {
    q: "Who is Loksy for?",
    a: "Individuals and businesses: homeowners, landlords, shops, and crews who need reliable key access without joining a Realtor lockbox network.",
  },
  {
    q: "Where do you install?",
    a: `Chicago and the surrounding suburbs across ${SERVICE_COUNTIES.join(", ")} Counties.`,
  },
  {
    q: "How do I get a virtual lock?",
    a: "Pick a setup window on the calendar, enter the address, create your owner account, and activate the lock in your terminal.",
  },
  {
    q: "Is Loksy a marketplace for other property services?",
    a: "No. Loksy is lock-access only: virtual locks, codes, and service on one brand and domain.",
  },
] as const;

const FEATURES = [
  {
    title: "Virtual locks",
    body: "One digital lock per address — master codes you control from the owner terminal.",
  },
  {
    title: "Live codes",
    body: "Reveal, copy, and rotate codes without a truck roll when access needs to change.",
  },
  {
    title: "Virtual keys",
    body: "Issue short-lived keys by email for cleaners, crews, or family — revoke anytime.",
  },
  {
    title: "Install & relocate",
    body: "We install and relocate lockboxes for you. Membership includes free relocation when the lock moves.",
  },
  {
    title: "Owner terminal",
    body: "Billing, schedule, photos, and access in one place — built for people who run places.",
  },
  {
    title: "Chicagoland coverage",
    body: `Cook, DuPage, Lake, Will, and Kane Counties — homes, shops, and crews across the metro.`,
  },
] as const;

export default async function HomePage() {
  const pricing = await getLivePricing();
  const membership = `${formatMoney(pricing.subscriptionAmount)}/${pricing.subscriptionPeriod}`;
  const newTotal = formatMoney(newLockTotal(pricing));

  return (
    <div className="flex flex-1 flex-col bg-loksy-white">
      <HomeJsonLd />

      <section className="relative min-h-[100svh] overflow-hidden hero-atmosphere text-ink">
        <div
          className="hero-skyline pointer-events-none absolute inset-y-0 left-0 w-full md:w-[62%]"
          aria-hidden
        />
        <SiteHeader tone="light" />

        <div className="relative z-10 mx-auto grid min-h-[100svh] max-w-6xl items-center gap-8 px-4 pb-14 pt-[5.5rem] sm:px-5 md:grid-cols-[1.08fr_0.92fr] md:gap-6 md:px-8 md:pb-12 md:pt-28 lg:gap-8">
          <div className="relative max-w-xl">
            <p
              className="pointer-events-none absolute -left-2 top-10 select-none text-[clamp(2.8rem,7vw,5.5rem)] font-black uppercase leading-none tracking-tight text-ink/[0.045] sm:top-6 md:-left-4"
              aria-hidden
            >
              Loksy
              <br />
              lockboxes
            </p>

            <div className="animate-rise relative">
              <span
                className="mb-3 block h-1 w-10 rounded-full bg-brass"
                aria-hidden
              />
              <p className="text-[0.8rem] font-bold uppercase tracking-[0.18em] text-slate">
                Chicagoland lockbox service
              </p>
            </div>
            <h1 className="animate-rise-delay relative mt-4 text-[2.55rem] font-black leading-[1.08] tracking-tight text-ink sm:text-5xl md:text-[3.4rem]">
              Loksy{" "}
              <span className="relative inline-block text-brass">
                lockboxes.
                <span
                  className="perfected-underline absolute inset-x-[-4%] bottom-0"
                  aria-hidden
                />
              </span>
            </h1>
            <p className="animate-rise-delay-2 relative mt-5 max-w-md text-base font-medium leading-relaxed text-slate sm:text-lg">
              We install, relocate, and manage lockboxes so you don&apos;t have
              to — with live codes and virtual keys in one owner terminal.
            </p>
            <div className="animate-rise-delay-2 btn-row-mobile relative mt-8 flex flex-wrap gap-3">
              <a href="#schedule" className="btn-primary cta-pulse">
                Activate a Virtual Lock
                <span aria-hidden>→</span>
              </a>
              <Link href="/login" className="btn-secondary-light">
                Owner Sign In
              </Link>
            </div>
            <p className="animate-rise-delay-2 relative mt-5 flex items-center gap-2 text-sm font-medium text-slate">
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 shrink-0 text-lake"
                fill="currentColor"
                aria-hidden
              >
                <path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5Z" />
              </svg>
              {SERVICE_AREA_LABEL} · {membership}
            </p>
          </div>

          <div className="animate-fade relative w-full self-stretch md:justify-self-end">
            <HeroLockPreview />
          </div>
        </div>
      </section>

      {/* Features — MealPrepAI “Everything you need” grid */}
      <section id="features" className="border-t border-steel/10 px-4 py-20 sm:px-5 md:px-8 md:py-24">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-lake">
            Features
          </p>
          <h2 className="font-display mt-3 max-w-2xl text-3xl font-bold text-ink md:text-4xl">
            Everything you need
          </h2>
          <p className="mt-3 max-w-xl text-base text-slate md:text-lg">
            From install to virtual keys, Loksy handles lock access end to end.
          </p>
          <ul className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((item) => (
              <li key={item.title} className="border-t border-steel/10 pt-5">
                <h3 className="font-display text-xl font-semibold text-ink">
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

      <section id="how" className="border-t border-steel/10 bg-loksy-white px-4 py-16 sm:px-5 md:px-8 md:py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="sr-only">How it works</h2>
          <HowSteps />
        </div>
      </section>

      {/* Pricing — MealPrepAI single-plan focus */}
      <section id="pricing" className="border-t border-steel/10 px-4 py-20 sm:px-5 md:px-8 md:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-lake">
              Pricing
            </p>
            <h2 className="font-display mt-3 text-3xl font-bold text-ink md:text-4xl">
              Simple pricing
            </h2>
            <p className="mt-3 text-base text-slate md:text-lg">
              Buy a lockbox or convert one you own. Membership runs the terminal.
            </p>
          </div>

          <div className="mx-auto mt-12 max-w-lg rounded-2xl border border-steel/10 bg-paper/80 px-6 py-8 shadow-[0_8px_32px_rgba(20,35,61,0.06)] sm:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brass">
              Owner membership
            </p>
            <p className="font-display mt-3 text-5xl font-bold text-ink">
              {formatMoney(pricing.subscriptionAmount)}
              <span className="text-lg font-semibold text-fog">
                /{pricing.subscriptionPeriod}
              </span>
            </p>
            <p className="mt-2 text-sm text-slate">{pricing.subscriptionNote}</p>
            <ul className="mt-6 space-y-2.5 text-sm text-steel">
              <li>
                New lock total{" "}
                <strong className="text-ink">{newTotal}</strong> (
                {formatMoney(pricing.lockboxAmount)} +{" "}
                {formatMoney(pricing.installFeeAmount)} install)
              </li>
              <li>
                Convert owned lockbox{" "}
                <strong className="text-ink">
                  {formatMoney(pricing.conversionFeeAmount)}
                </strong>{" "}
                with membership
              </li>
              <li>{pricing.relocationBenefitLabel} with membership</li>
              <li>Live codes, virtual keys, and owner terminal</li>
            </ul>
            <a href="#schedule" className="btn-primary mt-8 inline-flex w-full justify-center">
              Activate a virtual lock
            </a>
          </div>
        </div>
      </section>

      <section id="schedule" className="section-band px-4 py-20 sm:px-5 md:px-8 md:py-24">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-lake">
            Book activation
          </p>
          <h2 className="font-display mt-3 max-w-2xl text-3xl font-bold text-ink md:text-4xl">
            Pick a date, we install the lockbox and input the code you select.
          </h2>
          <p className="mt-3 max-w-xl text-base text-slate md:text-lg">
            Choose a day and window. Next you&apos;ll create your owner account so
            the lock appears in your terminal.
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
            Common questions.
          </h2>
          <FaqAccordion items={FAQS} />
        </div>
      </section>

      <footer className="bg-ink px-4 py-10 text-white/60 sm:px-5 md:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <BrandLogo href="/" size="footer" onDark />
            <p className="text-sm">
              Chicagoland lockboxes · Owner terminal
            </p>
          </div>
          <nav className="flex flex-wrap gap-4 text-sm">
            <a href="/#features" className="hover:text-brass-soft">
              Features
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

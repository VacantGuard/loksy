import Link from "next/link";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { ScheduleCalendar } from "@/components/schedule-calendar";
import { HomeJsonLd } from "@/components/json-ld";
import { VirtualLock } from "@/components/virtual-lock";
import { HowSteps } from "@/components/how-steps";
import { FaqAccordion } from "@/components/faq-accordion";
import { BrandLogo } from "@/components/brand-logo";
import { getLivePricing } from "@/lib/db";
import { formatMoney, newLockTotal } from "@/lib/pricing";

const FAQS = [
  {
    q: "What is a Loksy virtual lock?",
    a: "A digital lock tied to your Chicago address. You buy access in the owner terminal — mint a master code, issue virtual keys, and revoke them anytime. No heavy hardware marketplace.",
  },
  {
    q: "Who is Loksy for?",
    a: "Individuals and businesses: homeowners, landlords, shops, and crews who need reliable key access without joining a Realtor lockbox network.",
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
    body: "One digital lock per Chicago address — master codes you control from the owner terminal.",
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
    body: "We handle setup. Membership includes free relocation when the lock moves with you.",
  },
  {
    title: "Owner terminal",
    body: "Billing, schedule, photos, and access in one place — built for people who run places.",
  },
  {
    title: "Chicago-first",
    body: "Address-tied locks for homes, shops, and crews — not a national field-service marketplace.",
  },
] as const;

export default async function HomePage() {
  const pricing = await getLivePricing();
  const membership = `${formatMoney(pricing.subscriptionAmount)}/${pricing.subscriptionPeriod}`;
  const newTotal = formatMoney(newLockTotal(pricing));

  return (
    <div className="flex flex-1 flex-col bg-loksy-white">
      <HomeJsonLd />

      {/* Hero — MealPrepAI-style: brand, one headline, one line, CTAs, dominant product */}
      <section className="relative min-h-[100svh] overflow-hidden hero-atmosphere text-ink">
        <div className="pointer-events-none absolute inset-0 city-grain" aria-hidden />
        <div
          className="pointer-events-none absolute -right-16 top-24 h-[70%] w-[55%] rounded-[2rem] bg-gradient-to-br from-lake/10 via-brass/5 to-transparent blur-2xl md:right-0"
          aria-hidden
        />
        <SiteHeader tone="light" />

        <div className="relative z-10 mx-auto grid min-h-[100svh] max-w-6xl items-center gap-10 px-4 pb-16 pt-28 sm:px-5 md:grid-cols-[1.05fr_0.95fr] md:gap-12 md:px-8 md:pb-20 md:pt-24">
          <div>
            <div className="animate-rise">
              <BrandLogo href={false} size="hero" priority />
            </div>
            <p className="animate-rise-delay mt-6 text-sm font-semibold uppercase tracking-[0.16em] text-lake">
              Chicago lock access
            </p>
            <h1 className="font-display animate-rise-delay mt-3 max-w-xl text-4xl font-bold leading-[1.05] tracking-tight text-ink sm:text-5xl md:text-[3.25rem]">
              Lockbox management, perfected.
            </h1>
            <p className="animate-rise-delay-2 mt-5 max-w-md text-base leading-relaxed text-slate sm:text-lg">
              We install lockboxes so you don&apos;t have to — then run live codes
              and virtual keys from one owner terminal.
            </p>
            <div className="animate-rise-delay-2 btn-row-mobile mt-8 flex flex-wrap gap-3">
              <a href="#schedule" className="btn-primary cta-pulse">
                Activate a virtual lock
              </a>
              <Link href="/login" className="btn-secondary-light">
                Owner sign in
              </Link>
            </div>
            <p className="animate-rise-delay-2 mt-4 text-sm text-fog">
              Membership {membership} · free relocation included
            </p>
          </div>

          <div className="animate-fade relative mx-auto w-full max-w-md md:mx-0 md:justify-self-end">
            <div
              className="pointer-events-none absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-lake/15 via-transparent to-brass/10 blur-xl"
              aria-hidden
            />
            <VirtualLock
              label="Demo · Wicker Park storefront"
              code="4829"
              status="active"
            />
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

      <section id="how" className="section-band px-4 py-20 sm:px-5 md:px-8 md:py-24">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-lake">
            How it works
          </p>
          <h2 className="font-display mt-3 max-w-2xl text-3xl font-bold text-ink md:text-4xl">
            Activate, go live, share access.
          </h2>
          <p className="mt-3 max-w-xl text-base text-slate md:text-lg">
            Schedule setup for your address, flip the virtual lock live, then run
            codes from one Loksy owner account.
          </p>
          <div className="mt-12">
            <HowSteps />
          </div>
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
            Schedule
          </p>
          <h2 className="font-display mt-3 max-w-2xl text-3xl font-bold text-ink md:text-4xl">
            Book your first virtual lock activation.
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
            <p className="text-sm">Chicago virtual locks · Owner terminal</p>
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
            <Link href="/llms.txt" className="hover:text-brass-soft">
              llms.txt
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

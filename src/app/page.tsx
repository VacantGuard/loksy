import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { ScheduleCalendar } from "@/components/schedule-calendar";
import { HomeJsonLd } from "@/components/json-ld";
import { VirtualLock } from "@/components/virtual-lock";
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

export default async function HomePage() {
  const pricing = await getLivePricing();

  return (
    <div className="flex flex-1 flex-col">
      <HomeJsonLd />
      <section className="relative min-h-[100svh] overflow-hidden hero-atmosphere text-white">
        <div className="pointer-events-none absolute inset-0 city-grain" aria-hidden />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-[58%] opacity-40 md:opacity-55"
          aria-hidden
        >
          <LockboxHeroArt />
        </div>
        <SiteHeader />

        <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-end px-4 pb-[max(4rem,env(safe-area-inset-bottom))] pt-24 sm:px-5 sm:pb-16 sm:pt-28 md:justify-center md:px-8 md:pb-24 md:pt-24">
          <p className="animate-rise font-display text-4xl font-extrabold tracking-tight text-white sm:text-6xl md:text-7xl lg:text-8xl">
            Loksy
          </p>
          <h1 className="animate-rise-delay mt-4 max-w-xl text-xl font-semibold leading-tight text-white sm:text-3xl md:text-4xl">
            Virtual locks for every Chicago address you manage.
          </h1>
          <p className="animate-rise-delay-2 mt-4 max-w-md text-sm leading-relaxed text-white/75 sm:text-base md:text-lg">
            Buy a digital lock, mint live codes, and hand out virtual keys from one
            owner terminal — built for locals, not a multi-service marketplace.
          </p>
          <div className="animate-rise-delay-2 btn-row-mobile mt-8 flex flex-wrap gap-3 sm:flex-row">
            <a href="#schedule" className="btn-primary cta-pulse">
              Activate a virtual lock
            </a>
            <Link href="/login" className="btn-secondary">
              Owner sign in
            </Link>
          </div>
        </div>
      </section>

      <section id="virtual-locks" className="bg-loksy-white px-4 py-16 sm:px-5 sm:py-20 md:px-8 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-lake">
              The cool part
            </p>
            <h2 className="font-display mt-3 max-w-xl text-3xl font-bold text-ink md:text-4xl">
              Your lock is virtual — the access is real.
            </h2>
            <p className="mt-3 max-w-xl text-base text-slate md:text-lg">
              Tap to unlock, reveal the master code, copy it, and share short-lived
              virtual keys with cleaners, crews, or family. Status stays live in your
              terminal.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-steel md:text-base">
              <li>Instant master code after activation</li>
              <li>Virtual keys you can revoke without a truck roll</li>
              <li>Chicago-address based — one lock per place you manage</li>
            </ul>
          </div>
          <VirtualLock
            label="Demo · Wicker Park storefront"
            code="4829"
            status="active"
          />
        </div>
      </section>

      <section id="how" className="section-band px-4 py-16 sm:px-5 sm:py-20 md:px-8 md:py-24">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-lake">
            How it works
          </p>
          <h2 className="font-display mt-3 max-w-2xl text-3xl font-bold text-ink md:text-4xl">
            Activate, go live, share access.
          </h2>
          <p className="mt-3 max-w-xl text-base text-slate md:text-lg">
            Schedule setup for your address, flip the virtual lock live, then run codes
            from one Loksy owner account.
          </p>

          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {[
              {
                step: "01",
                title: "Book activation",
                body: "Pick a date and Chicago address. We line up setup so your virtual lock is ready for that place.",
                image: "/how/install.jpg",
                alt: "Scheduling a Loksy virtual lock activation",
              },
              {
                step: "02",
                title: "Go live",
                body: "Ordered → set up → active. Every virtual lock shows with its address in your owner terminal.",
                image: "/how/track.jpg",
                alt: "Owner terminal showing virtual lock status",
              },
              {
                step: "03",
                title: "Issue virtual keys",
                body: "Mint codes for key holders yourself. Revoke or rotate anytime without swapping hardware.",
                image: "/how/manage.jpg",
                alt: "Managing virtual key codes in Loksy",
              },
            ].map((item) => (
              <li key={item.step}>
                <div className="relative mb-5 aspect-[4/3] overflow-hidden bg-mist">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <p className="font-display text-sm font-bold text-brass">{item.step}</p>
                <h3 className="mt-2 text-xl font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate md:text-base">
                  {item.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-steel px-4 py-16 text-white sm:px-5 sm:py-20 md:px-8 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.1fr_0.9fr] md:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brass-soft">
              Who it&apos;s for
            </p>
            <h2 className="font-display mt-3 text-3xl font-bold md:text-4xl">
              Homeowners, landlords, shops, and crews — same owner model.
            </h2>
            <p className="mt-4 max-w-lg text-white/70">
              Built for people who need reliable key access without joining a Realtor
              lockbox network or shopping a national field-service marketplace.
            </p>
          </div>
          <ul className="space-y-3 text-sm text-white/80 md:text-base">
            <li className="border-t border-white/15 pt-3">
              Individuals managing one home or a few properties
            </li>
            <li className="border-t border-white/15 pt-3">
              Small businesses and contractors sharing site access
            </li>
            <li className="border-t border-white/15 pt-3">
              Chicago-first virtual locks tied to addresses you choose
            </li>
          </ul>
        </div>
      </section>

      <section id="schedule" className="bg-paper px-4 py-16 sm:px-5 sm:py-20 md:px-8 md:py-24">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-lake">
            Schedule
          </p>
          <h2 className="font-display mt-3 max-w-2xl text-3xl font-bold text-ink md:text-4xl">
            Book your first virtual lock activation.
          </h2>
          <p className="mt-3 max-w-xl text-base text-slate md:text-lg">
            Choose a day and window. Next you&apos;ll create your owner account so the
            lock appears in your terminal.
          </p>
          <div className="mt-10">
            <Suspense
              fallback={
                <div className="h-96 animate-pulse rounded-xl border border-steel/10 bg-loksy-white" />
              }
            >
              <ScheduleCalendar />
            </Suspense>
          </div>
        </div>
      </section>

      <section className="border-t border-steel/10 bg-loksy-white px-5 py-20 md:px-8 md:py-24">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-lake">
            Pricing
          </p>
          <h2 className="font-display mt-3 text-3xl font-bold text-ink md:text-4xl">
            {formatMoney(pricing.lockboxAmount)} lockbox +{" "}
            {formatMoney(pricing.installFeeAmount)} install. Convert yours for{" "}
            {formatMoney(pricing.conversionFeeAmount)}.
          </h2>
          <p className="mt-3 max-w-xl text-slate">
            Buy a lockbox at market value, or convert one you already own for{" "}
            {formatMoney(pricing.conversionFeeAmount)} with membership (
            {formatMoney(pricing.conversionFeeAmount)} +{" "}
            {formatMoney(pricing.installFeeAmount)} install without). Membership
            is {formatMoney(pricing.subscriptionAmount)}/mo and includes free
            relocation.
          </p>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-fog">
                {pricing.lockboxLabel}
              </p>
              <p className="font-display mt-2 text-4xl font-bold text-ink">
                {formatMoney(pricing.lockboxAmount)}
              </p>
              <p className="mt-2 text-sm text-slate">{pricing.lockboxNote}</p>
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-fog">
                {pricing.installFeeLabel}
              </p>
              <p className="font-display mt-2 text-4xl font-bold text-ink">
                {formatMoney(pricing.installFeeAmount)}
              </p>
              <p className="mt-2 text-sm text-slate">{pricing.installFeeNote}</p>
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-fog">
                {pricing.conversionFeeLabel}
              </p>
              <p className="font-display mt-2 text-4xl font-bold text-ink">
                {formatMoney(pricing.conversionFeeAmount)}
              </p>
              <p className="mt-2 text-sm text-slate">{pricing.conversionFeeNote}</p>
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-fog">
                {pricing.subscriptionLabel}
              </p>
              <p className="font-display mt-2 text-4xl font-bold text-ink">
                {formatMoney(pricing.subscriptionAmount)}
                <span className="text-lg font-medium text-fog">
                  /{pricing.subscriptionPeriod}
                </span>
              </p>
              <p className="mt-2 text-sm text-slate">{pricing.subscriptionNote}</p>
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-fog">
                {pricing.relocationBenefitLabel}
              </p>
              <p className="font-display mt-2 text-4xl font-bold text-ink">
                Included
              </p>
              <p className="mt-2 text-sm text-slate">
                {pricing.relocationBenefitNote}
              </p>
            </div>
          </div>
          <p className="mt-8 text-sm text-steel">
            New lock total:{" "}
            <strong className="font-display text-lg text-ink">
              {formatMoney(newLockTotal(pricing))}
            </strong>
            . Convert owned lockbox:{" "}
            <strong className="font-display text-lg text-ink">
              {formatMoney(pricing.conversionFeeAmount)}
            </strong>{" "}
            with membership, or{" "}
            <strong className="font-display text-lg text-ink">
              {formatMoney(
                pricing.conversionFeeAmount + pricing.installFeeAmount,
              )}
            </strong>{" "}
            without.
          </p>
          <a href="#schedule" className="btn-primary mt-10 inline-flex">
            Activate a virtual lock
          </a>
        </div>
      </section>

      <section id="faq" className="section-band px-5 py-20 md:px-8 md:py-24">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-lake">
            FAQ
          </p>
          <h2 className="font-display mt-3 text-3xl font-bold text-ink md:text-4xl">
            Chicago virtual locks — common questions.
          </h2>
          <dl className="mt-10 space-y-8">
            {FAQS.map((item) => (
              <div key={item.q}>
                <dt className="text-lg font-semibold text-ink">{item.q}</dt>
                <dd className="mt-2 text-base leading-relaxed text-slate">{item.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <footer className="bg-ink px-5 py-10 text-white/60 md:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-display text-lg font-bold text-white">Loksy</p>
            <p className="mt-1 text-sm">
              Chicago virtual locks · Owner terminal
            </p>
          </div>
          <nav className="flex flex-wrap gap-4 text-sm">
            <a href="/#virtual-locks" className="hover:text-brass-soft">
              Virtual locks
            </a>
            <a href="/#how" className="hover:text-brass-soft">
              How it works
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

function LockboxHeroArt() {
  return (
    <svg
      viewBox="0 0 640 720"
      className="h-full w-full animate-fade"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect
        x="180"
        y="90"
        width="280"
        height="420"
        rx="28"
        fill="#1a2a36"
        stroke="#3d5568"
        strokeWidth="3"
      />
      <rect
        x="210"
        y="130"
        width="220"
        height="160"
        rx="16"
        fill="#0f1a22"
        stroke="#4a657a"
        strokeWidth="2"
      />
      <circle cx="320" cy="210" r="34" fill="#145760" stroke="#f0c14a" strokeWidth="4" />
      <rect x="312" y="210" width="16" height="38" rx="4" fill="#f0c14a" />
      <rect x="230" y="330" width="180" height="18" rx="4" fill="#2f4556" />
      <rect x="230" y="368" width="140" height="12" rx="3" fill="#2a3f4e" />
      <rect x="230" y="396" width="160" height="12" rx="3" fill="#2a3f4e" />
      <path d="M120 560h400" stroke="#3a5163" strokeWidth="2" opacity="0.5" />
      <path d="M80 600h480" stroke="#3a5163" strokeWidth="2" opacity="0.35" />
    </svg>
  );
}

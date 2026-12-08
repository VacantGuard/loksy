import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { SITE_NAME } from "@/lib/site";

export const metadata = {
  title: "Terms and Conditions",
  description:
    "Terms and Conditions for Loksy virtual lock access, lockbox install, and owner membership across Chicagoland.",
  alternates: { canonical: "/terms" },
};

export const instant = false;

const UPDATED = "December 8, 2026";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-steel/10 bg-loksy-white/80 px-4 py-4 sm:px-5 md:px-8">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <BrandLogo href="/" size="nav" />
          <Link
            href="/signup"
            className="text-sm font-semibold text-lake hover:text-lake-deep"
          >
            Create account
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-5 sm:py-14 md:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lake">
          Legal
        </p>
        <h1 className="font-display mt-2 text-3xl font-bold text-ink md:text-4xl">
          Terms and Conditions
        </h1>
        <p className="mt-3 text-sm text-slate">
          Last updated {UPDATED}. These Terms govern your use of {SITE_NAME}{" "}
          websites, the owner terminal, lockbox install and conversion services,
          virtual locks, virtual keys, and membership.
        </p>

        <div className="prose-terms mt-10 space-y-9 text-sm leading-relaxed text-steel">
          <section>
            <h2 className="font-display text-xl font-bold text-ink">
              1. Agreement
            </h2>
            <p className="mt-3">
              By creating an account, scheduling an install, starting checkout,
              or using {SITE_NAME}, you agree to these Terms. If you do not
              agree, do not use the service. You must be at least 18 years old
              and able to enter a binding contract.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-ink">
              2. The service
            </h2>
            <p className="mt-3">
              {SITE_NAME} provides Chicagoland lockbox install, relocation, and
              conversion, and an owner terminal for virtual locks: live codes,
              virtual keys, install photos, and related account tools.{" "}
              {SITE_NAME} is not a real-estate marketplace, MLS lockbox network,
              or general property management platform.
            </p>
            <p className="mt-3">
              Service area covers Chicago and surrounding suburbs in Cook,
              DuPage, Lake, Will, and Kane Counties, Illinois. We may decline or
              cancel jobs outside our coverage, or when site conditions are
              unsafe or incomplete.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-ink">
              3. Accounts
            </h2>
            <p className="mt-3">
              You are responsible for your login credentials and for activity
              under your account. Keep contact email current. Notify us promptly
              if you suspect unauthorized access. Key holders receive codes by
              email; they do not get owner-terminal accounts unless you create
              one for them separately.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-ink">
              4. Orders, installs, and virtual locks
            </h2>
            <p className="mt-3">
              Scheduling an install or conversion reserves a job and may create
              an unpaid order. A virtual lock is added to your owner terminal
              only after payment for that order succeeds (including sample
              checkout when Stripe is not connected in a non-production demo).
              Until then the lock remains reserved and is not treated as an
              owned virtual lock in the terminal.
            </p>
            <p className="mt-3">
              You confirm you have authority to grant access at the address you
              submit, and that mounting locations and photos you provide are
              accurate. We may require changes for safety, building rules, or
              hardware fit. Completing an install visit and marking a lock
              active is performed by {SITE_NAME} ops — owners cannot
              self-activate unpaid or unfulfilled installs.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-ink">
              5. Pricing, membership, and payments
            </h2>
            <p className="mt-3">
              Prices for lockboxes, install fees, conversions, membership, and
              other charges are shown in the product UI and may be updated by{" "}
              {SITE_NAME}. Membership benefits (such as one complimentary
              relocation per active lockbox per billing month, or discounted
              conversion) apply only while membership is active under the terms
              shown at checkout.
            </p>
            <p className="mt-3">
              Payments are processed by Stripe or, when Stripe is not connected,
              by an explicit sample checkout that does not charge a card. You
              authorize us to charge the amounts due for selected products.
              Taxes may apply where required. Refunds, if any, are handled
              case-by-case; chargebacks for legitimate completed service may
              result in account suspension.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-ink">
              6. Access codes and security
            </h2>
            <p className="mt-3">
              Virtual locks and codes are tools for coordinating access. You
              decide who receives codes and when to revoke them. {SITE_NAME}{" "}
              does not guarantee that physical lockboxes, doors, or third-party
              hardware cannot be defeated, that emails always deliver, or that
              unauthorized entry is impossible. Use additional physical security
              where appropriate. Do not share master codes beyond people you
              trust.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-ink">
              7. Acceptable use
            </h2>
            <p className="mt-3">
              You may not misuse the service, attempt unauthorized access,
              interfere with other owners, submit false addresses or
              credentials, use {SITE_NAME} for unlawful entry or harassment, or
              reverse engineer our systems except as allowed by law. We may
              suspend or terminate accounts that violate these Terms.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-ink">
              8. Intellectual property
            </h2>
            <p className="mt-3">
              {SITE_NAME} branding, software, copy, and design remain our
              property (or our licensors&apos;). You retain rights to photos and
              content you upload, and grant us a license to store and display
              them to operate the service (including admin/ops views needed for
              install).
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-ink">
              9. Disclaimers
            </h2>
            <p className="mt-3">
              THE SERVICE IS PROVIDED &quot;AS IS&quot; AND &quot;AS
              AVAILABLE.&quot; TO THE FULLEST EXTENT PERMITTED BY LAW,{" "}
              {SITE_NAME.toUpperCase()} DISCLAIMS WARRANTIES OF MERCHANTABILITY,
              FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT. We do not
              warrant uninterrupted or error-free operation, or that the service
              will meet every access or security need.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-ink">
              10. Limitation of liability
            </h2>
            <p className="mt-3">
              TO THE FULLEST EXTENT PERMITTED BY LAW, {SITE_NAME.toUpperCase()}{" "}
              AND ITS OPERATORS ARE NOT LIABLE FOR INDIRECT, INCIDENTAL,
              SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR FOR LOST PROFITS,
              DATA, OR BUSINESS, ARISING FROM YOUR USE OF THE SERVICE OR FROM
              ACCESS TO PROPERTIES VIA CODES OR LOCKBOXES. OUR TOTAL LIABILITY
              FOR ANY CLAIM RELATED TO THE SERVICE IS LIMITED TO THE AMOUNTS YOU
              PAID {SITE_NAME.toUpperCase()} IN THE THREE MONTHS BEFORE THE
              CLAIM. Some jurisdictions do not allow certain limits; in those
              cases our liability is limited to the maximum allowed by law.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-ink">
              11. Indemnity
            </h2>
            <p className="mt-3">
              You agree to defend and indemnify {SITE_NAME} against claims
              arising from your addresses, guests, key holders, misuse of codes,
              or violation of these Terms or applicable law, except to the
              extent caused by our willful misconduct.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-ink">
              12. Changes and termination
            </h2>
            <p className="mt-3">
              We may update these Terms by posting a revised version with a new
              &quot;Last updated&quot; date. Continued use after changes means
              you accept the updated Terms. You may stop using the service and
              request account closure through support. We may suspend or end
              access for non-payment, abuse, or operational reasons, with notice
              when practical.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-ink">
              13. Governing law
            </h2>
            <p className="mt-3">
              These Terms are governed by the laws of the State of Illinois,
              without regard to conflict-of-law rules. Courts in Cook County,
              Illinois have exclusive jurisdiction, except where applicable law
              requires otherwise.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-ink">
              14. Contact
            </h2>
            <p className="mt-3">
              Questions about these Terms: use Support in the owner terminal, or
              reply to transactional email from {SITE_NAME}. Website:{" "}
              <Link href="/" className="font-medium text-lake hover:underline">
                getloksy.com
              </Link>
              .
            </p>
          </section>
        </div>

        <p className="mt-12 text-sm text-fog">
          <Link href="/" className="text-lake hover:underline">
            ← Back to home
          </Link>
        </p>
      </main>
    </div>
  );
}

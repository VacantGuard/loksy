# Loksy

Chicago lockbox supply + install, with an owner-only terminal and an admin ops terminal. One brand, lockboxes only — no multi-service marketplace.

## Stack

- Next.js (App Router) + TypeScript + Tailwind
- Email/password sessions via encrypted cookies (`iron-session`)
- Local JSON / in-memory data store for v1 demo data
- Optional integrations: Resend (email), Twilio (SMS), Stripe (payments)

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Copy `.env.example` to `.env.local` and set secrets as needed. A session password fallback is used in local dev if unset. **Do not commit real keys.**

### Demo logins (local / Cloud Desktop only)

| Role | Email | Password | Lands on |
| --- | --- | --- | --- |
| Owner | `owner@loksy.demo` | `demo1234` | `/terminal` |
| Admin | `admin@loksy.demo` | `demo1234` | `/admin` |

### Published admin

Bind `BOOTSTRAP_ADMIN_EMAIL` + `BOOTSTRAP_ADMIN_PASSWORD` (min 8 chars) as host secrets. On first load, Loksy creates that admin if missing. Owners use **Sign up**.

## Integrations

Configure via env vars (see `.env.example`). Admin → **Integrations** shows Connected / Not connected without revealing secret values.

| Channel | Provider | Required env |
| --- | --- | --- |
| Email | Resend | `RESEND_API_KEY` (+ optional `EMAIL_FROM`) |
| SMS | Twilio | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER` |
| Payments | Stripe | `STRIPE_SECRET_KEY` (+ optional price IDs / webhook secret) |
| Database | Turso | `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` |

When keys are missing, Loksy uses **sample mode** (logs only — no real sends or charges).

## What’s real vs placeholder

| Area | Status |
| --- | --- |
| Marketing + owner/admin terminals | Real UI |
| Email / SMS / Stripe wiring | Real when keys set; sample mode otherwise |
| Owner membership subscribe/unsubscribe | Stripe Subscription Checkout + webhook sync; sample toggle without keys |
| Lockbox install photos | Private Vercel Blob when `BLOB_READ_WRITE_TOKEN` is set; local `.data/lockbox-photos/` fallback |
| Billing dollar amounts | Live in code (`$50` lockbox + `$40` install; memberships from $10/mo) |
| Production database | Placeholder (`.data/loksy.json` or in-memory) |

## SEO & AI discovery

- Rich metadata + Open Graph / Twitter cards
- JSON-LD (`LocalBusiness`, `Service`, `FAQPage`) on the homepage
- `/sitemap.xml`, `/robots.txt` (public pages indexed; `/terminal` and `/admin` disallowed)
- `/llms.txt` and `/.well-known/ai-catalog.json` for AI agents
- FAQ copy tuned for Chicago lockbox install searches

Set `SITE_URL` in production so absolute URLs in the sitemap and schema are correct.

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm start` — run production build
- `npm run lint` — ESLint

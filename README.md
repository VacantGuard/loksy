# Loksy

Chicago lockbox supply + install, with an owner-only terminal. One brand, lockboxes only — no multi-service marketplace.

## Stack

- Next.js (App Router) + TypeScript + Tailwind
- Email/password sessions via encrypted cookies (`iron-session`)
- Local JSON / in-memory data store for v1 demo data

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Optional: copy `.env.example` to `.env.local` and set `SESSION_PASSWORD` (32+ chars). A dev fallback is used if unset.

### Demo owner login

- Email: `owner@loksy.demo`
- Password: `demo1234`

## What’s real vs placeholder

| Area | Status |
| --- | --- |
| Marketing site + schedule calendar CTA | Real UI flow |
| Email/password signup & login | Real (local/demo store) |
| Owner terminal: boxes, status, codes, support | Real against local store |
| Install scheduling | Creates ordered lockbox in store |
| Billing dollar amounts | **Placeholder** (`$149` flat / `$29/mo`) |
| Payment provider | **Placeholder** (no Stripe yet) |
| Field dispatch / techs | **Placeholder** (status can be toggled in demo) |
| Production database | **Placeholder** (`.data/loksy.json` or in-memory) |

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm start` — run production build
- `npm run lint` — ESLint

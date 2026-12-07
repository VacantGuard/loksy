# Loksy

Chicago lockbox supply + install, with an owner-only terminal and an admin ops terminal. One brand, lockboxes only — no multi-service marketplace.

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

### Demo logins

| Role | Email | Password | Lands on |
| --- | --- | --- | --- |
| Owner | `owner@loksy.demo` | `demo1234` | `/terminal` |
| Admin | `admin@loksy.demo` | `demo1234` | `/admin` |

## What’s real vs placeholder

| Area | Status |
| --- | --- |
| Marketing site + schedule calendar CTA | Real UI flow |
| Email/password signup & login (owner + admin) | Real (local/demo store) |
| Owner terminal: boxes, schedule, codes, support | Real against local store |
| Admin terminal: all install requests + lockboxes | Real against local store |
| Install scheduling | Creates ordered lockbox + install request |
| Billing dollar amounts | **Placeholder** (`$149` flat / `$29/mo`) |
| Payment provider | **Placeholder** (no Stripe yet) |
| Field dispatch / techs | **Placeholder** (status toggles in demo) |
| Production database | **Placeholder** (`.data/loksy.json` or in-memory) |

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm start` — run production build
- `npm run lint` — ESLint

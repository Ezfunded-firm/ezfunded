# EzFunded — Phased Build Plan

Stack: pnpm workspaces · NestJS · Socket.IO · Kafka · Redis · Postgres · TimescaleDB · ClickHouse · AWS · **smartapi-javascript** (Angel One) · Next.js 15 · Expo

Auth: **Google OAuth** + **Email + OTP** only (no password).

Marketing/Plans/Dashboard styled like [fundednext.com](https://fundednext.com); Trading terminal styled like Angel One.

---

## Repo layout (pnpm workspace)

```
ezfunded/
├── pnpm-workspace.yaml
├── package.json
├── apps/
│   ├── api/          # NestJS backend
│   └── web/          # Next.js 15 (App Router) — marketing, plans, dashboard, terminal
├── packages/
│   └── shared/       # shared types (DTOs, enums)
└── infra/            # terraform (Phase 5)
```

---

## Phase 0 — Repo foundation (Day 0–2)

- `pnpm` workspace init, TypeScript base configs, ESLint+Prettier, Husky+lint-staged.
- Docker Compose for local Postgres + Redis + Kafka (Redpanda) + TimescaleDB.
- GitHub Actions CI: typecheck + lint on PR.
- `.env.example` files for both apps.

**Deliverable:** `pnpm install && pnpm dev` boots web + api locally.

---

## Phase 1 — Auth & Billing skeleton (Week 1–2)

Backend (`apps/api`):
- NestJS modules: `auth`, `users`, `mailer`, `otp`.
- **Google OAuth** (Passport `google-oauth20`) → JWT access (15 min) + refresh (30 d, Redis).
- **Email OTP**: 6-digit, 5-min TTL in Redis, rate-limited (3 sends / 10 min / email).
- Prisma schema: `User`, `Session`, `OtpRequest`.
- Razorpay checkout endpoint stub (real wiring in Phase 4).

Frontend (`apps/web`):
- `/login` with Google + Email-OTP UI.
- JWT in httpOnly cookie. Refresh interceptor.
- Protected `/dashboard` shell.

**Deliverable:** Sign up via Google or email-OTP, land on dashboard.

---

## Phase 2 — Public pages (Week 2–3)

FundedNext-inspired:
- `/` landing — hero, plan cards, "How it works", FAQ, footer.
- `/plans` — Starter / Pro / Elite / Instant Funded plan matrix with checkout CTA.
- `/about`, `/rules`, `/faq`, `/contact`.
- Dark theme, gradient accents, Tailwind + shadcn/ui.

**Deliverable:** Public site live and SEO-ready.

---

## Phase 3 — Trading Terminal UI (Week 3–5)

Angel One-style terminal:
- 3-column layout: Watchlist (L) · Chart + order ticket (C) · Positions/Orders/PnL (R).
- TradingView Lightweight Charts.
- Order ticket: Buy/Sell, Market/Limit/SL, qty, mandatory SL field (server-enforced).
- Live ticker via Socket.IO from `tick-gateway`.
- Positions table with realtime PnL.

**Deliverable:** Terminal renders, places sim orders, shows live LTP.

---

## Phase 4 — Market Data + Simulator (Week 5–8)

- `apps/api/src/modules/tick-gateway/` — uses `smartapi-javascript` SmartAPI WebSocket V2 (Smart Stream) → Kafka topic `market.ticks.raw`.
- Simulator engine consumes ticks → matches pending orders with slippage cap (0.05%).
- Risk engine enforces all Section 3 rules (SL within 15s, max 6 trades/day, etc.).
- TimescaleDB hypertables for ticks + pnl_snapshots.
- Razorpay live integration.

**Deliverable:** Real Angel One ticks → terminal → sim fills → enforced rules.

---

## Phase 5 — Anti-fraud + Payouts (Week 8–10)

- IP/device clustering (FingerprintJS Pro).
- Behavioral correlation Kafka stream.
- Risk score 0–100 per user.
- RazorpayX payout flow + 194BA TDS.
- Admin console.

---

## Phase 6 — Mobile (Expo) + Scale (Week 10–14)

- Expo app reusing API.
- ClickHouse for analytics. Multi-region failover. Closed beta → public launch.

---

## Auth decisions (locked)

- **No password storage anywhere.**
- Email OTP via SES (or Resend in dev).
- Google OAuth client; user record keyed on `email`.
- Sessions: JWT access 15 min, refresh 30 d in Redis.
- TOTP MFA enforced for payout requests only (Phase 5).

---

## SDK note

Tick gateway uses `smartapi-javascript` (`pnpm add smartapi-javascript`). Login flow: `generateSession(clientcode, password, totp)` — credentials live in AWS Secrets Manager. Smart Stream WS V2 subscribed in modes 1/2/3 by instrument-token batch (≤1000 per socket), reconnect with exponential backoff.

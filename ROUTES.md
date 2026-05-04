# Routes Inventory — 323-page checklist

Status legend: ✅ scaffolded · 🟡 stub only (placeholder UI) · ⬜ not built

Built in this scaffold sprint: **~80 / 323**. The rest are tracked here for future phases.

---

## A. Web Trader (`apps/web`) — target 117

### Public
- ✅ `/` Landing
- 🟡 `/how-it-works`
- ✅ `/plans`
- ⬜ `/plans/[slug]`
- ✅ `/rules`
- 🟡 `/leaderboard`
- ✅ `/about`
- ⬜ `/blog` and `/blog/[slug]`
- ✅ `/faq`
- 🟡 `/contact`
- 🟡 `/legal/terms`, `/legal/privacy`, `/legal/refund`, `/legal/risk-disclosure`
- ⬜ `/legal/disclaimer`

### Auth
- ✅ `/login` (Google + Email-OTP — passwordless)
- 🟡 `/auth/signup` (alias to `/login`, passwordless)
- 🟡 `/auth/forgot-password`, `/auth/reset-password`, `/auth/verify-email`
- 🟡 `/auth/mfa/setup`, `/auth/mfa/challenge`
- ⬜ `/auth/mfa/recovery`, `/auth/blocked`
- 🟡 `/auth/locked`

### KYC
- ✅ `/kyc` (status hub)
- 🟡 `/kyc/pan`, `/kyc/aadhaar`, `/kyc/selfie`, `/kyc/address`, `/kyc/bank`, `/kyc/review`, `/kyc/pending`, `/kyc/rejected`
- ⬜ `/kyc/resubmit`

### Onboarding
- 🟡 `/onboarding/welcome`, `/onboarding/checkout`, `/onboarding/payment-success`, `/onboarding/cooling`, `/onboarding/risk`, `/onboarding/checklist`, `/onboarding/ready`
- ⬜ `/onboarding/payment-failed`, `/onboarding/risk/{1,2,3}` (single page now)

### Trader Dashboard
- ✅ `/app` Overview
- ✅ `/app/trade` Terminal
- 🟡 `/app/trade/[symbol]`
- 🟡 `/app/watchlists`, `/app/watchlists/[id]`
- ✅ `/app/positions`, `/app/positions/closed`, `/app/positions/[id]`
- ✅ `/app/orders`, `/app/orders/[id]`
- ✅ `/app/trades`, `/app/trades/[id]`
- ✅ `/app/account`, `/app/account/state`, `/app/account/progress`

### Analytics
- ✅ `/app/analytics`
- 🟡 `/app/analytics/equity`, `/drawdown`, `/winloss`, `/by-symbol`, `/monthly`
- ⬜ `/app/analytics/r-multiple`, `/time-heatmap`, `/journal`, `/reports`

### Funded
- ✅ `/app/funded`
- ✅ `/app/funded/payout/new`
- ✅ `/app/funded/payouts`, `/app/funded/payouts/[id]`
- 🟡 `/app/funded/tds`
- ⬜ `/app/funded/scaling`

### Profile / Settings
- ✅ `/app/settings/profile`, `/security`, `/sessions`, `/notifications`
- ⬜ `/app/settings/kyc`, `/banks`, `/documents`, `/devices`, `/login-history`, `/mfa`, `/password`, `/apps`

### Billing
- ✅ `/app/buy`, `/app/billing/purchases`, `/app/billing/invoices`
- ⬜ `/app/billing/coupons`

### Engagement
- ⬜ `/app/achievements`, `/leaderboard`, `/streaks`, `/community`

### Notifications & Help
- ✅ `/app/notifications`
- 🟡 `/app/help`, `/app/help/[slug]`, `/app/help/tickets`, `/app/help/tickets/new`, `/app/help/tickets/[id]`
- ⬜ `/app/announcements`, `/app/status`

### Special states
- 🟡 `/app/breached`, `/app/suspended`
- ⬜ `/app/under-review`, `/maintenance`, `/blocked/geo`, `/blocked/vpn`

---

## B. Admin (`apps/admin`) — target 119

### Auth
- ✅ `/login`
- ⬜ `/mfa`, `/forgot`

### Live ops
- ✅ `/` Ops dashboard
- 🟡 `/live/activity`, `/live/feed`, `/live/circuit-breakers`
- ⬜ `/live/simulator`, `/live/users`, `/live/status`

### Users
- 🟡 `/users`, `/users/[id]`
- ⬜ user sub-pages (sessions, devices, kyc, accounts, trades, payouts, risk, notes, action)

### KYC
- 🟡 `/kyc`, `/kyc/[id]`
- ⬜ `/kyc/bulk`, `/kyc/reasons`, `/kyc/audit`

### Accounts
- 🟡 `/accounts`, `/accounts/[id]`, `/accounts/funded`, `/accounts/breached`
- ⬜ state log, phase transitions, manual action

### Orders / Trades
- 🟡 `/orders`, `/orders/[id]`, `/trades`, `/trades/[id]`, `/replay`
- ⬜ `/orders/rejected`, `/orders/slippage`

### Payouts
- 🟡 `/payouts`, `/payouts/[id]`, `/payouts/tds`
- ⬜ `/payouts/history`, `/payouts/razorpay-status`

### Fraud
- 🟡 `/fraud`, `/fraud/risk`, `/fraud/ip-clusters`, `/fraud/device-clusters`, `/fraud/identity`
- ⬜ trade-clusters, biometrics, latency, velocity, funding, geo, bulk-suspend, graph

### Suspensions
- 🟡 `/suspensions`, `/suspensions/bans`
- ⬜ `/suspensions/[id]`, `/suspensions/appeals`, `/kyc-blacklist`, `/blocklist`

### Plans / Coupons / Rules
- 🟡 `/plans`, `/coupons`, `/rules`
- ⬜ editors, version history, sandbox, referrals

### Instruments / Market
- 🟡 `/instruments`
- ⬜ whitelist, angel status, replay, backfill, events

### Comms
- ⬜ all `/comms/*` (announcements, templates, broadcast, logs, support)

### Reports
- 🟡 `/reports`, `/reports/revenue`, `/reports/funnel`, `/reports/liability`
- ⬜ cohorts, pass-rates, fraud-cost, marketing, retention, query, exports

### Compliance
- ⬜ all `/compliance/*` (gst, tds, audit, docs, retention, kyc-refresh)

### System / RBAC
- 🟡 `/system`, `/team`
- ⬜ flags, api-keys, jobs, webhooks, health, deployments, roles, activity, sessions

---

## C. Mobile (Expo) — target 87

⬜ **Not started.** Scope-cut for this sprint. Plan for Phase 6 (Week 10–14):
- Reuse the same NestJS API (cookies + JWT — switch to Bearer for native)
- 5-tab structure: Home · Watchlist · Trade · Orders · More
- Native KYC camera flow (Hyperverge SDK)
- Razorpay Standard Checkout integration
- Push via FCM/APNs

---

## Build cadence (recommendation)

1. **Now:** wire each ✅ trader page to its real API endpoint (orders, positions, payouts already exist).
2. **+1 week:** convert all 🟡 stubs to real forms with validation.
3. **+2 weeks:** finish ⬜ admin Phase 5 work — fraud cluster viewers, payout queue, suspensions.
4. **Phase 6:** Expo mobile app (separate sprint).

Each ⬜ row above = one ticket. Convert this file into Linear/Jira and assign.

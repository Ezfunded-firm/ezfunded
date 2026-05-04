# PropFirm v3 — Features & Pages Master List

Companion to `PropFirm_Master_Spec_v3_TradingPlatform.md`. This is the build-planning checklist: every feature, every page, every screen across web (trader), admin console, and mobile.

---

## PART A — Master Features List (by Domain)

### A.1 Authentication & Security

- Email + password signup
- Email verification link
- Password reset via email
- Password strength validation
- Login (email and google)
- Login attempt rate limiting + captcha after 3 fails
- Mandatory TOTP MFA setup (otplib, QR provisioning)
- TOTP challenge on every trading action (configurable: per-session vs per-action)
- Recovery codes (10 single-use)
- Active sessions list + remote revoke
- Trusted devices list
- Device fingerprint registration (FingerprintJS Pro)
- Force logout on suspicious login
- IP allowlist / VPN block on login
- Session timeout (15 min idle for trading actions)
- Refresh token rotation
- Password change with old-password confirmation
- Login history (last 30 logins with IP/device/geo)
- Security alerts (new device, new IP, password change)

### A.2 KYC

- PAN entry + Hyperverge validation + name match
- Aadhaar OCR + masking + face match against PAN
- Bank account: account number + IFSC + penny drop verification
- Bank account name match against PAN
- Selfie liveness check (Hyperverge)
- Address proof upload (utility bill, passport, etc.)
- KYC document re-upload on rejection
- KYC status tracking (pending / under review / approved / rejected)
- Resubmission flow with reason display
- KYC approval timer (SLA: 24h on-platform display)
- Annual KYC refresh reminder

### A.3 Plan Selection & Purchase

- Plans listing (Starter / Pro / Elite / Instant Funded)
- Plan detail page with rules breakdown
- Compare plans table
- FAQ / how-it-works modal
- Coupon code application
- Razorpay checkout (UPI, cards, netbanking, wallets)
- Order summary with GST breakdown
- Payment success / failure screens
- Purchase confirmation email + SMS
- Purchase history list
- Downloadable GST invoice (PDF, S3-stored)
- Refund eligibility window (per T&C)
- Multi-purchase support (multiple challenges per user, each isolated)

### A.4 Cooling Period & Pre-Trade Gates

- 48h cooling timer with countdown
- Three-screen risk acknowledgment flow
- Trading rules summary acceptance
- Device fingerprint match check (≥85% similarity)
- Geo verification (India + non-VPN)
- "Ready to start" confirmation screen
- Pre-trade checklist UI

### A.5 Trading Account State

- Account overview (balance, equity, peak equity)
- Drawdown tracking (max overall trailing DD)
- Daily drawdown tracking with reset at 9:20 IST
- Days-traded counter (min/max progress)
- Profit target progress bar
- Consistency band indicator (best-day cap)
- Phase indicator (Step 1 / Step 2 / Step 3 / Funded)
- Step transitions (auto-promote on pass)
- Account status (active / breached / closed / paused)
- Time-remaining indicator (max days)
- Daily reset (at 9:20 IST)
- Real-time updates over Socket.IO

### A.6 Market Data & Charts

- Real-time tick stream (Angel SmartAPI Smart Stream)
- Symbol search (Elasticsearch-backed, fuzzy)
- Watchlist (add/remove, drag-reorder, multiple lists)
- Tick-level price ladder / DOM
- L2 order book view (where available)
- TradingView Charting Library integration
- Multiple timeframes (1m, 5m, 15m, 1h, 1d)
- Indicators (200+ via TradingView)
- Drawing tools (trendlines, fib, etc.)
- Save chart layouts per user
- Multi-chart layouts (1x1, 2x2, 1x2)
- Symbol info panel (lot size, tick size, expiry)
- Option chain view (for selected underlying)
- Greeks display for options (delta, gamma, theta, vega)

### A.7 Order Management

- Order ticket (web + mobile)
- Order types: Market, Limit, SL, SL-M
- Buy / Sell / Short
- Quantity in lots (with lot-size validation)
- Mandatory SL price input (15-sec window post-entry)
- Optional Take Profit
- Pre-order validation (rules engine)
- Risk-percentage live preview
- Margin requirement preview
- Order confirmation modal with risk summary
- Order placement (REST + Socket.IO)
- Order status tracking (received / working / filled / rejected / cancelled)
- Order modify (price, qty, SL, TP)
- Order cancel (single + bulk)
- Order rejection reason display
- Order rate-limit feedback (15/min)
- Token-bucket countdown UI

### A.8 Position Management

- Open positions list
- Closed positions list (with realised P&L)
- Position detail (entry, qty, MTM, unrealised P&L, time-held)
- Position-level SL/TP modify
- Position close (full or partial)
- Square-off all (panic button)
- Auto square-off at 3:20 IST
- Force square-off on Friday 3:15
- Auto square-off on rule breach (DD hit, daily DD hit)
- Position aggregation per symbol (no hedging — net only)
- Position-level P&L chart

### A.9 Trade History & Replay

- Trade list (filterable by date, symbol, side, P&L)
- Trade detail (entry, exit, slippage, latency, PnL, fees)
- Trade-level tick snapshot replay (-5s to +30s)
- Export to CSV / Excel
- Date-range filter
- Win-rate calculator (rolling)
- R-multiple distribution chart

### A.10 P&L & Analytics (Trader-Facing)

- Today's P&L (realised + unrealised)
- Equity curve (intraday, daily, all-time)
- Drawdown chart
- Win rate
- Avg win / avg loss
- Profit factor
- Largest win / largest loss
- Best / worst trading day
- Symbol-wise P&L
- Time-of-day heatmap
- Day-of-week performance
- Monthly returns table
- Sharpe (where applicable)
- Trade-frequency distribution

### A.11 Funded Phase Specifics

- Auto-transition from challenge → funded on pass
- Funded-account dashboard (different visual treatment)
- Trailing DD calculation (real-time)
- Min trading days counter for payout eligibility
- Profit target for next payout indicator
- "Ready to request payout" trigger
- Payout cycle counter (cycle 1, 2, 3...)
- Profit-split breakdown preview

### A.12 Payouts

- Payout request form (amount input within cap)
- Bank account selection (must match KYC)
- TDS preview (10% u/s 194J)
- Net payout amount preview
- Submit for approval
- Payout status tracking (pending / approved / paid / rejected)
- Payout history list
- Razorpay payout integration
- TDS certificate generation (Form 16A annual)
- Payout notifications (email + SMS + push)
- Cooldown timer (21 days between payouts)
- Payout cap enforcement (first ₹4K, subsequent ₹15K)

### A.13 Achievements & Gamification

- Achievement badges (first profit, 5 winning days, no-rule-violation streak, etc.)
- Streak counter (consecutive trading days, win streaks)
- Public leaderboard (anonymous handles, weekly + monthly + all-time)
- Personal best tracker
- Milestone celebrations (modal on big wins)
- Profile avatar / handle for leaderboard

### A.14 Notifications

- In-app notification center (Socket.IO real-time)
- Email notifications (SES)
- SMS notifications (MSG91)
- Push notifications (FCM)
- Notification preferences (per channel, per category)
- Unread badge counter
- Notification history with mark-read
- Categories: trade alerts, payout updates, account warnings, marketing, security

### A.15 Help & Support

- In-app help center (searchable)
- FAQ articles
- Submit ticket form
- Ticket history & status
- Live chat (Intercom or Crisp integration)
- Knowledge base
- Video tutorials (links, not hosted content)
- Contact info

### A.16 Anti-Fraud (Backend, Mostly Invisible to Trader)

- Real-IP capture via Cloudflare headers
- Device fingerprinting
- Geo / VPN / proxy detection
- ASN allowlist
- Behavioral biometrics (mouse, keyboard, touch patterns)
- Bot probability scoring
- Latency / jitter signature analysis
- Trade pattern correlation
- Order-book micro-pattern collusion detection
- Funding-source clustering
- Withdrawal destination matching
- Velocity-band detection
- Forensic tick-snapshot recording
- Risk score 0-100 per user
- Auto-suspension on threshold breach
- Manual review queue routing

### A.17 Communication / Community

- Discord/Telegram invite link page
- Announcement banner (admin-broadcast)
- System status indicator (feed health, simulator status)
- Maintenance mode page

---

## PART B — Web Trader App Pages (Next.js)

### B.1 Public / Marketing (unauthenticated)

| # | Page | Path | Purpose |
|---|---|---|---|
| 1 | Landing / Home | `/` | Hero, value prop, CTA |
| 2 | How It Works | `/how-it-works` | 3-step flow, simulator explanation |
| 3 | Plans / Pricing | `/plans` | All plans, compare table, FAQs |
| 4 | Plan Detail | `/plans/[slug]` | Per-plan rules, targets, splits |
| 5 | Rules | `/rules` | Full trading rules reference |
| 6 | Leaderboard (public) | `/leaderboard` | Anonymous top performers |
| 7 | About | `/about` | Company, team, mission |
| 8 | Blog | `/blog` | Content marketing (optional Phase 2) |
| 9 | Blog post | `/blog/[slug]` | |
| 10 | FAQ | `/faq` | Categorized Q&A |
| 11 | Contact | `/contact` | Form + email + phone |
| 12 | Terms & Conditions | `/legal/terms` | Versioned with consent log |
| 13 | Privacy Policy | `/legal/privacy` | |
| 14 | Refund Policy | `/legal/refund` | |
| 15 | Risk Disclosure | `/legal/risk-disclosure` | Required by counsel |
| 16 | Disclaimer | `/legal/disclaimer` | "Not a securities venue" |
| 17 | 404 | `*` | |
| 18 | 500 / error | error boundary | |

### B.2 Authentication

| # | Page | Path |
|---|---|---|
| 19 | Sign Up | `/auth/signup` |
| 20 | Login | `/auth/login` |
| 21 | Forgot Password | `/auth/forgot-password` |
| 22 | Reset Password | `/auth/reset-password` |
| 23 | Email Verification | `/auth/verify-email` |
| 25 | MFA Setup | `/auth/mfa/setup` |
| 26 | MFA Challenge | `/auth/mfa/challenge` |
| 27 | Recovery Codes | `/auth/mfa/recovery` |
| 28 | Logout (action) | — |
| 29 | Account Locked | `/auth/locked` |
| 30 | Suspicious Activity | `/auth/blocked` |

### B.3 KYC Flow

| # | Page | Path |
|---|---|---|
| 31 | KYC Home / Status | `/kyc` |
| 32 | PAN | `/kyc/pan` |
| 33 | Aadhaar | `/kyc/aadhaar` |
| 34 | Selfie / Liveness | `/kyc/selfie` |
| 35 | Address Proof | `/kyc/address` |
| 36 | Bank Account | `/kyc/bank` |
| 38 | Review / Submit | `/kyc/review` |
| 39 | KYC Pending | `/kyc/pending` |
| 40 | KYC Rejected | `/kyc/rejected` |
| 41 | KYC Resubmit | `/kyc/resubmit` |

### B.4 Onboarding

| # | Page | Path |
|---|---|---|
| 42 | Welcome | `/onboarding/welcome` |
| 43 | Choose Plan | `/onboarding/plan` |
| 44 | Checkout | `/onboarding/checkout` |
| 45 | Payment Success | `/onboarding/payment-success` |
| 46 | Payment Failed | `/onboarding/payment-failed` |
| 47 | Cooling Period | `/onboarding/cooling` |
| 48 | Risk Ack 1/3 | `/onboarding/risk/1` |
| 49 | Risk Ack 2/3 | `/onboarding/risk/2` |
| 50 | Risk Ack 3/3 | `/onboarding/risk/3` |
| 51 | Pre-Trade Checklist | `/onboarding/checklist` |
| 52 | Ready to Start | `/onboarding/ready` |

### B.5 Trader Dashboard (authenticated, KYC done)

| # | Page | Path |
|---|---|---|
| 53 | Dashboard Home | `/app` |
| 54 | Trading Terminal | `/app/trade` |
| 55 | Trading Terminal — Symbol View | `/app/trade/[symbol]` |
| 56 | Watchlists | `/app/watchlists` |
| 57 | Watchlist Detail | `/app/watchlists/[id]` |
| 58 | Open Positions | `/app/positions` |
| 59 | Position Detail | `/app/positions/[id]` |
| 60 | Closed Positions | `/app/positions/closed` |
| 61 | Orders | `/app/orders` |
| 62 | Order Detail | `/app/orders/[id]` |
| 63 | Trade History | `/app/trades` |
| 64 | Trade Detail / Replay | `/app/trades/[id]` |
| 65 | Account Overview | `/app/account` |
| 66 | Account State (DD, days, target) | `/app/account/state` |
| 67 | Phase Progress | `/app/account/progress` |

### B.6 Analytics (Trader)

| # | Page | Path |
|---|---|---|
| 68 | Performance Overview | `/app/analytics` |
| 69 | Equity Curve | `/app/analytics/equity` |
| 70 | Drawdown Chart | `/app/analytics/drawdown` |
| 71 | Win/Loss Stats | `/app/analytics/winloss` |
| 72 | R-Multiple Distribution | `/app/analytics/r-multiple` |
| 73 | Symbol Performance | `/app/analytics/by-symbol` |
| 74 | Time-of-Day Heatmap | `/app/analytics/time-heatmap` |
| 75 | Monthly Returns | `/app/analytics/monthly` |
| 76 | Trade Journal | `/app/analytics/journal` |
| 77 | Reports / Export | `/app/analytics/reports` |

### B.7 Funded Phase

| # | Page | Path |
|---|---|---|
| 78 | Funded Dashboard | `/app/funded` |
| 79 | Payout Request | `/app/funded/payout/new` |
| 80 | Payout History | `/app/funded/payouts` |
| 81 | Payout Detail | `/app/funded/payouts/[id]` |
| 82 | TDS Certificates | `/app/funded/tds` |
| 83 | Scaling Status | `/app/funded/scaling` |

### B.8 Account / Profile

| # | Page | Path |
|---|---|---|
| 84 | Profile | `/app/settings/profile` |
| 85 | KYC Details | `/app/settings/kyc` |
| 86 | Bank Accounts | `/app/settings/banks` |
| 87 | Documents (invoices, certs) | `/app/settings/documents` |
| 88 | Security | `/app/settings/security` |
| 89 | Active Sessions | `/app/settings/sessions` |
| 90 | Trusted Devices | `/app/settings/devices` |
| 91 | Login History | `/app/settings/login-history` |
| 92 | MFA Management | `/app/settings/mfa` |
| 93 | Password Change | `/app/settings/password` |
| 94 | Notification Preferences | `/app/settings/notifications` |
| 95 | Connected Apps (Phase 2) | `/app/settings/apps` |

### B.9 Purchases / Billing

| # | Page | Path |
|---|---|---|
| 96 | Buy New Challenge | `/app/buy` |
| 97 | Purchase History | `/app/billing/purchases` |
| 98 | Invoices | `/app/billing/invoices` |
| 99 | Coupon / Promo | `/app/billing/coupons` |

### B.10 Community / Engagement

| # | Page | Path |
|---|---|---|
| 100 | Achievements | `/app/achievements` |
| 101 | Leaderboard (logged-in view) | `/app/leaderboard` |
| 102 | Streaks | `/app/streaks` |
| 103 | Discord/Telegram | `/app/community` |

### B.11 Notifications & Help

| # | Page | Path |
|---|---|---|
| 104 | Notification Center | `/app/notifications` |
| 105 | Announcements | `/app/announcements` |
| 106 | Help Center | `/app/help` |
| 107 | Help Article | `/app/help/[slug]` |
| 108 | New Ticket | `/app/help/tickets/new` |
| 109 | Ticket List | `/app/help/tickets` |
| 110 | Ticket Detail | `/app/help/tickets/[id]` |
| 111 | System Status | `/app/status` |

### B.12 Special States

| # | Page | Path |
|---|---|---|
| 112 | Account Breached | `/app/breached` |
| 113 | Account Suspended | `/app/suspended` |
| 114 | Account Under Review | `/app/under-review` |
| 115 | Maintenance Mode | `/maintenance` |
| 116 | Geo Blocked | `/blocked/geo` |
| 117 | VPN Detected | `/blocked/vpn` |

**Total trader-facing web pages: ~117**

---

## PART C — Admin Console Pages (Next.js, separate app)

### C.1 Admin Auth

| # | Page | Path |
|---|---|---|
| A1 | Admin Login | `/admin/login` |
| A2 | Admin MFA | `/admin/mfa` |
| A3 | Forgot Password | `/admin/forgot` |

### C.2 Live Operations

| # | Page | Path |
|---|---|---|
| A4 | Ops Dashboard | `/admin` |
| A5 | Live Trading Activity | `/admin/live/activity` |
| A6 | Tick Feed Health | `/admin/live/feed` |
| A7 | Simulator Health | `/admin/live/simulator` |
| A8 | Circuit Breakers Status | `/admin/live/circuit-breakers` |
| A9 | Active Users (heatmap) | `/admin/live/users` |
| A10 | System Status / Incidents | `/admin/live/status` |

### C.3 User & Account Management

| # | Page | Path |
|---|---|---|
| A11 | Users List | `/admin/users` |
| A12 | User 360 (full view) | `/admin/users/[id]` |
| A13 | User Login History | `/admin/users/[id]/sessions` |
| A14 | User Devices | `/admin/users/[id]/devices` |
| A15 | User KYC | `/admin/users/[id]/kyc` |
| A16 | User Accounts (challenges) | `/admin/users/[id]/accounts` |
| A17 | User Trades | `/admin/users/[id]/trades` |
| A18 | User Payouts | `/admin/users/[id]/payouts` |
| A19 | User Risk Score Timeline | `/admin/users/[id]/risk` |
| A20 | User Notes / Tags | `/admin/users/[id]/notes` |
| A21 | Manual User Action | `/admin/users/[id]/action` |

### C.4 KYC Operations

| # | Page | Path |
|---|---|---|
| A22 | KYC Queue | `/admin/kyc` |
| A23 | KYC Review (single) | `/admin/kyc/[id]` |
| A24 | KYC Bulk Review | `/admin/kyc/bulk` |
| A25 | KYC Rejection Reasons Config | `/admin/kyc/reasons` |
| A26 | KYC Audit Log | `/admin/kyc/audit` |

### C.5 Trading Account Operations

| # | Page | Path |
|---|---|---|
| A27 | All Accounts | `/admin/accounts` |
| A28 | Account Detail | `/admin/accounts/[id]` |
| A29 | Account State Log | `/admin/accounts/[id]/state` |
| A30 | Phase Transitions | `/admin/accounts/[id]/phases` |
| A31 | Manual Account Action (pause, force-breach, reinstate) | `/admin/accounts/[id]/action` |
| A32 | Funded Accounts | `/admin/accounts/funded` |
| A33 | Breached Accounts | `/admin/accounts/breached` |

### C.6 Order / Trade Audit

| # | Page | Path |
|---|---|---|
| A34 | All Orders | `/admin/orders` |
| A35 | Order Detail | `/admin/orders/[id]` |
| A36 | All Trades | `/admin/trades` |
| A37 | Trade Detail with Tick Replay | `/admin/trades/[id]` |
| A38 | Tick Replay Viewer | `/admin/replay` |
| A39 | Rejected Orders Review | `/admin/orders/rejected` |
| A40 | Slippage Anomalies | `/admin/orders/slippage` |

### C.7 Payouts

| # | Page | Path |
|---|---|---|
| A41 | Payout Queue | `/admin/payouts` |
| A42 | Payout Detail / Approve | `/admin/payouts/[id]` |
| A43 | Payout History (all) | `/admin/payouts/history` |
| A44 | TDS Reports | `/admin/payouts/tds` |
| A45 | Razorpay Sync Status | `/admin/payouts/razorpay-status` |

### C.8 Anti-Fraud

| # | Page | Path |
|---|---|---|
| A46 | Fraud Dashboard | `/admin/fraud` |
| A47 | High Risk Users | `/admin/fraud/risk` |
| A48 | IP Cluster Map | `/admin/fraud/ip-clusters` |
| A49 | IP Cluster Detail | `/admin/fraud/ip-clusters/[id]` |
| A50 | Device Cluster Map | `/admin/fraud/device-clusters` |
| A51 | Device Cluster Detail | `/admin/fraud/device-clusters/[id]` |
| A52 | Trade Correlation Clusters | `/admin/fraud/trade-clusters` |
| A53 | Correlation Cluster Detail | `/admin/fraud/trade-clusters/[id]` |
| A54 | Behavioral Biometrics Anomalies | `/admin/fraud/biometrics` |
| A55 | Latency / Jitter Anomalies | `/admin/fraud/latency` |
| A56 | Velocity-Band Flags | `/admin/fraud/velocity` |
| A57 | Funding-Source Clusters | `/admin/fraud/funding` |
| A58 | VPN / Geo Violations | `/admin/fraud/geo` |
| A59 | Identity Overlap (PAN/Aadhaar/bank) | `/admin/fraud/identity` |
| A60 | Bulk Suspension Action | `/admin/fraud/bulk-suspend` |
| A61 | Cluster Graph Visualization (D3) | `/admin/fraud/graph` |

### C.9 Suspensions & Bans

| # | Page | Path |
|---|---|---|
| A62 | Suspension Queue | `/admin/suspensions` |
| A63 | Suspension Detail | `/admin/suspensions/[id]` |
| A64 | Appeal Queue | `/admin/suspensions/appeals` |
| A65 | Permanent Bans / Blacklist | `/admin/suspensions/bans` |
| A66 | KYC Blacklist | `/admin/suspensions/kyc-blacklist` |
| A67 | IP/Device Block List | `/admin/suspensions/blocklist` |

### C.10 Plans, Coupons, Rules

| # | Page | Path |
|---|---|---|
| A68 | Plans Manager | `/admin/plans` |
| A69 | Plan Editor | `/admin/plans/[id]` |
| A70 | Coupons | `/admin/coupons` |
| A71 | Coupon Editor | `/admin/coupons/[id]` |
| A72 | Coupon Usage Report | `/admin/coupons/[id]/usage` |
| A73 | Referral Program | `/admin/referrals` |
| A74 | Rules Editor (DSL) | `/admin/rules` |
| A75 | Rule Version History | `/admin/rules/versions` |
| A76 | Rule Simulation Sandbox | `/admin/rules/sandbox` |

### C.11 Instruments & Market Data

| # | Page | Path |
|---|---|---|
| A77 | Instrument Master | `/admin/instruments` |
| A78 | Symbol Whitelist Manager | `/admin/instruments/whitelist` |
| A79 | Angel SmartAPI Status | `/admin/market/angel` |
| A80 | Tick Feed Replay | `/admin/market/replay` |
| A81 | Historical Data Backfill | `/admin/market/backfill` |
| A82 | News / Event Calendar | `/admin/market/events` |

### C.12 Communications

| # | Page | Path |
|---|---|---|
| A83 | Announcements | `/admin/comms/announcements` |
| A84 | Email Templates | `/admin/comms/email-templates` |
| A85 | SMS Templates | `/admin/comms/sms-templates` |
| A86 | Push Templates | `/admin/comms/push-templates` |
| A87 | Broadcast Sender | `/admin/comms/broadcast` |
| A88 | Notification Logs | `/admin/comms/logs` |
| A89 | Support Tickets Queue | `/admin/support` |
| A90 | Ticket Detail | `/admin/support/[id]` |

### C.13 Reports & Analytics

| # | Page | Path |
|---|---|---|
| A91 | Business Dashboard | `/admin/reports` |
| A92 | Revenue Reports | `/admin/reports/revenue` |
| A93 | Cohort Analysis | `/admin/reports/cohorts` |
| A94 | Funnel (signup → KYC → buy → trade → funded) | `/admin/reports/funnel` |
| A95 | Pass-Rate by Plan | `/admin/reports/pass-rates` |
| A96 | Payout Liability | `/admin/reports/liability` |
| A97 | Fraud Cost Report | `/admin/reports/fraud-cost` |
| A98 | Marketing Channel Attribution | `/admin/reports/marketing` |
| A99 | Retention / LTV | `/admin/reports/retention` |
| A100 | Custom Query (ClickHouse) | `/admin/reports/query` |
| A101 | Export Center | `/admin/reports/exports` |

### C.14 Compliance

| # | Page | Path |
|---|---|---|
| A102 | GST Filings Helper | `/admin/compliance/gst` |
| A103 | TDS Filings Helper | `/admin/compliance/tds` |
| A104 | Audit Log | `/admin/compliance/audit` |
| A105 | Regulatory Document Vault | `/admin/compliance/docs` |
| A106 | Data Retention Manager | `/admin/compliance/retention` |
| A107 | KYC Refresh Tracker | `/admin/compliance/kyc-refresh` |

### C.15 System / Settings

| # | Page | Path |
|---|---|---|
| A108 | System Config | `/admin/system` |
| A109 | Feature Flags | `/admin/system/flags` |
| A110 | API Keys (3rd-party) | `/admin/system/api-keys` |
| A111 | Cron Jobs Status | `/admin/system/jobs` |
| A112 | Webhook Logs | `/admin/system/webhooks` |
| A113 | Service Health | `/admin/system/health` |
| A114 | Deployment History | `/admin/system/deployments` |

### C.16 Admin User Management (RBAC)

| # | Page | Path |
|---|---|---|
| A115 | Admin Users List | `/admin/team` |
| A116 | Admin User Detail | `/admin/team/[id]` |
| A117 | Roles & Permissions | `/admin/team/roles` |
| A118 | Admin Activity Log | `/admin/team/activity` |
| A119 | Admin Login Sessions | `/admin/team/sessions` |

**Total admin pages: ~119**

---

## PART D — Mobile App Pages (Expo / React Native)

Mobile is a streamlined version focused on monitoring and quick actions.

### D.1 Auth & Onboarding

| # | Screen |
|---|---|
| M1 | Splash |
| M2 | Onboarding carousel (3 slides) |
| M3 | Sign Up |
| M4 | Login |
| M6 | Email Verification |
| M7 | MFA Setup |
| M8 | MFA Challenge |
| M9 | Forgot Password |
| M10 | KYC Status |
| M11 | KYC PAN |
| M12 | KYC Aadhaar (camera + OCR) |
| M13 | KYC Selfie / Liveness |
| M14 | KYC Bank |
| M15 | KYC Submit |
| M16 | KYC Pending |

### D.2 Onboarding to Trading

| # | Screen |
|---|---|
| M17 | Plans List |
| M18 | Plan Detail |
| M19 | Checkout (Razorpay native) |
| M20 | Payment Success |
| M21 | Cooling Period |
| M22 | Risk Acknowledgments (3) |
| M23 | Pre-Trade Checklist |

### D.3 Core Trading (Tab Bar)

| # | Tab / Screen |
|---|---|
| M24 | **Tab 1 — Home / Dashboard** |
| M25 | **Tab 2 — Watchlist** |
| M26 | **Tab 3 — Trade** (terminal) |
| M27 | **Tab 4 — Orders / Positions** |
| M28 | **Tab 5 — More / Profile** |

### D.4 Trade Flow

| # | Screen |
|---|---|
| M29 | Symbol Search |
| M30 | Symbol Detail (chart + ladder + buy/sell) |
| M31 | Chart Full-Screen |
| M32 | Order Ticket (Buy/Sell) |
| M33 | Order Confirmation |
| M34 | Order Placed Success |
| M35 | Order Modify |
| M36 | Order Cancel Confirm |

### D.5 Positions / Orders / Trades

| # | Screen |
|---|---|
| M37 | Positions List (Open / Closed tabs) |
| M38 | Position Detail |
| M39 | Position Close / Modify SL-TP |
| M40 | Square Off All Confirm |
| M41 | Orders List |
| M42 | Order Detail |
| M43 | Trade History |
| M44 | Trade Detail (with mini-replay) |

### D.6 Account State & Analytics

| # | Screen |
|---|---|
| M45 | Account Overview |
| M46 | Account State (DD, days, target) |
| M47 | Phase Progress |
| M48 | Equity Curve |
| M49 | Drawdown Chart |
| M50 | Performance Stats |

### D.7 Funded Phase

| # | Screen |
|---|---|
| M51 | Funded Dashboard |
| M52 | Payout Request |
| M53 | Payout History |
| M54 | Payout Detail |
| M55 | TDS Certificates |

### D.8 Profile & Settings

| # | Screen |
|---|---|
| M56 | Profile |
| M57 | KYC Details |
| M58 | Bank Accounts |
| M59 | Documents |
| M60 | Security |
| M61 | Active Sessions |
| M62 | MFA Management |
| M63 | Password Change |
| M64 | Notification Preferences |
| M65 | App Settings (theme, biometrics, etc.) |
| M66 | Biometric Login Setup |

### D.9 Notifications, Help, Misc

| # | Screen |
|---|---|
| M67 | Notification Center |
| M68 | Notification Detail |
| M69 | Announcements |
| M70 | Help Center |
| M71 | Help Article |
| M72 | New Support Ticket |
| M73 | Ticket List |
| M74 | Ticket Detail |
| M75 | System Status |
| M76 | About / Version |
| M77 | Logout Confirm |

### D.10 Special States

| # | Screen |
|---|---|
| M78 | Account Breached |
| M79 | Account Suspended |
| M80 | Maintenance |
| M81 | Geo Blocked |
| M82 | No Internet |
| M83 | Force Update |

### D.11 Engagement

| # | Screen |
|---|---|
| M84 | Achievements |
| M85 | Leaderboard |
| M86 | Streaks |
| M87 | Community Links |

**Total mobile screens: ~87**

---

## PART E — Page Count Summary

| App | Pages / Screens |
|---|---|
| Web Trader (Next.js) | 117 |
| Admin Console (Next.js) | 119 |
| Mobile App (Expo) | 87 |
| **Total** | **~323** |

---

## PART F — Build Priority (MVP cut)

If you want to ship MVP in 12 weeks (per Section 9 of master spec), this is the must-have subset:

### MVP Web Trader (~50 pages)
Auth (10) + KYC (8) + Onboarding (8) + Dashboard core (8) + Trade terminal (1) + Positions/Orders/Trades (5) + Account state (3) + Funded basics (3) + Profile/Security (4)

### MVP Admin (~30 pages)
Login + Ops dashboard + Users list + User 360 + KYC queue + Accounts + Orders + Trades + Payout queue + Fraud dashboard (basic) + Suspensions + Plans + Rules + System health

### MVP Mobile (~30 screens)
Auth + abridged KYC + Plans/Checkout + 5-tab core (Home, Watchlist, Trade, Orders, Profile) + position/order detail + payout request + notifications + breached/suspended states

**Phase 2 / 3 pages**: blog, community, advanced analytics, ML fraud screens, cohort reports, custom query, deployment history, etc.

---

*End of features & pages list. Companion to the v3 master spec. Use this as the build checklist — convert each page row to a Linear / Jira ticket.*
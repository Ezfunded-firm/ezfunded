# PropFirm Master Spec v3 — Trading Platform (Prop Firm Model)

**Project:** Skill-based prop trading challenge platform for Indian retail traders
**Positioning:** Prop trading firm — pass our challenge, get a funded simulated account, take a profit split
**Revenue model:** Challenge fees (single stream, ₹4,999 minimum + gst 18%)
**Stack:** NestJS · Socket.IO · Kafka · Redis · PostgreSQL · TimescaleDB · ClickHouse · AWS · Angel One SmartAPI · Next.js · Expo (React Native)

This supersedes v2 (course-wrapped). Course features removed, rules tightened materially, full tech architecture and Angel One market-data integration added.

---

## Section 1: Strategic Positioning — Direct Prop Firm

### 1.1 The model in one paragraph

Trader pays a challenge fee. Gets a simulated trading account with real-time NSE/BSE market data piped from **Angel One SmartAPI WebSocket (Smart Stream)**. Trades on simulated execution against live prices. Passes the multi-step challenge by hitting profit targets without breaching strict drawdown / consistency / risk rules. On pass, gets a "funded" simulated account where they earn a profit split (firm pays them in INR for sim profits, after KYC + TDS). Failures forfeit the challenge fee. No course, no education layer, no scholarship language — pure skill-based prop trading.



### 1.3 New terminology (back to standard prop-firm vocabulary)

| Term | Meaning |
|---|---|
| Challenge | Multi-step evaluation phase |
| Funded account | Post-evaluation simulated account with payout eligibility |
| Profit target | % gain required to advance |
| Drawdown limit | Max loss threshold |
| Trader | The customer |
| Funded trader | A trader who passed the challenge |
| Profit split | Trader's share of simulated profits, paid in real INR |
| Payout | Real-INR disbursement on profit-split request |
| Plan / Tier | Account-size / step-count combination |
| Breach | Rule violation that ends the account |

### 1.4 What this re-positioning costs you (honest)

- **Regulatory exposure increases** vs v2. SEBI's Dec 2024 advisory specifically warns retail traders against "virtual trading platforms / fantasy stock games offering monetary rewards." Without the educational wrapper, you sit closer to that advisory. Mitigations are tactical (T&C language, simulator-only fills, no securities transactions, lawyer-vetted structure) rather than positional. See Section 11.
- **Marketing channels shrink.** Meta and YouTube ad approval for prop-firm creatives is harder than for "trading course" creatives.
- **GST classification.** "Online platform service fee" likely lands at 18% but with weaker advance-ruling defensibility than education. Confirm with CA before launch.

You've decided this trade is worth it. Doc proceeds on that basis.

---

## Section 2: Account Tiers (Plans)

Single dimension: account size + step count + profit split. No course tiers.

### 2.1 Plan matrix

| Plan | Fee +18% gst | Account Size | Steps | Profit Split (cycle 1-3) | Target buyer |
|---|---|---|---|---|---|
| **Starter** | ₹4,999 | ₹1,00,000 | 3-Step | 70 / 30 | First-time challengers |
| **Pro** | ₹6,999 | ₹2,00,000 | 2-Step | 75 / 25 | Returning / serious |
| **Elite** | ₹14,999 | ₹5,00,000 | 2-Step | 80 / 20 | Experienced traders |
| **Instant Funded** | ₹24,999 | ₹2,00,000 | 1-Step verification | 70 / 30 | Pay-to-skip-evaluation |

No reset add-ons. Failure = re-buy. (Per v2 user direction, retained.)

### 2.2 Why these prices and splits

Lower split on Starter (70/30 not 80/20 like v2) is deliberately stricter — your firm carries the simulator-fill risk and most traders blow up before payout, so when one survives, the firm needs adequate margin. Elite tier rewards traders who pay for credibility and discipline.

### 2.3 Blended unit economics (estimate — see Section 4 for full math)

| Plan | % of buyers | Profit / buyer | Contribution |
|---|---|---|---|
| Starter ₹4,999 | 55% | ₹3,650 | ₹2,008 |
| Pro ₹6,999 | 30% | ₹5,100 | ₹1,530 |
| Elite ₹14,999 | 12% | ₹11,200 | ₹1,344 |
| Instant ₹24,999 | 3% | ₹16,500 | ₹495 |

**Blended profit per buyer: ~₹5,377** (higher than v2 ₹4,590 because no content cost overhead).

---

## Section 3: STRICTER Rules System

Rules tightened across every layer vs v2. The pattern: lower drawdowns, narrower consistency bands, tighter risk-per-trade caps, more circuit breakers, more anti-fraud signals.

### 3.1 Layer 1 — Pre-trade gates

| Gate | v2 | v3 (stricter) |
|---|---|---|
| KYC | PAN + Aadhaar + bank | PAN + Aadhaar + bank + **selfie liveness + address proof + video KYC** |
| Cooling period after payment | 24h | **48h** before challenge starts |
| Risk acknowledgment | Single signed declaration | **Three-screen acknowledgment with re-affirmation at each step** |
| Device & IP fingerprint registration | Captured at signup | Captured at signup **AND must match within ≥85% similarity for first trade** |
| MFA on login | Optional | **Mandatory TOTP for trading actions** |
| Geo verification | India check | India check + **VPN/proxy detection block + ASN allowlist** |

### 3.2 Layer 2 — Universal trading rules (all phases, all tiers) — STRICTER

| Rule | v2 | v3 (stricter) |
|---|---|---|
| Trading hours | 9:15 AM – 3:25 PM IST | **9:20 AM – 3:20 PM IST** (5-min buffer each side, no opening-print or pre-close trades) |
| Symbol whitelist | Top 50 F&O + indices | **Top 30 F&O + Nifty/BankNifty/FinNifty options only** (smaller universe = tighter monitoring) |
| Mandatory stop-loss | Within 60 sec | **Within 15 sec of entry — order auto-rejected without SL attached** |
| Max risk per trade | 1.5% of account | **1.0% of account, hard-capped at order entry** |
| Max trades per day | 10 | **6** |
| Max open positions simultaneously | 5 | **3** |
| Max lot size per order | Not capped | **Capped at 25% of account margin per single order** |
| News blackout | 5 min around major events | **15 min around RBI / Fed / CPI / GDP / earnings releases** |
| Weekend holding | Force square-off Fri 3:25 | Force square-off **Fri 3:15** + no overnight positions on Thu before holiday weeks |
| Order rate limit | 30 / min | **15 / min, with token-bucket smoothing** |
| Modify-cancel rate | Not specified | **Max 5 modifications per order; max 50 cancels/day** (kills order-spamming bots) |
| Hedging in same symbol | Allowed | **Forbidden — net position only, no offsetting opposite legs in same instrument** |
| Cross-symbol hedge correlation | Not checked | **Banned — correlated pairs (e.g. Nifty + BankNifty same direction at >70% size) flagged** |
| Slippage tolerance | Not specified | **Max 0.05% slippage per trade — anything beyond rejected by simulator** |

### 3.3 Layer 3 — Tier-specific challenge rules — STRICTER

#### Starter (3-Step) — TIGHTER vs v2

| Step | Profit Target | Max DD | Daily DD | Min Days | Max Days | Consistency (best day cap) |
|---|---|---|---|---|---|---|
| 1 | 8% | **4%** | **2%** | **7** | 30 | **25%** of total profit |
| 2 | 5% | **4%** | **2%** | **7** | 45 | **25%** |
| 3 (Verification) | 4% | **3.5%** | **1.5%** | **7** | 60 | **20%** |

Pass-through: ~5% reach funded phase (was ~8% in v2).

#### Pro (2-Step)

| Step | Profit Target | Max DD | Daily DD | Min Days | Max Days | Consistency |
|---|---|---|---|---|---|---|
| 1 | 8% | **4%** | **2%** | **7** | 30 | 25% |
| 2 | 5% | **3.5%** | **1.5%** | **7** | 45 | 20% |

Pass-through: ~9% (was ~14%).

#### Elite (2-Step)

| Step | Profit Target | Max DD | Daily DD | Min Days | Max Days | Consistency |
|---|---|---|---|---|---|---|
| 1 | 7% | 4% | 2% | 7 | 30 | 25% |
| 2 | 4% | 3% | 1.5% | 7 | 45 | 20% |

#### Instant Funded (1-Step Verification)

| Profit Target | Max DD | Daily DD | Min Days | Max Days | Consistency |
|---|---|---|---|---|---|
| **5%** | **3%** | **1.5%** | **10** | 30 | **20%** |

Pass-through: ~22% (was ~30%).

### 3.4 Layer 4 — Funded-phase rules — STRICTER

| Rule | v2 | v3 (stricter) |
|---|---|---|
| Profit target for first payout | 6% | **6%** but with **min 12 trading days** |
| Max overall DD (trailing) | 5% | **4%** |
| Daily DD | 2.5% | **1.5%** |
| Min trading days before payout | 10–14 | **14–18** |
| Profit split cycle 1-3 | 70-80% | **70-80%** (per Section 2) |
| First payout cap | ₹4,800 | **₹4,000** |
| Subsequent payout cap | ₹15,000 | **₹15,000** but only after 3 successful prior payouts |
| Cooldown between payouts | 14 days | **21 days** |
| Account scaling | +50% after 4 payouts, max ₹5L | +50% after **5** payouts, max ₹10L (Elite only) |
| Inactivity rule | 30 days no trades | **21 days no trades = closed** |
| Failure on any breach | Account closed | Same — **no second chances, no soft warnings in funded phase** |
| Symbol consistency check | Not enforced | **Funded trader must trade same instrument family as challenge — large divergence = manual review** |

### 3.5 Layer 5 — Anti-fraud — MORE AGGRESSIVE

All v2 rules retained. Additions:

#### 5.10 — Latency & jitter signature
Every trade carries a server-side latency profile (request → validation → match → ack). Bots produce extremely tight jitter distributions; humans don't. Rolling 100-trade jitter std-dev below threshold = bot-flag.

#### 5.11 — Order-book micro-pattern collusion
Two accounts placing trades within 200ms of each other on same symbol, same side, more than 5 times in 24h, even from different IPs/devices — flagged as signal-following cluster.

#### 5.12 — Forensic replay snapshot
Every trade gets a tick-snapshot saved (5 sec before to 30 sec after) for replay. Auto-flag trades where entry price was unreachable in stored ticks (simulator exploit attempt).

#### 5.13 — Funding-source clustering
UPI VPA / bank IFSC + last-4 used for purchase clustered. >2 distinct accounts paid from same funding source in 60 days = auto-suspend.

#### 5.14 — Withdrawal destination matching
Payout bank account must match KYC bank account — name + IFSC + account number. Mismatch = blocked, manual review, possible permanent ban.

#### 5.15 — Velocity bands
Account that goes 0% → 8% in <2 days from challenge start gets payout-frozen pending replay review even on pass. Real skill rarely produces violent equity curves.

### 3.6 Layer 6 — Firm-level circuit breakers — TIGHTER

| Trigger | v2 action | v3 action |
|---|---|---|
| Pending payout liability > 35% of monthly revenue | Freeze approvals | **> 25%** = freeze + founder review |
| Single tier pass rate > 1.5x target for 7 days | Tighten rules | **> 1.25x for 5 days** = tighten |
| Platform paper P&L > ₹50L in 24h | Freeze trading | **> ₹25L in 24h** = freeze + simulator audit |
| Single instrument > 50% of profits | Investigate | **> 35%** = investigate |
| Daily fraud-flag count > 20 | Pause signups | **> 10** = pause signups |
| Single trader cumulative payout > ₹2L | Founder review | **> ₹1L** = founder review |
| Tick-feed lag > 500ms sustained | Not specified | **Auto-pause new orders for affected symbols** |
| Same ASN > 10 active accounts | Not specified | **Auto-throttle new signups from that ASN** |

### 3.7 Suspension hierarchy

Same as v2. Severity escalates: soft warning → freeze → suspension → permanent ban + KYC blacklist + IP/device infra-block.

---

## Section 4: Revenue Model

### 4.1 Single revenue stream

Challenge fees only. All v2 removals retained (no resets, no copy-trade commissions, no algo marketplace).

### 4.2 Per-buyer economics

#### Starter ₹4,999

```
Gross fee:                ₹4,999
GST (18% within):         -₹762
Net revenue:              ₹4,237

Funnel (stricter than v2):
  - 25% buy and never start (cooling, KYC abandonment, second-thoughts)
       → ₹0 payout exposure
  - 75% start challenge
       - 95% fail at some step (rules + skill filter, stricter than v2's 92%)
            → ₹0 exposure
       - 5% reach funded phase
            - 55% blow up before first payout (was 50% in v2 — stricter funded rules)
            - 28% reach 1-2 payouts (avg ₹3,500 trader, 70% split)
            - 12% reach 3-5 payouts (avg lifetime ₹13K)
            - 5% long-term winners (avg ₹45K lifetime)

Expected payout/buyer:
  = 0.75 × 0.05 × (0.28 × ₹3,500 + 0.12 × ₹13,000 + 0.05 × ₹45,000)
  = 0.0375 × (₹980 + ₹1,560 + ₹2,250)
  = 0.0375 × ₹4,790
  = ₹180

Ops/buyer (KYC, payment fees, infra, support):
  ~₹400

Profit per buyer:
  = ₹4,237 - ₹180 - ₹400 = ₹3,657
```

**Starter profit/buyer: ~₹3,650**

#### Pro ₹6,999 → **~₹5,100/buyer**
#### Elite ₹14,999 → **~₹11,200/buyer**
#### Instant ₹24,999 → **~₹16,500/buyer**

### 4.3 Year-1 projection (12-month, post-MVP)

| Month | Buyers | Gross Rev | Net Rev | Payouts | Infra+Ops | Net profit |
|---|---|---|---|---|---|---|
| 1-3 | 0 (build) | 0 | 0 | 0 | -₹18L | -₹18L |
| 4 | 80 | ₹5L | ₹4.3L | -₹0.2L | -₹6L | -₹1.9L |
| 5 | 200 | ₹13L | ₹11L | -₹0.5L | -₹6L | ₹4.5L |
| 6 | 450 | ₹30L | ₹25L | -₹2L | -₹7L | ₹16L |
| 7 | 750 | ₹50L | ₹42L | -₹3.5L | -₹7L | ₹31.5L |
| 8 | 1,200 | ₹80L | ₹68L | -₹6L | -₹8L | ₹54L |
| 9 | 1,800 | ₹120L | ₹102L | -₹10L | -₹9L | ₹83L |
| 10 | 2,500 | ₹165L | ₹140L | -₹14L | -₹10L | ₹116L |
| 11 | 3,300 | ₹218L | ₹185L | -₹19L | -₹11L | ₹155L |
| 12 | 4,200 | ₹278L | ₹235L | -₹26L | -₹13L | ₹196L |
| **Y1** | **14,500** | **~₹9.6 Cr** | **~₹8.1 Cr** | **-₹81L** | **-₹95L** | **~₹6.3 Cr** |

Higher headline than v2 (₹5.5 Cr) — driven by no course content cost, higher avg ticket, lower payout exposure from stricter rules. Caveat: marketing CAC ~₹600-900, needs ~₹15-20L/month at peak.

---

## Section 5: Feature Catalog

### 5.1 Core trading platform (the product)

- Authentication, MFA (TOTP), session management with device-binding
- Full KYC (PAN, Aadhaar, bank, selfie liveness, address, video KYC)
- Challenge purchase via Razorpay (UPI, cards, netbanking)
- 48h cooling period clock
- **Live trading interface (web + mobile)** — order ticket, depth view, charts, watchlist
- **Real-time market data via Angel One SmartAPI Smart Stream**
- **Simulated order execution engine** (matches against live ticks with realistic slippage/spread modeling)
- Position management, live P&L, mark-to-market
- Order book (working / filled / cancelled) with full audit log
- Trade history with **tick-replay capability** (replay any trade with the surrounding order book)
- Account-state dashboard (DD, daily DD, days-traded, target progress, consistency band)
- Payout request workflow with manual approval queue
- Bank account management (must match KYC)
- Notifications (email via SES, SMS via MSG91, push via FCM, in-app via Socket.IO)
- TDS calc + Form 16A + GST invoice generation
- Trader-facing analytics (win rate, R-multiple distribution, equity curve, drawdown chart)

### 5.2 Charting & market data

- TradingView Charting Library (licensed) embedded — candles, depth, indicators
- Price ladder / DOM view
- Watchlist with real-time tick updates over Socket.IO
- Symbol search (Elasticsearch-backed)
- Historical bars: 1m / 5m / 15m / 1h / 1d (TimescaleDB-backed)

### 5.3 Anti-fraud admin tools

(Retained from v2 §5.3 — IP heatmap, cluster detection, behavioral biometrics, identity cross-check, risk scoring 0-100, suspension management.) Plus new in v3:

- **Tick-replay viewer** — admin can scrub through any flagged trade with full L1/L2 reconstruction
- **Simulator-exploit dashboard** — auto-flagged trades where fill price was unreachable in real ticks
- **Cluster graph visualization** — D3-based force graph of accounts linked by IP / device / funding / behavior
- **Live ops dashboard** — Grafana panels for tick-feed health, order latency, simulator P&L, payout liability


### 5.5 Retained ancillary

Coupon codes, ₹500 referral credits, anonymous public leaderboard, achievement badges, streak gamification, mobile app, Discord/Telegram community.

---

## Section 6: Tech Stack — Comprehensive

### 6.1 Stack at a glance

| Layer | Technology |
|---|---|
| **Backend framework** | NestJS 10 (TypeScript, modular monolith → service split) |
| **Real-time** | Socket.IO with Redis adapter (sticky-session-free horizontal scale) |
| **Event bus / streaming** | Apache Kafka (Confluent or self-hosted MSK on AWS) |
| **Job queues** | BullMQ on Redis (background jobs, retries, scheduled) |
| **Primary DB** | PostgreSQL 16 (RDS, Multi-AZ) |
| **Time-series DB** | TimescaleDB (ticks, bars, P&L history) |
| **Analytics DB** | ClickHouse (fraud queries, fast aggregates over billions of rows) |
| **Cache / pub-sub** | Redis 7 (ElastiCache, cluster mode) |
| **Search** | Elasticsearch / OpenSearch (symbol search, audit log search) |
| **Object storage** | AWS S3 (KYC docs, replay snapshots, invoices, reports) |
| **CDN / edge** | Cloudflare (DDoS, WAF, real-IP, edge caching) + AWS CloudFront for S3 |
| **Web frontend** | Next.js 14 (App Router), React 18, Tailwind, shadcn/ui, Zustand, TanStack Query |
| **Charts** | TradingView Charting Library (licensed) + Lightweight Charts (free fallback) |
| **Mobile** | Expo (React Native), EAS Build, Reanimated, RN-skia for charts |
| **Broker / market data** | **Angel One SmartAPI** (REST + Smart Stream WebSocket) |
| **Payments** | Razorpay (orders + payouts) |
| **KYC** | Hyperverge (PAN, Aadhaar OCR, face match, liveness) |
| **Comms** | AWS SES (email), MSG91 (SMS), FCM (push), Twilio (fallback) |
| **Auth** | NestJS-Passport, JWT (RS256, 15-min access + 7-day refresh), TOTP (otplib) |
| **Anti-fraud signals** | FingerprintJS Pro, MaxMind GeoIP2, Cloudflare Bot Management |
| **Container runtime** | Docker, distroless base images |
| **Orchestration** | AWS EKS (Kubernetes), Karpenter for autoscaling |
| **Service mesh** | Istio (mTLS, traffic policy) — optional, Phase 2 |
| **API gateway** | AWS ALB + Cloudflare in front; internal: gRPC between services |
| **CI/CD** | GitHub Actions → ECR → ArgoCD (GitOps) |
| **IaC** | Terraform (AWS infra) + Helm (Kubernetes manifests) |
| **Secrets** | AWS Secrets Manager + Vault (for high-sec keys) |
| **Monitoring** | Prometheus + Grafana, AWS CloudWatch, custom Grafana dashboards |
| **Logging** | Loki + Grafana (or ELK stack) |
| **Tracing** | OpenTelemetry → Jaeger / Tempo |
| **Errors** | Sentry |
| **Feature flags** | Unleash (self-hosted) or LaunchDarkly |
| **Testing** | Jest, Supertest, Playwright (E2E), k6 (load), Pact (contract) |

### 6.2 Why this stack (key choices)

- **NestJS + Socket.IO + Kafka** — NestJS gives you DI, modules, and testability; Socket.IO handles 100K+ concurrent client sessions cleanly; Kafka decouples tick ingestion, simulator, fraud engine, and analytics so each can scale independently.
- **PostgreSQL + TimescaleDB + ClickHouse** — Postgres for OLTP (users, accounts, orders, positions). TimescaleDB hypertables for ticks/bars (billions of rows, fast time-range queries). ClickHouse for analytics-style queries (fraud forensics over months of trades) which would crush Postgres.
- **Redis for everything fast** — session, Socket.IO adapter, BullMQ, rate limits, hot-path caches, real-time leaderboard.
- **EKS over ECS** — better scaling primitives, Karpenter, GPU-ready (if ML fraud later), portable off AWS.
- **Cloudflare in front of ALB** — real client IP capture, DDoS, WAF, bot scoring at edge — critical for anti-fraud.

### 6.3 Angel One SmartAPI integration (the data heart)

Angel One SmartAPI exposes:
- **REST**: login (TOTP-based), historical candles, instrument master, profile.
- **Smart Stream WebSocket**: real-time tick feed for subscribed instruments — LTP (Mode 1), Quote (Mode 2), or full Snap Quote with depth (Mode 3).

#### Architecture for tick ingestion

```
Angel One Smart Stream WS
        │  (binary frames, ~5-50K msg/sec at peak)
        ▼
┌──────────────────────────┐
│ market-data-gateway svc  │ — Node/NestJS standalone
│  - WS client (jwt, feed) │
│  - heartbeat + reconnect │
│  - normalizer (binary →  │
│    Tick proto/Avro)      │
└──────────┬───────────────┘
           │ produce
           ▼
   Kafka topic: market.ticks.v1   (partitioned by symbol, 24-48 partitions)
           │
   ┌───────┼─────────────────┬──────────────────┐
   ▼       ▼                 ▼                  ▼
simulator  socket-fanout    timescale-writer   clickhouse-writer
service    service          (1-sec batched)    (5-sec batched)
           │
           ▼
       Redis Streams      → Socket.IO emit to connected clients
       (per-symbol pub)
```

Notes:
- **Single Smart Stream session per platform** (Angel limits concurrent sessions per credential). Gateway is the only consumer; everyone else reads from Kafka.
- **Reconnect strategy**: exponential backoff, max 30s; on reconnect, re-subscribe full symbol set; fall back to NSE-published 1-sec snapshots if Angel feed degrades > 30 sec.
- **Multi-broker fallback ready**: same Kafka topic schema, so a Zerodha Kite Connect or Dhan API gateway can be swapped in with no downstream changes.
- **Compliance**: Angel SmartAPI ToS allows market-data redistribution within registered platforms — get this confirmed in writing before launch (their commercial team).

#### REST usage

- TOTP login flow runs daily (Angel session expires) — handled by a `BullMQ` cron job, JWT cached in Redis with TTL.
- Instrument master pulled daily, written to Postgres `instruments` table; symbol search index rebuilt in Elasticsearch.
- Historical candles for chart backfill — REST batched, pushed to TimescaleDB, served from there.

### 6.4 Order execution simulator

This is the platform's core IP. Architecture:

```
Trader places order (web/mobile)
        │ POST /v1/orders or Socket.IO emit
        ▼
order-api (NestJS)
  - validates: KYC, plan active, hours, symbol, SL attached, risk%, rate-limit
  - publishes to Kafka topic: orders.requested.v1
        │
        ▼
simulator-engine service (single-leader per shard, partitioned by accountId)
  - matches against latest tick from Redis (Redis Streams)
  - applies realistic slippage model (0.01-0.05%)
  - applies spread model (bid/ask reconstructed from L2 if available)
  - emits orders.filled.v1 or orders.rejected.v1 to Kafka
        │
        ├──> position-service (updates positions, P&L, DD)
        ├──> rule-engine (checks every fill against tier rules)
        ├──> socket-fanout (emits fill to user)
        └──> tick-snapshot-recorder (saves -5s/+30s tick window to S3)
```

Why this shape:
- **Kafka between order-api and simulator** = orders.requested is durable; simulator can crash and replay; ordering preserved per-account via partition key = `accountId`.
- **Single-leader per shard** = no race conditions on a given account's positions; horizontal scale via more shards.
- **Tick snapshots to S3** = forensic replay for fraud disputes and simulator-bug investigation.

### 6.5 Service decomposition

```
apps/
├─ api-gateway/                  # NestJS, public REST + Socket.IO entrypoint
├─ market-data-gateway/          # NestJS, single Angel SmartAPI client
├─ simulator-engine/             # NestJS standalone, Kafka consumer
├─ rule-engine/                  # NestJS standalone, Kafka consumer
├─ fraud-engine/                 # NestJS standalone, Kafka + cron
├─ tick-writer-timescale/        # NestJS standalone, batch writer
├─ tick-writer-clickhouse/       # NestJS standalone, batch writer
├─ payout-service/               # NestJS, Razorpay payouts + manual queue
├─ notification-service/         # NestJS, SES + MSG91 + FCM fans-out
├─ admin-api/                    # NestJS, ops + fraud admin endpoints
├─ web/                          # Next.js trader app
├─ admin-web/                    # Next.js admin console
└─ mobile/                       # Expo React Native

packages/
├─ contracts/                    # Avro/Proto schemas, TS types, Zod validators
├─ kafka-client/                 # shared Kafka producer/consumer wrappers
├─ db-postgres/                  # Prisma schema, migrations, repositories
├─ db-timescale/                 # raw queries + TS bindings
├─ db-clickhouse/                # query builder
├─ ui/                           # shared shadcn-based component lib
├─ tradingview-config/           # TV chart datafeed adapter, drawing tools
└─ rules-dsl/                    # rule definitions as code, shared by engine + admin
```

---

## Section 7: System Architecture

### 7.1 High-level diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                            CLIENT LAYER                                  │
│   Next.js Web ───┐    Expo Mobile ───┐    Admin Console ───┐            │
└──────────────────┼────────────────────┼─────────────────────┼───────────┘
                   ▼                    ▼                     ▼
                ┌────────────────────────────────────────────────┐
                │             CLOUDFLARE EDGE                     │
                │  DDoS · WAF · Bot Mgmt · Real-IP · CDN          │
                └────────────────────┬───────────────────────────┘
                                     ▼
                ┌────────────────────────────────────────────────┐
                │               AWS ALB                           │
                │   TLS termination · path routing                │
                └────────────────────┬───────────────────────────┘
                                     ▼
        ┌──────────────────────────────────────────────────────────┐
        │                    EKS CLUSTER (multi-AZ)                 │
        │                                                           │
        │  ┌──────────────┐   ┌──────────────┐   ┌───────────────┐ │
        │  │ api-gateway  │   │ admin-api    │   │ market-data-  │ │
        │  │ (Socket.IO + │   │              │   │ gateway       │ │
        │  │  REST)       │   │              │   │ ↘ Angel API   │ │
        │  └──────┬───────┘   └──────┬───────┘   └──────┬────────┘ │
        │         │                  │                   │          │
        │         └────────┬─────────┴───────────────────┘          │
        │                  ▼                                         │
        │           ┌─────────────────┐                              │
        │           │   KAFKA (MSK)   │                              │
        │           │   topics:       │                              │
        │           │  market.ticks   │                              │
        │           │  orders.req     │                              │
        │           │  orders.filled  │                              │
        │           │  fraud.events   │                              │
        │           │  audit.log      │                              │
        │           └────────┬────────┘                              │
        │                    │                                        │
        │   ┌────────────────┼─────────────────────────────┐         │
        │   ▼                ▼              ▼              ▼         │
        │ simulator-     rule-engine    fraud-engine   tick-writers  │
        │  engine                                                     │
        │                                                             │
        │  payout-svc · notification-svc · cron-jobs (BullMQ)        │
        └──────────────────────────────────────────────────────────┘
                                     │
   ┌─────────┬────────────┬──────────┼──────────────┬──────────────┐
   ▼         ▼            ▼          ▼              ▼              ▼
 RDS       Timescale  ClickHouse  ElastiCache  OpenSearch      AWS S3
(Postgres)  (ticks/    (fraud     (Redis 7)    (logs/sym)    (KYC docs,
 Multi-AZ    bars)      analytics)                            replays,
 + read                                                       invoices)
 replicas)
```

### 7.2 Data flow — order placement (end-to-end latency budget)

| Step | Target latency | Notes |
|---|---|---|
| Client → CF edge | 5-30 ms | TLS 1.3, edge in BOM/DEL |
| CF → ALB → api-gateway | 5-15 ms | same region eu-... no, ap-south-1 |
| api-gateway validation | < 5 ms | in-memory rules cache, Redis for hot account state |
| Kafka produce ack | 3-8 ms | acks=1, in-region brokers |
| Simulator consume + match | 2-10 ms | latest tick from Redis Streams |
| Kafka produce fill event | 3-8 ms | |
| Socket.IO emit to client | 5-30 ms | via Redis adapter |
| **Total user-perceived** | **< 100 ms p95** | acceptable for sim-trading UX |

### 7.3 Data flow — tick distribution

| Stage | Throughput target |
|---|---|
| Angel WS ingest | 5K-50K msg/sec at NSE peak |
| Kafka produce | 50K msg/sec sustained |
| Socket.IO fan-out | 100K concurrent client connections, 200K msg/sec out |
| TimescaleDB write | 1-sec batched, ~50K rows/sec |
| ClickHouse write | 5-sec batched, lossy-acceptable |

### 7.4 Multi-AZ + DR posture

- All stateful services (RDS, MSK, ElastiCache, OpenSearch) Multi-AZ.
- EKS node groups across 3 AZs.
- S3 cross-region replication to a secondary region (ap-south-2 or ap-southeast-1) for KYC + replay archive.
- RTO: 30 min for app tier (re-deploy + DNS swap); 1 hour for full data plane.
- RPO: 5 min (Kafka + RDS snapshots + Postgres logical replication).

### 7.5 Security architecture

- **Network**: private VPC, services in private subnets, only ALB + NAT in public.
- **mTLS** between services (Istio or app-level).
- **Secrets**: Secrets Manager, rotated quarterly; Angel TOTP seed in Vault.
- **PII**: Aadhaar/PAN encrypted at rest (column-level, KMS); only hashes used in joins.
- **Audit log**: every state-changing API call → `audit.log` Kafka topic → ClickHouse + S3 immutable archive (Object Lock).
- **WAF rules**: OWASP Top 10 Core Rule Set + custom bot-block rules.
- **Pen test**: quarterly external test (CERT-In empanelled vendor recommended).

---

## Section 8: Database Schema (key tables)

### 8.1 Postgres (OLTP)

```sql
-- Identity
users (id uuid pk, email unique, phone unique, created_at)
user_profiles (user_id fk, full_name, dob, address jsonb)
kyc_records (id, user_id fk, pan_hash unique, aadhaar_hash unique,
             bank_account_hash unique, selfie_s3_key, status, verified_at)
mfa_secrets (user_id pk fk, totp_secret_encrypted, recovery_codes jsonb)

-- Sessions / device
sessions (id, user_id, device_fingerprint, ip, asn, geo_country, expires_at)
device_fingerprints (hash pk, first_seen, last_seen, account_ids jsonb)

-- Plans & purchases
plans (id, name, fee_inr, account_size_inr, steps, profit_split_pct)
purchases (id, user_id, plan_id, razorpay_order_id, paid_at,
           cooling_until, eligible_to_start_at, status)

-- Trading accounts (challenge or funded)
accounts (id, user_id, plan_id, phase, step, balance_inr, equity_inr,
          peak_equity_inr, max_dd_used, daily_dd_used,
          days_traded, started_at, ends_at, status)
account_state_log (id, account_id, snapshot_at, equity, dd, daily_dd, ...)

-- Orders & positions
orders (id, account_id, symbol, side, qty, type, sl_price, tp_price,
        status, requested_at, filled_at, filled_price, slippage_bps,
        rejection_reason)
positions (id, account_id, symbol, qty, avg_price, opened_at, closed_at,
           realised_pnl, unrealised_pnl)
trades (id, order_id, account_id, symbol, side, qty, price, executed_at,
        latency_ms, snapshot_s3_key)

-- Payouts
payouts (id, account_id, amount_inr, tds_inr, net_inr, requested_at,
         approved_by, approved_at, paid_at, razorpay_payout_id, status)

-- Anti-fraud
risk_scores (user_id pk, score, signals jsonb, computed_at)
ip_clusters (id, ip_subnet, account_ids jsonb, status, detected_at)
device_clusters (id, fingerprint_hash, account_ids jsonb, detected_at)
trade_correlation_clusters (id, account_ids jsonb, evidence jsonb)
suspensions (id, user_id, reason, severity, evidence jsonb, status,
             appealed, decided_by, decided_at)

-- Instrument master
instruments (token pk, symbol, exchange, segment, lot_size, tick_size,
             expiry, strike, option_type)

-- Audit
audit_log_pointer (kafka_topic, last_offset_archived) -- pointer to S3/CH
```

### 8.2 TimescaleDB (hypertables)

```sql
ticks (time, instrument_token, ltp, bid, ask, bid_qty, ask_qty, volume, oi)
  -- hypertable, partitioned by time (1-day chunks), compressed after 7d
bars_1m (time, instrument_token, o, h, l, c, v, oi)
bars_5m, bars_15m, bars_1h, bars_1d -- continuous aggregates

account_equity_curve (time, account_id, equity, dd, daily_dd)
  -- hypertable for trader-facing equity charts
```

### 8.3 ClickHouse (analytics)

```sql
trades_wide  -- denormalized, billions of rows, columnar
fraud_events
admin_audit_events
funnel_events  -- product analytics, user-journey reconstruction
```

### 8.4 Redis (volatile)

- `tick:{token}` → latest tick (set by gateway, read by simulator)
- `acct:{id}:state` → hot account state (DD, daily DD, days traded)
- `rl:{userId}:orders` → token bucket
- `socket.io#*` → Socket.IO Redis adapter pub/sub
- `bull:*` → BullMQ keys
- `session:{jti}` → session metadata
- `lb:funded` → sorted set, public leaderboard

---

## Section 9: Build Roadmap

### Phase 1 — MVP (12 weeks)

| Sprint | Weeks | Deliverable |
|---|---|---|
| S1 | 1-2 | Monorepo, infra-as-code (Terraform → EKS, RDS, MSK, Redis, S3), CI/CD baseline, observability scaffolding |
| S2 | 3-4 | Auth (JWT + TOTP), KYC integration (Hyperverge), Razorpay checkout, plans + purchases, cooling-period logic |
| S3 | 5-6 | Angel SmartAPI gateway, Kafka tick topic, TimescaleDB writer, Redis tick cache, instrument master sync |
| S4 | 7-8 | Order API, simulator-engine v1 (slippage + spread model), positions, P&L, rule-engine v1 (universal + tier rules) |
| S5 | 9-10 | Anti-fraud v1 (IP, device, identity overlap, risk score), admin console v1 (KYC queue, fraud dashboard) |
| S6 | 11 | Funded-phase transitions, payout workflow, manual approval queue, TDS + invoice generation |
| S7 | 12 | TradingView chart integration, web UI polish, closed beta with 50 traders |

### Phase 2 — Growth (8 weeks)

- Mobile app (Expo) feature-complete
- ML-based fraud (cluster detection, behavioral biometrics)
- ClickHouse analytics pipeline live
- Tick-replay viewer in admin
- Performance hardening: load test to 10K concurrent traders

### Phase 3 — Scale (12 weeks)

- Service mesh (Istio mTLS)
- Multi-region read replicas (Singapore for backup)
- Public leaderboard, achievement system
- Advanced fraud ML retraining pipeline (Airflow + SageMaker)
- White-label exploration

---

## Section 10: Scalability — How This Stack Stays Fast

### 10.1 Concurrency targets

| Metric | MVP | Phase 2 | Phase 3 |
|---|---|---|---|
| Concurrent connected traders | 1,000 | 10,000 | 50,000 |
| Orders/sec peak | 50 | 500 | 2,500 |
| Ticks/sec ingested | 10K | 50K | 100K+ |
| Kafka topics partitions | 24 | 96 | 240 |
| Postgres TPS | 200 | 2,000 | 8,000 |
| EKS nodes | 6 | 24 | 80+ |

### 10.2 Bottleneck plan

| Bottleneck | First-hit threshold | Mitigation |
|---|---|---|
| Single-leader simulator-engine | ~500 orders/sec per shard | Partition by `accountId` hash → N shards, scale horizontally |
| Postgres writes | ~3K TPS | Read replicas + writes-only-master; archive old data to ClickHouse |
| Socket.IO single-node | ~25K connections | Redis adapter + horizontal scale + sticky-session-free |
| Tick fan-out | 200K msg/sec | Per-symbol Redis Streams + selective subscription per client |
| Kafka per-partition throughput | 10K msg/sec | More partitions, larger consumer groups |
| Angel SmartAPI rate limits | Per-account | Single-gateway pattern, multi-broker fallback ready |

### 10.3 Caching strategy (multi-layer)

1. **CDN edge** (Cloudflare): static assets, instrument master JSON (5-min TTL), public leaderboard snapshot (10-sec TTL).
2. **Application cache (Redis)**: hot account state, latest ticks, rate-limit counters, computed rule thresholds.
3. **Query cache (Postgres)**: prepared statements, pgbouncer connection pool.
4. **In-process LRU** (NestJS): instrument master, plan config, rule definitions — refreshed on Kafka config-change topic.

### 10.4 Performance budgets

- p95 order ack: < 100 ms
- p95 tick fan-out latency: < 50 ms from Angel WS → client
- p99 page TTI (Next.js): < 2.5s
- p99 chart first-render: < 1.5s

### 10.5 Load testing

- **k6** scenarios checked into repo — login, place-order, subscribe-ticks, replay, payout-request.
- **Goose** (Rust) for sustained tick-fanout load.
- Run nightly against staging; gate prod releases on regression.

---

## Section 11: Compliance & Risk — Updated for Trading Platform Positioning

### 11.1 What changes vs v2 (course wrapper) — read carefully

Removing the course wrapper materially increases regulatory exposure. The v2 spec leaned on:
- 18% GST as educational service (NIC 85500)
- "Skill demonstration scholarship" framing for payouts
- Educational MoA shielding from SEBI virtual-trading-platform advisory

**v3 must defend a different position:**

- Platform is a **paid skill-assessment service**, not a securities trading venue. No real securities are bought or sold. Simulator fills are clearly disclosed.
- T&C must spell out: "no contract for the sale or purchase of any security is created on this platform."
- Marketing must not promise "trading" outcomes — it sells "evaluation of trading skill against simulated accounts."
- Prize money / profit splits are **achievement-based payouts** for skill demonstration, not investment returns.

**This is a thinner shield than v2.** Get a SEBI-securities-law specialist's written opinion before launch. Don't skip this.

### 11.2 Other compliance items (retained from v2)

- Pvt Ltd company, GST registration (likely 18%, confirm with CA).
- TDS u/s 194J at 10% on payouts (achievement-based service).
- Razorpay onboarding category aligned with platform classification.
- Quarterly external audit + CERT-In pen test.

### 11.3 Risk register

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| 1 | SEBI advisory broadens, names this platform | Medium | Critical | Lawyer-vetted T&C, simulator-only fills, clean marketing language, monitor weekly |
| 2 | GST reclassified to 28% (gaming) | Low-Medium | Severe | Apply for advance ruling, document skill-not-chance nature |
| 3 | Coordinated fraud rings | Medium-High | Severe | Multi-layer fraud + ML in Phase 2 + manual review on payouts > ₹10K |
| 4 | Simulator exploit (mispriced fills) | Medium | High | Tick-snapshot replay on every trade, daily exploit-scan job, ₹25L circuit breaker |
| 5 | Angel SmartAPI session/feed downtime | Medium | High | Multi-broker fallback (Kite/Dhan), platform pause on stale ticks |
| 6 | Payment processor freezes account | Low-Medium | Severe | Maintain backup processor (Cashfree/PhonePe gateway), float reserves |
| 7 | Skilled trader genuinely beats firm consistently | Medium | Medium | Scaling caps, per-trader payout cap, honor what's earned (don't burn reputation) |
| 8 | DDoS / scraping | High | Medium | Cloudflare + WAF + rate limits — already in arch |
| 9 | Insider abuse (employee using platform) | Low | High | Employee KYC blacklist, audit trail on admin actions, founder review of high-payouts |

### 11.4 Day-1 actions

- [ ] Engage SEBI-specialist counsel for written opinion on positioning
- [ ] CA confirmation on GST classification (18% platform service vs gaming)
- [ ] Razorpay merchant onboarding with correct MCC
- [ ] Angel SmartAPI commercial agreement (data redistribution clause)
- [ ] CERT-In empanelled pen-test vendor selected
- [ ] Trademark filing (brand)
- [ ] Pvt Ltd MoA review (avoid securities/broking language; "platform service for skill assessment" works)

---

## Section 12: What Success Looks Like (Year 1)

**Operational**
- 14,000+ challenge purchases
- 600+ funded traders at any time
- ₹6+ Cr net profit
- 99.95% platform uptime
- p95 order latency < 100 ms

**Reputational**
- 4.5+ Trustpilot rating
- 50+ YouTube reviews (genuine payout proofs)
- Active Discord community 5,000+

**Technical**
- Zero exploited simulator bugs
- < 0.3% successful fraud cases by revenue
- Payouts processed within 48h of approval
- Quarterly pen test: zero criticals

**Strategic**
- Lawyer-confirmed defensible position
- 6-month operating runway in reserves
- Clear path to Series A or pure-profit growth

---

## Section 13: Honest Assessment

**v3 is materially stronger than v2 on:**
- Product clarity (one product, one stack, one pitch)
- Engineering rigor (real architecture, real scale plan)
- Anti-fraud depth (more signals, more circuit breakers)
- Per-buyer profit (~₹5,377 blended vs v2 ₹4,590)

**v3 is weaker than v2 on:**
- Regulatory positioning (no educational shield)
- Marketing approval ease (Meta/YouTube harder for prop firms)
- Tax certainty (no advance-ruling defense as strong as education)

**The single biggest profitability lever**
- Stricter funded-phase rules + lower payout caps cut payout exposure ~30% vs v2 — drops directly into profit.

**The single biggest risk**
- SEBI advisory escalation. If a virtual-trading-platform crackdown happens, v3 has thinner cover than v2. Counsel opinion + clean T&C is non-negotiable.

**The biggest technical advantage**
- Real-time tick pipeline with full replay = simulator that can defend itself against exploit claims and dispute resolution. Most competitors run on sketchy delayed feeds — your platform has forensic-grade auditability.

---

## Section 14: Decisions Needed From You (next 7 days)

1. **Counsel engagement** — name a SEBI-specialist firm or accept introductions
2. **Brand / trademark** — final name confirmed
3. **Angel SmartAPI commercial** — primary or fallback? (recommend primary, with Kite as fallback)
4. **Hosting region** — ap-south-1 (Mumbai) primary confirmed?
5. **Marketing budget** — month 4 onwards ₹15-20L/mo confirmed?
6. **Reserve float** — ₹50L+ recommended in operating reserve before scaling marketing

---

## Appendix A — Repo Layout

```
propfirm/
├─ apps/
│  ├─ api-gateway/
│  ├─ market-data-gateway/
│  ├─ simulator-engine/
│  ├─ rule-engine/
│  ├─ fraud-engine/
│  ├─ payout-service/
│  ├─ notification-service/
│  ├─ admin-api/
│  ├─ tick-writer-timescale/
│  ├─ tick-writer-clickhouse/
│  ├─ web/                  # Next.js trader app
│  ├─ admin-web/            # Next.js admin
│  └─ mobile/               # Expo
├─ packages/
│  ├─ contracts/
│  ├─ kafka-client/
│  ├─ db-postgres/
│  ├─ db-timescale/
│  ├─ db-clickhouse/
│  ├─ ui/
│  ├─ tradingview-config/
│  └─ rules-dsl/
├─ infra/
│  ├─ terraform/
│  └─ helm/
├─ tests/
│  ├─ e2e-playwright/
│  ├─ load-k6/
│  └─ contract-pact/
└─ ops/
   ├─ runbooks/
   └─ dashboards/
```

## Appendix B — Kafka Topic Catalog

| Topic | Partitions | Retention | Producers | Consumers |
|---|---|---|---|---|
| `market.ticks.v1` | 48 | 24h | market-data-gateway | simulator, tick-writers, socket-fanout |
| `orders.requested.v1` | 24 (key=accountId) | 7d | api-gateway | simulator-engine |
| `orders.filled.v1` | 24 | 30d | simulator-engine | rule-engine, position-svc, socket-fanout |
| `orders.rejected.v1` | 12 | 7d | simulator, api-gw | analytics, audit |
| `account.state.v1` | 24 | 30d | rule-engine | fraud-engine, dashboards |
| `fraud.events.v1` | 12 | 90d | fraud-engine | admin, alerting |
| `audit.log.v1` | 12 | 365d (S3 archive) | all services | clickhouse-writer, S3 archiver |
| `payout.events.v1` | 6 | 365d | payout-svc | notification, audit |
| `notifications.v1` | 6 | 7d | many | notification-svc |

## Appendix C — Cron Job Catalog (BullMQ)

```
* * * * *        — heartbeat: market-data-gateway feed health
*/1 * * * *      — Redis tick freshness check (alert if stale)
*/2 * * * *      — IP cluster detection
*/5 * * * *      — device fingerprint duplicate scan
*/10 * * * *     — trade correlation analysis
*/15 * * * *     — risk score recompute (active users)
0 * * * *        — Angel SmartAPI session refresh (TOTP login)
0 8 * * *        — daily fraud aggregation report → admin email
0 9 * * *        — instrument master pull from Angel
0 16 * * 1-5     — end-of-day square-off enforcement check
0 0 * * 0        — weekly compliance digest
0 2 * * *        — TimescaleDB compression / retention housekeeping
```

---

*End of v3 spec. Next deliverables on request: (1) Prisma schema with full migrations · (2) Angel SmartAPI gateway service skeleton (NestJS + ws client) · (3) Simulator engine matching algorithm · (4) Rule-DSL spec with examples · (5) Terraform skeleton for EKS+MSK+RDS · (6) k6 load test scripts · (7) T&C draft for SEBI-specialist review.*
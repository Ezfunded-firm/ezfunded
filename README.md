# EzFunded

Skill-based prop trading challenge platform — Next.js 15 + NestJS + Angel One SmartAPI.

## Quickstart

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env

docker compose up -d            # postgres + redis + redpanda
pnpm --filter @ezfunded/api prisma:migrate
pnpm dev                        # web on :3000, api on :4000
```

Visit:
- http://localhost:3000 — marketing site
- http://localhost:3000/plans — plans
- http://localhost:3000/login — Google + email-OTP login
- http://localhost:3000/dashboard/terminal — Angel One-style trading terminal

See [BUILD_PLAN.md](./BUILD_PLAN.md) for the full phased plan and
[PropFirm_Master_Spec_v2_Course.md](./PropFirm_Master_Spec_v2_Course.md) for the product spec.

## Auth

- Email OTP (no password)
- Google OAuth (`/auth/google`)

## Market data

Tick gateway uses [`smartapi-javascript`](https://www.npmjs.com/package/smartapi-javascript)
SmartAPI WebSocket V2 (Smart Stream). Without `SMARTAPI_*` env vars set, the gateway
runs in mock-tick mode so the UI works in dev.

# Secure Auth — Next.js 16 Login with Brute-Force Protection

A production-minded login page built with **Next.js 16**, **Better Auth**, **Zod 4** and a small **shadcn-style design system** (`src/components/ui`).

## Security features

| Threat | Protection | Where |
|---|---|---|
| Password guessing from one IP | Rate limit: 5 sign-in attempts / minute / IP (stored in DB) | `src/lib/auth.ts` |
| Distributed brute force (many IPs) | Account lockout after 5 failures, exponential backoff 15m → 24h | `src/lib/auth/brute-force.ts` |
| Malformed / oversized input | Zod validation on **both** client and server; password max 128 chars | `src/lib/validations/auth.ts` |
| User enumeration | Same error for unknown email and wrong password; lockout counted for unknown emails too | form + plugin |
| Open redirect after login | `?next=` only accepts same-site relative paths | `login-form.tsx` |
| Unauthorized page access | Optimistic cookie check in `proxy.ts` + real session check on the server | `src/proxy.ts`, `dashboard/page.tsx` |
| Clickjacking, sniffing, downgrade | Security headers (X-Frame-Options, nosniff, HSTS, …) | `next.config.ts` |
| CSRF | Better Auth origin checks on state-changing requests | built-in |
| Password storage | scrypt hashing | Better Auth built-in |

## Verified attack scenarios

| # | Scenario | Result |
|---|---|---|
| 1 | Correct credentials (mixed-case email) | `200` session created |
| 2 | Invalid input | `400 INVALID_INPUT` (server-side Zod) |
| 3 | 5 wrong passwords from 5 different IPs | `401` each |
| 4 | Correct password after that, new IP | `429 ACCOUNT_LOCKED`, `Retry-After: 900` |
| 5 | Unknown email | `401`, same message as wrong password |
| 6 | 7 requests from one IP | 6th and 7th → `429` |

## Getting started

```bash
npm install
cp .env.example .env        # then set BETTER_AUTH_SECRET (openssl rand -base64 32)
npm run db:migrate          # creates tables: user, session, account, loginAttempt, rateLimit…
npm run seed                # demo@example.com / Demo-Pass-2026!
npm run dev                 # http://localhost:3000/login
```

## Deploy to Vercel

1. **Import** the repository at [vercel.com/new](https://vercel.com/new).
2. **Storage → Create Database → Neon (Postgres)** and connect it to the project. This sets `DATABASE_URL` automatically.
3. **Environment variables:**
   - `BETTER_AUTH_SECRET`: a random 32+ character string
   - `NEXT_PUBLIC_DEMO_EMAIL` / `NEXT_PUBLIC_DEMO_PASSWORD` (optional): shows the demo account on the login page
4. **Deploy.** The `vercel-build` script runs migrations, creates the demo account (only if missing) and builds the app.

`BETTER_AUTH_URL` is optional on Vercel: it defaults to the production domain.

## Production notes

- **Database:** PostgreSQL in production (set `DATABASE_URL`), SQLite file locally when `DATABASE_URL` is empty.
- **IP headers:** `x-forwarded-for` is trusted for rate limiting. Only deploy behind a proxy that sets it (Vercel, Nginx, Cloudflare), otherwise clients can spoof it.
- **Lockout trade-off:** anyone can lock an account for 15 minutes by failing on purpose. Locks are time-boxed; add CAPTCHA after N failures or email-based unlock for high-value apps.
- **Next step ideas:** CAPTCHA (Turnstile) after 3 failures, 2FA (Better Auth `twoFactor` plugin), email notification on lockout, audit log.

## Stack

Next.js 16.5 · React 19 · Better Auth 1.7 · Zod 4 · Tailwind CSS 4 · TypeScript · PostgreSQL (pg) · SQLite for local dev

## License

[MIT](LICENSE) © 2026 Ahmed Sabry

All dependencies are under permissive licenses (MIT / Apache-2.0). The Cairo font is served via `next/font` under the SIL Open Font License.

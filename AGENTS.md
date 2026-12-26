# Project notes for AI coding agents

Read this first. It is the memory of this project between sessions.

## Owner and conventions
- Owner: **Ahmed Sabry**. Author every commit as `Ahmed Sabry <ahmedashryx@gmail.com>`.
- Never add AI names or attribution lines (no Co-Authored-By, no "Generated with…") to commits, PRs, branches or files.
- Talk to the owner in clear Egyptian Arabic; keep code, commits and PRs in English.
- Never deploy, change Vercel/Neon settings or accept terms without the owner's explicit OK.
- One branch per task, PR to `main`, **Rebase and merge**, delete the branch.

## Stack
Next.js 16 (App Router, `cacheComponents`), React 19, TypeScript, Better Auth 1.7, Zod 4, Tailwind 4, PostgreSQL (`pg`) in production, SQLite locally.

## Key files
- `src/lib/auth.ts`: Better Auth config (rate limits, sessions, base URL)
- `src/lib/auth/brute-force.ts`: account lockout plugin (5 failures → 15 min lock, doubling up to 24 h)
- `src/lib/validations/auth.ts`: Zod schemas shared by client and server
- `src/lib/db.ts`: Postgres when `DATABASE_URL` is set, else SQLite
- `src/components/ui/`: design system (Button, Input, Label, Card, Alert, FormField)
- `src/proxy.ts`: optimistic auth redirect for `/dashboard`
- `scripts/migrate.mts`, `scripts/seed.mts`: run on every Vercel build (`vercel-build`)

## Commands
```bash
npm run dev          # local, SQLite
npm run db:migrate   # create/update tables
npm run seed         # demo account (idempotent)
npm run typecheck && npm run lint
```

## Deployment
- Vercel team **Ahmed Sabry** (Hobby), project `secure-auth`, connected to GitHub: every merge to `main` deploys.
- Database: Neon `secure-auth-db` (Frankfurt), connected to this project only.
- Env vars on Vercel: `DATABASE_URL`, `BETTER_AUTH_SECRET` (sensitive), `NEXT_PUBLIC_DEMO_EMAIL`, `NEXT_PUBLIC_DEMO_PASSWORD`.
- Live: https://secure-auth-rosy-phi.vercel.app/login

## Known follow-ups
- Small timing difference between "unknown email" and "wrong password" responses (~30 ms): equalize before real production use.
- Lockout can be abused to lock a victim's account for 15 min: add CAPTCHA (Turnstile) after 3 failures.
- Ideas: 2FA (`twoFactor` plugin), lockout email notification, audit log.

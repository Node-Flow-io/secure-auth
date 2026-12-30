# Secure Auth

Production-minded login demo for Ahmed Sabry's portfolio: Next.js 16 with brute-force protection.
Live: https://secure-auth-rosy-phi.vercel.app/login (Vercel Hobby, team "Ahmed Sabry"; every merge to main deploys).

## Stack
Next.js 16 (App Router, `cacheComponents`), React 19, TypeScript, Better Auth 1.7, Zod 4, Tailwind 4.
PostgreSQL (`pg`, Neon `secure-auth-db`) in production, SQLite locally when `DATABASE_URL` is empty.

## Key files
- `src/lib/auth.ts`: Better Auth config (rate limits, sessions, base URL)
- `src/lib/auth/brute-force.ts`: account lockout plugin (5 failures → 15 min lock, doubling up to 24 h)
- `src/lib/validations/auth.ts`: Zod schemas shared by client and server
- `src/lib/db.ts`: Postgres or SQLite
- `src/proxy.ts`: optimistic auth redirect for `/dashboard` (the real check is on the server)
- `src/components/ui/`: design system (Button, Input, Label, Card, Alert, FormField)
- `scripts/migrate.mts`, `scripts/seed.mts`: run on every Vercel build (`vercel-build`)
- `next.config.ts`: security headers

## Commands
```bash
npm install
cp .env.example .env        # set BETTER_AUTH_SECRET (openssl rand -base64 32)
npm run db:migrate
npm run seed                # demo account, safe to run again
npm run dev                 # http://localhost:3000/login
npm run typecheck && npm run lint && npm run build
```
Run typecheck, lint and build before saying a change is done.

## Rules for this repo
- Security first: every change keeps the protections in the README table working (rate limit, lockout, same error for unknown
  email and wrong password, safe `?next=` redirect, server-side session check, security headers).
- Validate on both client and server with the shared Zod schemas.
- Never log passwords, tokens or session cookies. Never weaken a limit to make a test pass.
- Public sign-up stays closed (`ALLOW_SIGN_UP=false`) unless I ask for a sign-up page.
- Known follow-ups: equalize the ~30 ms timing gap between unknown email and wrong password; Turnstile after 3 failures.

## Ask me first
Vercel or Neon settings, environment variables, accepting any terms, deploying, pushing or merging.

## Git
Branch `<topic>/<short-name>`, commit as Ahmed Sabry with no AI attribution lines. PR to main, Rebase and merge, keep the branch.
I push and merge from my own browser unless I say otherwise.

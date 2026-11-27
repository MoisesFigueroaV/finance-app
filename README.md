# My Finance

Personal finance app built with Next.js 16, Hono, Drizzle (Neon Postgres) and Clerk.

## Features

- **Overview**: net worth, income, expenses, charts, budgets at risk and upcoming recurring payments.
- **Transactions**: filters by account and year, CSV import (flexible dates/amounts, duplicate detection, auto-categorization by payee), export to CSV or a printable PDF report.
- **Accounts**: type (bank, card, cash, savings, investment), initial balance and current balance.
- **Categories** and **monthly budgets** per category, with a warning at 80% and when exceeded.
- **Recurring transactions** (weekly / monthly / yearly), generated automatically when you open the app.
- **Savings goals** with progress and the monthly amount needed to reach them on time.
- **Settings**: language (Español / English), currency, regional format, light/dark theme.
- **Languages**: Spanish and English. The first visit uses the browser language; the choice is saved in a cookie. Translations live in `lib/i18n/es.ts` (key = English text).
- **Branding**: winged-wallet logo, app icons and a share image (`app/icon.svg`, `app/apple-icon.tsx`, `app/opengraph-image.tsx`). Set `NEXT_PUBLIC_APP_URL` to your real domain so link previews point to it.
- **Paid plan** (optional, off by default): set `NEXT_PUBLIC_BILLING_ENABLED=true` and the Lemon Squeezy keys to show the Pro plan and the chart paywall.
- **Command palette**: `⌘K` / `Ctrl+K` or `/` to search pages, accounts, categories and transactions; `N` creates a transaction.

## Getting started

```bash
cp .env.example .env.local   # fill in Clerk and Neon keys
bun install
bun run db:push              # create / update tables
bun dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Script | What it does |
| --- | --- |
| `bun dev` | Development server |
| `bun run build` | Production build |
| `bun run lint` | ESLint |
| `bun run typecheck` | TypeScript |
| `bun run test` | Unit and API tests (Vitest) |
| `bun run db:push` | Apply the Drizzle schema to the database |
| `bun run db:studio` | Browse the database |

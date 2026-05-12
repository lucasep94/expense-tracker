# Expense Tracker

A mobile-first personal finance PWA — track daily expenses and income, set monthly budgets per category, and review spending trends over time.

## Features

- **CRUD** — add, edit (tap a card), and swipe-to-delete expenses and income entries
- **Month navigation** — tap the period chip on the balance card to browse any of the last 12 months
- **Category budgets** — set a monthly limit per category in Settings; the Reports breakdown shows a progress bar and flags overruns
- **Category breakdown** — spending sorted by category with % of total and budget progress bars
- **Monthly trend chart** — 12-month bar chart in Reports; tap a bar to jump to that month
- **Dark mode** — system preference or manual toggle, persisted in `localStorage`
- **PWA** — installable on mobile and desktop; service worker caches the app shell and Supabase responses
- **Offline mode** — reads from cache; mutations queue locally and sync when back online

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, 100% client-side after layout shell) |
| Language | TypeScript strict |
| Styling | Tailwind CSS v4 + glassmorphism tokens |
| Animation | Framer Motion |
| Backend | Supabase (Postgres + Auth + RLS) |
| PWA | @serwist/next (webpack mode, production only) |

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY
npm run dev
```

> The dev server uses Turbopack. Serwist (service worker) only activates in production (`npm run build && npm start`).

## Database schema

### `expenses`

```sql
create type expense_category as enum (
  'food', 'transport', 'bills', 'shopping', 'entertainment', 'health', 'other'
);

create table public.expenses (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users on delete cascade,
  amount        numeric(12, 2) not null check (amount >= 0),
  type          text not null check (type in ('expense', 'income')) default 'expense',
  description   text not null,
  category      expense_category not null default 'other',
  date          timestamptz not null default now(),
  is_recurring  boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
```

### `budgets`

See [`supabase/migrations/001_budgets.sql`](supabase/migrations/001_budgets.sql).

```sql
create table public.budgets (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users on delete cascade,
  category      expense_category not null,
  monthly_limit numeric(12, 2) not null check (monthly_limit >= 0),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (user_id, category)
);
```

## Database policies (RLS)

Both tables have Row Level Security enabled. Each user can only read and write their own rows.

### `expenses`

```sql
alter table public.expenses enable row level security;

create policy "select own expenses"
  on public.expenses for select
  using (auth.uid() = user_id);

create policy "insert own expenses"
  on public.expenses for insert
  with check (auth.uid() = user_id);

create policy "update own expenses"
  on public.expenses for update
  using (auth.uid() = user_id);

create policy "delete own expenses"
  on public.expenses for delete
  using (auth.uid() = user_id);
```

### `budgets`

```sql
alter table public.budgets enable row level security;

create policy "select own budgets"
  on public.budgets for select
  using (auth.uid() = user_id);

create policy "insert own budgets"
  on public.budgets for insert
  with check (auth.uid() = user_id);

create policy "update own budgets"
  on public.budgets for update
  using (auth.uid() = user_id);

create policy "delete own budgets"
  on public.budgets for delete
  using (auth.uid() = user_id);
```

## Architecture notes

- **100% client-side rendering** after the layout shell — pure SPA over Supabase. `app/layout.tsx` is the only Server Component (metadata + theme-injection script).
- **No server actions or API routes** — all Supabase calls happen in React hooks (`useExpenses`, `useBudgets`, `useAuth`).
- **Offline queue** — `lib/offline/queue.ts` persists pending mutations to `localStorage`; `useExpenses` drains the queue on the `online` event.
- **Service worker** — `app/sw.ts` compiled by Serwist: `NetworkFirst` for Supabase REST (24 h cache fallback), `CacheFirst` for images (30 days), `StaleWhileRevalidate` for app shell assets.

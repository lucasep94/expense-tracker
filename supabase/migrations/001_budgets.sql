-- Monthly budget limits per category (one row per user+category, applies every month)
create table public.budgets (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users on delete cascade,
  category      expense_category not null,
  monthly_limit numeric(12, 2) not null check (monthly_limit >= 0),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (user_id, category)
);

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

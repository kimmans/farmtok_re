-- M5: 장터(거래)
create table if not exists public.market_items (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles (id) on delete cascade,
  trade_type text not null check (trade_type in ('sell','buy')),
  category text not null,
  title text not null,
  body text not null,
  price int not null default 0,
  region text not null,
  condition text not null default '',
  trade_status text not null default 'selling' check (trade_status in ('selling','reserved','done')),
  images text[] not null default '{}',
  view_count int not null default 0,
  like_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists market_created_idx on public.market_items (created_at desc);
create index if not exists market_author_idx on public.market_items (author_id);

drop trigger if exists trg_market_touch on public.market_items;
create trigger trg_market_touch before update on public.market_items
  for each row execute function public.touch_updated_at();

create or replace function public.increment_market_view(p_id uuid)
returns void language sql security definer set search_path = '' as $$
  update public.market_items set view_count = view_count + 1 where id = p_id;
$$;
grant execute on function public.increment_market_view(uuid) to anon, authenticated;

alter table public.market_items enable row level security;

drop policy if exists "market_select" on public.market_items;
create policy "market_select" on public.market_items for select using (true);

drop policy if exists "market_insert_own" on public.market_items;
create policy "market_insert_own" on public.market_items for insert
  with check (author_id = auth.uid());

drop policy if exists "market_update_own" on public.market_items;
create policy "market_update_own" on public.market_items for update
  using (author_id = auth.uid() or public.is_admin())
  with check (author_id = auth.uid() or public.is_admin());

drop policy if exists "market_delete_own" on public.market_items;
create policy "market_delete_own" on public.market_items for delete
  using (author_id = auth.uid() or public.is_admin());

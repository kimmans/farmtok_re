-- 지원사업 배너: 운영자가 시기별로 노출하는 사이드바 CTA
create table if not exists public.support_banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  href text,                -- 클릭 시 이동 링크(내부/외부)
  badge text,               -- 예: "마감 D-7", "신규", "접수중"
  starts_at date,           -- 노출 시작(null=즉시)
  ends_at date,             -- 노출 종료(null=무기한) — 시기별 운영
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.support_banners is '사이드바 지원사업 배너. 운영자(admin)가 시기별로 노출/변경';

-- updated_at 자동 갱신
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_support_banners_touch on public.support_banners;
create trigger trg_support_banners_touch
  before update on public.support_banners
  for each row execute function public.touch_updated_at();

-- ── RLS ──────────────────────────────────────────────
alter table public.support_banners enable row level security;

-- 읽기: 공개 (사이드바 노출). 노출기간 필터는 쿼리에서 처리.
drop policy if exists "banners_select_public" on public.support_banners;
create policy "banners_select_public"
  on public.support_banners for select
  using (true);

-- 쓰기: 운영자(admin)만
drop policy if exists "banners_admin_insert" on public.support_banners;
create policy "banners_admin_insert"
  on public.support_banners for insert
  with check ((select role from public.profiles where id = auth.uid()) = 'admin');

drop policy if exists "banners_admin_update" on public.support_banners;
create policy "banners_admin_update"
  on public.support_banners for update
  using ((select role from public.profiles where id = auth.uid()) = 'admin')
  with check ((select role from public.profiles where id = auth.uid()) = 'admin');

drop policy if exists "banners_admin_delete" on public.support_banners;
create policy "banners_admin_delete"
  on public.support_banners for delete
  using ((select role from public.profiles where id = auth.uid()) = 'admin');

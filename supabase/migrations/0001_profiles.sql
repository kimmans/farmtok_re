-- M2: 회원 프로필 + 가입 시 자동 생성 + RLS
-- profiles: auth.users 1:1 확장 테이블

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null,
  avatar_url text,
  region text,
  role text not null default 'user' check (role in ('user', 'admin')),
  is_certified boolean not null default false,
  certified_at timestamptz,
  created_at timestamptz not null default now()
);

comment on table public.profiles is '회원 프로필 (auth.users 확장). is_certified=청년농 선정자 인증';

-- ── RLS ──────────────────────────────────────────────
alter table public.profiles enable row level security;

-- 프로필은 누구나 열람 가능 (닉네임/인증배지 노출)
drop policy if exists "profiles_select_public" on public.profiles;
create policy "profiles_select_public"
  on public.profiles for select
  using (true);

-- 본인만 자신의 프로필 생성/수정
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ── 가입 시 프로필 자동 생성 ──────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nickname, avatar_url)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'name',
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'nickname',
      split_part(new.email, '@', 1),
      '농업인'
    ),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

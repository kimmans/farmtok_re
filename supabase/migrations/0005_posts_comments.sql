-- M3: 게시글/댓글/좋아요/스크랩

-- 운영자 판별 헬퍼 (RLS에서 재사용). invoker 권한 — profiles 공개 select 정책으로 동작.
create or replace function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false);
$$;

-- ── posts ────────────────────────────────────────────
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles (id) on delete cascade,
  board text not null check (board in ('support','facility','land','machine','supplies','youth')),
  post_type text not null default 'post' check (post_type in ('post','question')),
  category text not null,
  title text not null,
  body text not null,
  images text[] not null default '{}',
  view_count int not null default 0,
  like_count int not null default 0,
  comment_count int not null default 0,
  status text not null default 'published' check (status in ('published','hidden','deleted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists posts_board_created_idx on public.posts (board, created_at desc);
create index if not exists posts_author_idx on public.posts (author_id);

drop trigger if exists trg_posts_touch on public.posts;
create trigger trg_posts_touch before update on public.posts
  for each row execute function public.touch_updated_at();

-- ── comments ─────────────────────────────────────────
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  parent_id uuid references public.comments (id) on delete cascade,
  body text not null,
  is_accepted boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists comments_post_idx on public.comments (post_id, created_at);

-- ── likes / scraps ───────────────────────────────────
create table if not exists public.likes (
  user_id uuid not null references public.profiles (id) on delete cascade,
  post_id uuid not null references public.posts (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);
create table if not exists public.scraps (
  user_id uuid not null references public.profiles (id) on delete cascade,
  post_id uuid not null references public.posts (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

-- ── 카운트 동기화 트리거 ──────────────────────────────
create or replace function public.sync_comment_count()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    update public.posts set comment_count = comment_count + 1 where id = new.post_id;
  elsif tg_op = 'DELETE' then
    update public.posts set comment_count = greatest(comment_count - 1, 0) where id = old.post_id;
  end if;
  return null;
end;
$$;
drop trigger if exists trg_comments_count on public.comments;
create trigger trg_comments_count after insert or delete on public.comments
  for each row execute function public.sync_comment_count();

create or replace function public.sync_like_count()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    update public.posts set like_count = like_count + 1 where id = new.post_id;
  elsif tg_op = 'DELETE' then
    update public.posts set like_count = greatest(like_count - 1, 0) where id = old.post_id;
  end if;
  return null;
end;
$$;
drop trigger if exists trg_likes_count on public.likes;
create trigger trg_likes_count after insert or delete on public.likes
  for each row execute function public.sync_like_count();

-- ── 조회수 증가 (RLS 우회용 함수) ─────────────────────
create or replace function public.increment_post_view(p_id uuid)
returns void language sql security definer set search_path = '' as $$
  update public.posts set view_count = view_count + 1 where id = p_id and status <> 'deleted';
$$;

-- ── RLS ──────────────────────────────────────────────
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.likes enable row level security;
alter table public.scraps enable row level security;

-- posts
drop policy if exists "posts_select" on public.posts;
create policy "posts_select" on public.posts for select
  using (status <> 'deleted' or author_id = auth.uid() or public.is_admin());
drop policy if exists "posts_insert_own" on public.posts;
create policy "posts_insert_own" on public.posts for insert
  with check (author_id = auth.uid());
drop policy if exists "posts_update_own" on public.posts;
create policy "posts_update_own" on public.posts for update
  using (author_id = auth.uid() or public.is_admin())
  with check (author_id = auth.uid() or public.is_admin());
drop policy if exists "posts_delete_own" on public.posts;
create policy "posts_delete_own" on public.posts for delete
  using (author_id = auth.uid() or public.is_admin());

-- comments
drop policy if exists "comments_select" on public.comments;
create policy "comments_select" on public.comments for select using (true);
drop policy if exists "comments_insert_own" on public.comments;
create policy "comments_insert_own" on public.comments for insert
  with check (author_id = auth.uid());
drop policy if exists "comments_update_own" on public.comments;
create policy "comments_update_own" on public.comments for update
  using (author_id = auth.uid() or public.is_admin())
  with check (author_id = auth.uid() or public.is_admin());
drop policy if exists "comments_delete_own" on public.comments;
create policy "comments_delete_own" on public.comments for delete
  using (author_id = auth.uid() or public.is_admin());

-- likes / scraps (본인만 추가/삭제, 좋아요 조회는 공개·스크랩은 본인만)
drop policy if exists "likes_select" on public.likes;
create policy "likes_select" on public.likes for select using (true);
drop policy if exists "likes_insert_own" on public.likes;
create policy "likes_insert_own" on public.likes for insert with check (user_id = auth.uid());
drop policy if exists "likes_delete_own" on public.likes;
create policy "likes_delete_own" on public.likes for delete using (user_id = auth.uid());

drop policy if exists "scraps_select_own" on public.scraps;
create policy "scraps_select_own" on public.scraps for select using (user_id = auth.uid());
drop policy if exists "scraps_insert_own" on public.scraps;
create policy "scraps_insert_own" on public.scraps for insert with check (user_id = auth.uid());
drop policy if exists "scraps_delete_own" on public.scraps;
create policy "scraps_delete_own" on public.scraps for delete using (user_id = auth.uid());

-- 조회수 함수는 비로그인 포함 누구나 호출 가능
grant execute on function public.increment_post_view(uuid) to anon, authenticated;

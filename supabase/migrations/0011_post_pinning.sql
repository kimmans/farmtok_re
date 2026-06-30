-- 게시판 상단 고정: 공지(notice)/인기(featured)/인증(verified). 관리자만 지정.
alter table public.posts
  add column if not exists pin_type text check (pin_type in ('notice','featured','verified'));

alter table public.posts
  add column if not exists pin_rank int generated always as (
    case pin_type when 'notice' then 3 when 'featured' then 2 when 'verified' then 1 else 0 end
  ) stored;

create index if not exists posts_pin_created_idx on public.posts (pin_rank desc, created_at desc);

create or replace function public.enforce_post_pin()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if new.pin_type is not null and not public.is_admin() then
      new.pin_type := null;
    end if;
  elsif tg_op = 'UPDATE' then
    if new.pin_type is distinct from old.pin_type and not public.is_admin() then
      new.pin_type := old.pin_type;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_enforce_post_pin on public.posts;
create trigger trg_enforce_post_pin before insert or update on public.posts
  for each row execute function public.enforce_post_pin();

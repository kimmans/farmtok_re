-- M4: 청년농 인증 신청/심사
create table if not exists public.certifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  proof_paths text[] not null default '{}',
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  note text,
  reviewed_by uuid references public.profiles (id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists certifications_user_idx on public.certifications (user_id, created_at desc);
create index if not exists certifications_status_idx on public.certifications (status, created_at desc);
create unique index if not exists certifications_one_pending on public.certifications (user_id) where status = 'pending';

alter table public.certifications enable row level security;

drop policy if exists "cert_select_own_or_admin" on public.certifications;
create policy "cert_select_own_or_admin" on public.certifications for select
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "cert_insert_own" on public.certifications;
create policy "cert_insert_own" on public.certifications for insert
  with check (user_id = auth.uid() and status = 'pending');

drop policy if exists "cert_delete_own_pending" on public.certifications;
create policy "cert_delete_own_pending" on public.certifications for delete
  using (user_id = auth.uid() and status = 'pending');

create or replace function public.review_certification(p_id uuid, p_approve boolean, p_note text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  select user_id into v_user from public.certifications where id = p_id;
  if v_user is null then raise exception 'certification not found'; end if;
  update public.certifications
    set status = case when p_approve then 'approved' else 'rejected' end,
        note = p_note, reviewed_by = auth.uid(), reviewed_at = now()
    where id = p_id;
  if p_approve then
    update public.profiles set is_certified = true, certified_at = now() where id = v_user;
  else
    update public.profiles set is_certified = false, certified_at = null where id = v_user;
  end if;
end;
$$;
revoke execute on function public.review_certification(uuid, boolean, text) from public, anon;
grant execute on function public.review_certification(uuid, boolean, text) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('certifications', 'certifications', false, 10485760, array['image/webp','image/jpeg','image/png','application/pdf'])
on conflict (id) do update set public = false, file_size_limit = 10485760,
  allowed_mime_types = array['image/webp','image/jpeg','image/png','application/pdf'];

drop policy if exists "cert_proof_read" on storage.objects;
create policy "cert_proof_read" on storage.objects for select to authenticated
  using (bucket_id = 'certifications' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

drop policy if exists "cert_proof_insert" on storage.objects;
create policy "cert_proof_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'certifications' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "cert_proof_delete" on storage.objects;
create policy "cert_proof_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'certifications' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

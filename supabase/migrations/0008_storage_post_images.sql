-- 게시글 이미지 저장용 공개 버킷
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('post-images', 'post-images', true, 5242880, array['image/webp','image/jpeg','image/png'])
on conflict (id) do update
  set public = true,
      file_size_limit = 5242880,
      allowed_mime_types = array['image/webp','image/jpeg','image/png'];

-- 읽기: 공개
drop policy if exists "post_images_read" on storage.objects;
create policy "post_images_read" on storage.objects for select
  using (bucket_id = 'post-images');

-- 업로드: 로그인 사용자, 본인 폴더({uid}/...)에만
drop policy if exists "post_images_insert" on storage.objects;
create policy "post_images_insert" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'post-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- 수정/삭제: 본인 소유 객체만
drop policy if exists "post_images_update" on storage.objects;
create policy "post_images_update" on storage.objects for update to authenticated
  using (bucket_id = 'post-images' and owner = auth.uid());

drop policy if exists "post_images_delete" on storage.objects;
create policy "post_images_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'post-images' and owner = auth.uid());

-- 답변 채택: 글 작성자(또는 admin)가 자기 글의 댓글을 채택/해제.
-- 댓글 update RLS는 '댓글 작성자'만 허용하므로, 글 작성자 권한 확인은 이 함수로 처리.
create or replace function public.set_accepted_comment(p_comment_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_post uuid;
  v_post_author uuid;
  v_current boolean;
begin
  select c.post_id, c.is_accepted into v_post, v_current
  from public.comments c where c.id = p_comment_id;
  if v_post is null then
    raise exception 'comment not found';
  end if;

  select author_id into v_post_author from public.posts where id = v_post;
  if auth.uid() is null or (auth.uid() <> v_post_author and not public.is_admin()) then
    raise exception 'not allowed';
  end if;

  if v_current then
    update public.comments set is_accepted = false where id = p_comment_id;
  else
    update public.comments set is_accepted = false where post_id = v_post and is_accepted;
    update public.comments set is_accepted = true where id = p_comment_id;
  end if;
end;
$$;

revoke execute on function public.set_accepted_comment(uuid) from public, anon;
grant execute on function public.set_accepted_comment(uuid) to authenticated;

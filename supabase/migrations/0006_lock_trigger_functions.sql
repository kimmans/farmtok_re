-- 트리거 전용 함수의 RPC 외부 실행 권한 회수 (Supabase advisor 0028/0029)
-- 트리거는 함수 소유자 권한으로 실행되므로 EXECUTE 회수와 무관하게 동작한다.
revoke execute on function public.sync_comment_count() from public, anon, authenticated;
revoke execute on function public.sync_like_count() from public, anon, authenticated;

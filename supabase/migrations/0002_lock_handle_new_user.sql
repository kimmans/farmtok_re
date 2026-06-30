-- handle_new_user는 가입 트리거 전용. RPC(/rest/v1/rpc)로의 외부 실행 권한 회수.
-- 트리거는 함수 소유자 권한으로 실행되므로 EXECUTE 회수와 무관하게 정상 동작한다.
-- (Supabase security advisor 0028/0029 대응)
revoke execute on function public.handle_new_user() from public, anon, authenticated;

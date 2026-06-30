import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Next.js 16 Proxy (구 middleware). 매 요청마다 Supabase 세션 토큰을 갱신하고
 * 갱신된 쿠키를 요청/응답 양쪽에 반영한다. (supabase/ssr 규약)
 *
 * 참고: middleware → proxy 로 파일 규약이 변경됨 (Next 16). Node.js 런타임 기본.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // 중요: getUser() 호출이 만료 토큰을 갱신하고 setAll로 쿠키를 다시 심는다.
  // 이 호출을 빼면 로그인 세션이 서버 컴포넌트에서 유지되지 않는다.
  await supabase.auth.getUser();

  return response;
}

export const config = {
  matcher: [
    /*
     * 정적 파일·이미지 최적화·favicon 을 제외한 모든 경로에서 세션 갱신.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

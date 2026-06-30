import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/** 로그인 사용자의 프로필 (profiles 테이블 row를 카멜케이스로 매핑) */
export interface UserProfile {
  id: string;
  nickname: string;
  avatarUrl: string | null;
  region: string | null;
  role: "user" | "admin";
  isCertified: boolean;
}

/** 온보딩 완료 여부 — 지역까지 입력했으면 완료로 본다 */
export function isOnboarded(profile: UserProfile | null): boolean {
  return !!profile?.region;
}

/**
 * 현재 요청의 로그인 사용자 + 프로필을 조회한다.
 * react cache로 같은 요청 내 중복 호출(layout + page)을 1회로 합친다.
 */
export const getSessionUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { user: null, profile: null as UserProfile | null };

  const { data } = await supabase
    .from("profiles")
    .select("id, nickname, avatar_url, region, role, is_certified")
    .eq("id", user.id)
    .maybeSingle();

  const profile: UserProfile | null = data
    ? {
        id: data.id,
        nickname: data.nickname,
        avatarUrl: data.avatar_url,
        region: data.region,
        role: data.role,
        isCertified: data.is_certified,
      }
    : null;

  return { user, profile };
});

"use client";

import * as React from "react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

/** 카카오/구글 소셜 로그인 버튼 (간편 로그인) */
export function OAuthButtons() {
  const [loading, setLoading] = React.useState<"kakao" | "google" | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function signIn(provider: "kakao" | "google") {
    setError(null);
    setLoading(provider);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setError("소셜 로그인을 시작할 수 없습니다. 잠시 후 다시 시도하세요.");
      setLoading(null);
    }
    // 성공 시 Supabase가 외부 동의 화면으로 리다이렉트한다.
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => signIn("kakao")}
        disabled={loading !== null}
        className={cn(
          "flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#FEE500] text-sm font-semibold text-[#191600] transition-opacity hover:opacity-90 disabled:opacity-50",
        )}
      >
        <KakaoIcon />
        {loading === "kakao" ? "이동 중…" : "카카오로 시작하기"}
      </button>

      <button
        type="button"
        onClick={() => signIn("google")}
        disabled={loading !== null}
        className={cn(
          "flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-border bg-background text-sm font-semibold transition-colors hover:bg-accent disabled:opacity-50",
        )}
      >
        <GoogleIcon />
        {loading === "google" ? "이동 중…" : "Google로 시작하기"}
      </button>

      {error && <p className="text-center text-xs text-destructive">{error}</p>}
    </div>
  );
}

function KakaoIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden fill="currentColor">
      <path d="M12 3C6.48 3 2 6.58 2 11c0 2.84 1.93 5.33 4.83 6.74-.2.7-.73 2.6-.83 3-.13.5.18.49.39.36.16-.1 2.6-1.77 3.66-2.5.63.09 1.28.14 1.95.14 5.52 0 10-3.58 10-8S17.52 3 12 3Z" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z" />
    </svg>
  );
}

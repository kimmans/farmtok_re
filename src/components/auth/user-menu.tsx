"use client";

import * as React from "react";
import Link from "next/link";
import { UserRound, LogOut, BadgeCheck, ShieldCheck } from "lucide-react";
import { signOut } from "@/lib/auth-actions";
import type { UserProfile } from "@/lib/auth";

/** 헤더 우측 로그인 사용자 드롭다운 */
export function UserMenu({ profile }: { profile: UserProfile }) {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="내 메뉴"
        aria-expanded={open}
        className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary transition-colors hover:bg-primary/20"
      >
        {profile.nickname.charAt(0)}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            aria-hidden
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 top-11 z-50 w-52 overflow-hidden rounded-xl border border-border bg-background shadow-lg">
            <div className="border-b border-border px-4 py-3">
              <p className="flex items-center gap-1 truncate text-sm font-semibold">
                {profile.nickname}
                {profile.isCertified && (
                  <BadgeCheck className="size-4 shrink-0 text-primary" />
                )}
              </p>
              {profile.region && (
                <p className="truncate text-xs text-muted-foreground">
                  {profile.region}
                </p>
              )}
            </div>

            <Link
              href="/mypage"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-accent"
            >
              <UserRound className="size-4 text-muted-foreground" />
              마이페이지
            </Link>

            {profile.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-accent"
              >
                <ShieldCheck className="size-4 text-muted-foreground" />
                관리자
              </Link>
            )}

            <form action={signOut}>
              <button
                type="submit"
                className="flex w-full items-center gap-2 px-4 py-2.5 text-sm hover:bg-accent"
              >
                <LogOut className="size-4 text-muted-foreground" />
                로그아웃
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}

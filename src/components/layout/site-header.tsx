"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, X, Search, PenLine, Sprout, LogIn } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/auth/user-menu";
import { NAV_ITEMS, SITE_NAME } from "@/lib/constants";
import type { UserProfile } from "@/lib/auth";
import { cn } from "@/lib/utils";

export function SiteHeader({ profile }: { profile: UserProfile | null }) {
  const [open, setOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4">
        {/* 모바일 메뉴 버튼 */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="메뉴 열기"
          onClick={() => setOpen(true)}
        >
          <Menu />
        </Button>

        {/* 로고 */}
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sprout className="size-5" />
          </span>
          <span>{SITE_NAME}</span>
        </Link>

        {/* 데스크톱 검색 */}
        <div className="relative ml-4 hidden flex-1 max-w-md md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="검색 (종자, 트랙터, 지원사업…)" className="pl-9" />
        </div>

        {/* 우측 액션 */}
        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />
          {profile ? (
            <UserMenu profile={profile} />
          ) : (
            <Link href="/login" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "hidden sm:inline-flex")}>
              <LogIn />
              로그인
            </Link>
          )}
          <Link href="/write" className={cn(buttonVariants({ size: "sm" }))}>
            <PenLine />
            <span className="hidden sm:inline">글쓰기</span>
          </Link>
        </div>
      </div>

      {/* 모바일 드로어 */}
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <nav className="absolute left-0 top-0 flex h-full w-72 flex-col bg-background p-4 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2 font-bold">
                <Sprout className="size-5 text-primary" />
                {SITE_NAME}
              </span>
              <Button variant="ghost" size="icon" aria-label="메뉴 닫기" onClick={() => setOpen(false)}>
                <X />
              </Button>
            </div>
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.slug}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
                >
                  <item.icon className="size-4 text-muted-foreground" />
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

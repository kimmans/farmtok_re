"use client";

import { setPostPin } from "@/lib/post-actions";
import { cn } from "@/lib/utils";
import type { PinType } from "@/lib/types";

const OPTIONS: { value: string; label: string }[] = [
  { value: "notice", label: "공지" },
  { value: "featured", label: "인기" },
  { value: "verified", label: "인증" },
  { value: "", label: "해제" },
];

/** 운영자 전용 — 글 상단 고정 지정 */
export function PinControl({
  postId,
  board,
  current,
}: {
  postId: string;
  board: string;
  current: PinType;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-border p-3">
      <span className="text-xs font-medium text-muted-foreground">관리자 · 상단 고정</span>
      {OPTIONS.map((o) => {
        const active = (current ?? "") === o.value;
        return (
          <form key={o.label} action={setPostPin}>
            <input type="hidden" name="id" value={postId} />
            <input type="hidden" name="board" value={board} />
            <input type="hidden" name="pin" value={o.value} />
            <button
              type="submit"
              disabled={active}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:bg-accent",
              )}
            >
              {o.label}
            </button>
          </form>
        );
      })}
    </div>
  );
}

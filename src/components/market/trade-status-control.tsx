"use client";

import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { setTradeStatus, deleteMarketItem } from "@/lib/market-actions";
import { cn } from "@/lib/utils";

const STATUSES = [
  { key: "selling", label: "판매중" },
  { key: "reserved", label: "예약중" },
  { key: "done", label: "거래완료" },
] as const;

/** 거래글 작성자/운영자용 — 상태 변경 + 수정/삭제 */
export function TradeStatusControl({
  id,
  current,
}: {
  id: string;
  current: string;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border p-4">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">거래 상태 변경</span>
        <div className="flex gap-2">
          {STATUSES.map((s) => {
            const active = s.key === current;
            return (
              <form key={s.key} action={setTradeStatus} className="flex-1">
                <input type="hidden" name="id" value={id} />
                <input type="hidden" name="status" value={s.key} />
                <button
                  type="submit"
                  disabled={active}
                  className={cn(
                    "w-full rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:bg-accent",
                  )}
                >
                  {s.label}
                </button>
              </form>
            );
          })}
        </div>
      </div>

      <div className="flex gap-2">
        <Link href={`/market/write?id=${id}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
          <Pencil />
          수정
        </Link>
        <form
          action={deleteMarketItem}
          onSubmit={(e) => {
            if (!confirm("이 거래글을 삭제할까요?")) e.preventDefault();
          }}
        >
          <input type="hidden" name="id" value={id} />
          <Button type="submit" variant="outline" size="sm" className="text-destructive hover:text-destructive">
            <Trash2 />
            삭제
          </Button>
        </form>
      </div>
    </div>
  );
}

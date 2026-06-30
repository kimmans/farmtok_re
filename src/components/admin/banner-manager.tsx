"use client";

import * as React from "react";
import { useActionState } from "react";
import { Plus, Pencil, Trash2, Eye, EyeOff, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  saveBanner,
  toggleBanner,
  deleteBanner,
  type BannerFormState,
} from "@/lib/admin-actions";
import type { SupportBanner } from "@/lib/banners";

const INITIAL: BannerFormState = {};

export function BannerManager({ banners }: { banners: SupportBanner[] }) {
  const [editing, setEditing] = React.useState<SupportBanner | null>(null);
  const [state, formAction, pending] = useActionState(saveBanner, INITIAL);

  // 저장 성공 시 편집 모드 해제
  const prevMsg = React.useRef<string | undefined>(undefined);
  React.useEffect(() => {
    if (state.message && state.message !== prevMsg.current) {
      prevMsg.current = state.message;
      setEditing(null);
    }
  }, [state.message]);

  return (
    <div className="flex flex-col gap-6">
      {/* 추가/수정 폼 */}
      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">
            {editing ? "배너 수정" : "새 배너 추가"}
          </h2>
          {editing && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setEditing(null)}
            >
              <X /> 취소
            </Button>
          )}
        </div>

        {/* key로 편집 대상 바뀔 때 defaultValue 리셋 */}
        <form
          key={editing?.id ?? "new"}
          action={formAction}
          className="flex flex-col gap-3"
        >
          {editing && <input type="hidden" name="id" value={editing.id} />}

          <Field label="제목 *">
            <Input name="title" required defaultValue={editing?.title ?? ""} placeholder="예: 2026 청년농 영농정착지원사업" />
          </Field>
          <Field label="설명">
            <Input name="description" defaultValue={editing?.description ?? ""} placeholder="한 줄 설명 (선택)" />
          </Field>
          <Field label="링크 (href)">
            <Input name="href" defaultValue={editing?.href ?? ""} placeholder="/board/support 또는 https://..." />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="배지 (선택)">
              <Input name="badge" defaultValue={editing?.badge ?? ""} placeholder="예: 접수중 (비우면 마감 D-day 자동)" />
            </Field>
            <Field label="정렬 순서">
              <Input name="sort_order" type="number" defaultValue={String(editing?.sortOrder ?? 0)} />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="노출 시작일">
              <Input name="starts_at" type="date" defaultValue={editing?.startsAt ?? ""} />
            </Field>
            <Field label="노출 종료일 (마감)">
              <Input name="ends_at" type="date" defaultValue={editing?.endsAt ?? ""} />
            </Field>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="is_active"
              defaultChecked={editing ? editing.isActive : true}
              className="size-4 accent-[var(--color-primary)]"
            />
            노출 활성화
          </label>

          {state.error && <p className="text-sm text-destructive">{state.error}</p>}
          {state.message && <p className="text-sm text-primary">{state.message}</p>}

          <Button type="submit" disabled={pending} className="w-fit">
            {editing ? <Pencil /> : <Plus />}
            {pending ? "저장 중…" : editing ? "수정 저장" : "배너 추가"}
          </Button>
        </form>
      </Card>

      {/* 목록 */}
      <div className="flex flex-col gap-2">
        <h2 className="font-semibold">등록된 배너 ({banners.length})</h2>
        {banners.length === 0 && (
          <p className="text-sm text-muted-foreground">아직 등록된 배너가 없습니다.</p>
        )}
        {banners.map((b) => (
          <Card key={b.id} className="flex items-center gap-3 p-3.5">
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 font-medium">
                <span className="truncate">{b.title}</span>
                {!b.isActive && (
                  <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                    비활성
                  </span>
                )}
              </p>
              <p className="text-xs text-muted-foreground">
                {periodLabel(b.startsAt, b.endsAt)}
                {b.badge ? ` · ${b.badge}` : ""}
                {` · 정렬 ${b.sortOrder}`}
              </p>
            </div>

            <Button type="button" variant="ghost" size="icon" aria-label="수정" onClick={() => setEditing(b)}>
              <Pencil />
            </Button>

            <form action={toggleBanner}>
              <input type="hidden" name="id" value={b.id} />
              <input type="hidden" name="next" value={String(!b.isActive)} />
              <Button type="submit" variant="ghost" size="icon" aria-label={b.isActive ? "숨기기" : "노출"}>
                {b.isActive ? <Eye /> : <EyeOff />}
              </Button>
            </form>

            <form action={deleteBanner}>
              <input type="hidden" name="id" value={b.id} />
              <Button type="submit" variant="ghost" size="icon" aria-label="삭제" className="text-destructive hover:text-destructive">
                <Trash2 />
              </Button>
            </form>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium">{label}</span>
      {children}
    </label>
  );
}

function periodLabel(startsAt: string | null, endsAt: string | null): string {
  if (!startsAt && !endsAt) return "상시 노출";
  return `${startsAt ?? "즉시"} ~ ${endsAt ?? "무기한"}`;
}

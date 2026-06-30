"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ImageUploader } from "@/components/board/image-uploader";
import { saveMarketItem, type MarketFormState } from "@/lib/market-actions";
import { MARKET_CATEGORIES } from "@/lib/constants";

const INITIAL: MarketFormState = {};
const CONDITIONS = ["새상품", "중고(상)", "중고(중)", "중고(하)", "무관"];

export interface MarketFormInitial {
  id: string;
  tradeType: "sell" | "buy";
  category: string;
  title: string;
  body: string;
  price: number;
  region: string;
  condition: string;
  images: string[];
}

export function MarketForm({ initial, userId }: { initial?: MarketFormInitial; userId: string }) {
  const [state, formAction, pending] = useActionState(saveMarketItem, INITIAL);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {initial && <input type="hidden" name="id" value={initial.id} />}

      <Field label="거래 유형">
        <div className="flex h-10 items-center gap-4 text-sm">
          <label className="flex items-center gap-1.5">
            <input type="radio" name="trade_type" value="sell" defaultChecked={initial?.tradeType !== "buy"} />
            판매
          </label>
          <label className="flex items-center gap-1.5">
            <input type="radio" name="trade_type" value="buy" defaultChecked={initial?.tradeType === "buy"} />
            구함
          </label>
        </div>
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="카테고리">
          <select
            name="category"
            defaultValue={initial?.category ?? ""}
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="" disabled>선택하세요</option>
            {MARKET_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field label="상품 상태">
          <select
            name="condition"
            defaultValue={initial?.condition ?? "중고(중)"}
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
          >
            {CONDITIONS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="제목">
        <Input name="title" required minLength={2} defaultValue={initial?.title ?? ""} placeholder="예: 대동 40마력 트랙터 판매" />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="가격 (원, 나눔/제안은 0)">
          <Input name="price" type="number" min={0} step={1000} defaultValue={String(initial?.price ?? 0)} placeholder="0" />
        </Field>
        <Field label="지역">
          <Input name="region" required defaultValue={initial?.region ?? ""} placeholder="예: 전북 김제시" />
        </Field>
      </div>

      <Field label="내용">
        <textarea
          name="body"
          required
          minLength={5}
          rows={8}
          defaultValue={initial?.body ?? ""}
          placeholder="상품 상태, 거래 방식 등을 적어주세요."
          className="w-full resize-y rounded-lg border border-input bg-background px-3 py-2 text-sm leading-7 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </Field>

      <ImageUploader userId={userId} initial={initial?.images} />

      {state.error && <p className="text-sm text-destructive">{state.error}</p>}

      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? "저장 중…" : initial ? "수정 완료" : "등록"}
        </Button>
      </div>
    </form>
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

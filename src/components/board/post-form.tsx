"use client";

import * as React from "react";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ImageUploader } from "@/components/board/image-uploader";
import { savePost, type PostFormState } from "@/lib/post-actions";
import { BOARD_ITEMS, CATEGORIES, type BoardSlug } from "@/lib/constants";

type BoardParam = Exclude<BoardSlug, "market">;
const INITIAL: PostFormState = {};

export interface PostFormInitial {
  id: string;
  board: BoardParam;
  postType: "post" | "question";
  category: string;
  title: string;
  body: string;
  images: string[];
}

export function PostForm({ initial, userId }: { initial?: PostFormInitial; userId: string }) {
  const [state, formAction, pending] = useActionState(savePost, INITIAL);
  const [board, setBoard] = React.useState<BoardParam>(
    initial?.board ?? (BOARD_ITEMS[0].slug as BoardParam),
  );
  const categories = CATEGORIES[board];

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {initial && <input type="hidden" name="id" value={initial.id} />}

      {/* 게시판 + 유형 */}
      <div className="grid grid-cols-2 gap-3">
        <Field label="게시판">
          <select
            name="board"
            value={board}
            onChange={(e) => setBoard(e.target.value as BoardParam)}
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
          >
            {BOARD_ITEMS.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="유형">
          <div className="flex h-10 items-center gap-4 text-sm">
            <label className="flex items-center gap-1.5">
              <input type="radio" name="post_type" value="post" defaultChecked={initial?.postType !== "question"} />
              일반글
            </label>
            <label className="flex items-center gap-1.5">
              <input type="radio" name="post_type" value="question" defaultChecked={initial?.postType === "question"} />
              질문
            </label>
          </div>
        </Field>
      </div>

      {/* 카테고리 */}
      <Field label="카테고리">
        <select
          name="category"
          defaultValue={initial?.category ?? ""}
          key={board}
          className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
        >
          <option value="" disabled>
            선택하세요
          </option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </Field>

      <Field label="제목">
        <Input name="title" required minLength={2} defaultValue={initial?.title ?? ""} placeholder="제목을 입력하세요" />
      </Field>

      <Field label="내용">
        <textarea
          name="body"
          required
          minLength={5}
          rows={12}
          defaultValue={initial?.body ?? ""}
          placeholder="내용을 입력하세요. 질문이라면 상황을 구체적으로 적을수록 좋은 답변을 받을 수 있어요."
          className="w-full resize-y rounded-lg border border-input bg-background px-3 py-2 text-sm leading-7 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </Field>

      <ImageUploader userId={userId} initial={initial?.images} />

      {state.error && <p className="text-sm text-destructive">{state.error}</p>}

      <div className="flex justify-end gap-2">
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

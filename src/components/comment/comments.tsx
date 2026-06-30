"use client";

import * as React from "react";
import { useActionState } from "react";
import { CheckCircle2, Trash2, LogIn, CornerDownRight, MessageSquare } from "lucide-react";
import Link from "next/link";
import { CertifiedBadge } from "@/components/certified-badge";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  createComment,
  replyComment,
  deleteComment,
  acceptComment,
  type PostFormState,
} from "@/lib/post-actions";
import { cn, formatRelativeTime } from "@/lib/utils";
import type { Comment } from "@/lib/types";

const INITIAL: PostFormState = {};

export function Comments({
  comments,
  postId,
  board,
  isQuestion,
  currentUserId,
  isAdmin,
  canAccept,
}: {
  comments: Comment[];
  postId: string;
  board: string;
  isQuestion: boolean;
  currentUserId: string | null;
  isAdmin: boolean;
  /** 글 작성자 또는 운영자 (답변 채택 권한) */
  canAccept: boolean;
}) {
  const [state, formAction, pending] = useActionState(createComment, INITIAL);
  const noun = isQuestion ? "답변" : "댓글";

  // 트리 구성: 최상위(부모 없음) + 부모별 자식
  const top = comments
    .filter((c) => !c.parentId)
    .sort(
      (a, b) =>
        Number(b.isAccepted) - Number(a.isAccepted) ||
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    );
  const childrenOf = (id: string) =>
    comments
      .filter((c) => c.parentId === id)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  return (
    <div className="flex flex-col gap-4">
      {top.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          아직 {noun}이 없습니다. 첫 {noun}을 남겨보세요.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {top.map((c) => (
            <CommentNode
              key={c.id}
              comment={c}
              replies={childrenOf(c.id)}
              postId={postId}
              board={board}
              isQuestion={isQuestion}
              currentUserId={currentUserId}
              isAdmin={isAdmin}
              canAccept={canAccept}
            />
          ))}
        </ul>
      )}

      {/* 새 댓글/답변 작성 */}
      {currentUserId ? (
        <form action={formAction} className="flex flex-col gap-2">
          <input type="hidden" name="post_id" value={postId} />
          <input type="hidden" name="board" value={board} />
          <textarea
            key={comments.length}
            name="body"
            required
            minLength={2}
            rows={3}
            placeholder={`${noun}을 입력하세요`}
            className="w-full resize-y rounded-lg border border-input bg-background px-3 py-2 text-sm leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          {state.error && <p className="text-sm text-destructive">{state.error}</p>}
          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={pending}>
              {pending ? "등록 중…" : `${noun} 등록`}
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-6 text-center">
          <p className="text-sm text-muted-foreground">{noun}을 작성하려면 로그인이 필요합니다.</p>
          <Link href="/login" className={cn(buttonVariants({ size: "sm" }))}>
            <LogIn />
            로그인
          </Link>
        </div>
      )}
    </div>
  );
}

function CommentNode({
  comment: c,
  replies,
  postId,
  board,
  isQuestion,
  currentUserId,
  isAdmin,
  canAccept,
}: {
  comment: Comment;
  replies: Comment[];
  postId: string;
  board: string;
  isQuestion: boolean;
  currentUserId: string | null;
  isAdmin: boolean;
  canAccept: boolean;
}) {
  const [replying, setReplying] = React.useState(false);

  return (
    <li
      className={cn(
        "rounded-xl border p-4",
        c.isAccepted ? "border-primary/40 bg-primary/5" : "border-border bg-card",
      )}
    >
      <CommentBody
        c={c}
        postId={postId}
        board={board}
        currentUserId={currentUserId}
        isAdmin={isAdmin}
      />

      {/* 액션: 채택(질문글·권한자) / 답글 */}
      <div className="mt-2 flex items-center gap-3 text-xs">
        {isQuestion && canAccept && (
          <form action={acceptComment}>
            <input type="hidden" name="comment_id" value={c.id} />
            <input type="hidden" name="post_id" value={postId} />
            <input type="hidden" name="board" value={board} />
            <button
              type="submit"
              className={cn(
                "inline-flex items-center gap-1 font-medium transition-colors",
                c.isAccepted ? "text-primary" : "text-muted-foreground hover:text-primary",
              )}
            >
              <CheckCircle2 className="size-3.5" />
              {c.isAccepted ? "채택 취소" : "답변 채택"}
            </button>
          </form>
        )}
        {currentUserId && (
          <button
            type="button"
            onClick={() => setReplying((v) => !v)}
            className="inline-flex items-center gap-1 font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <MessageSquare className="size-3.5" />
            답글
          </button>
        )}
      </div>

      {/* 답글 작성 폼 */}
      {replying && currentUserId && (
        <form
          action={replyComment}
          className="mt-3 flex flex-col gap-2"
          onSubmit={() => setReplying(false)}
        >
          <input type="hidden" name="post_id" value={postId} />
          <input type="hidden" name="board" value={board} />
          <input type="hidden" name="parent_id" value={c.id} />
          <textarea
            name="body"
            required
            minLength={2}
            rows={2}
            placeholder="답글을 입력하세요"
            className="w-full resize-y rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" size="sm" variant="ghost" onClick={() => setReplying(false)}>
              취소
            </Button>
            <Button type="submit" size="sm">
              답글 등록
            </Button>
          </div>
        </form>
      )}

      {/* 대댓글 */}
      {replies.length > 0 && (
        <ul className="mt-3 flex flex-col gap-3 border-l-2 border-border pl-3">
          {replies.map((r) => (
            <li key={r.id} className="rounded-lg bg-muted/40 p-3">
              <div className="mb-1 flex items-center gap-1 text-xs text-muted-foreground">
                <CornerDownRight className="size-3" />
              </div>
              <CommentBody
                c={r}
                postId={postId}
                board={board}
                currentUserId={currentUserId}
                isAdmin={isAdmin}
              />
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

function CommentBody({
  c,
  postId,
  board,
  currentUserId,
  isAdmin,
}: {
  c: Comment;
  postId: string;
  board: string;
  currentUserId: string | null;
  isAdmin: boolean;
}) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
          {c.author.nickname.charAt(0)}
        </span>
        <span className="text-sm font-semibold">{c.author.nickname}</span>
        {c.author.isCertified && <CertifiedBadge />}
        {c.isAccepted && (
          <Badge variant="primary">
            <CheckCircle2 />
            채택된 답변
          </Badge>
        )}
        <span className="ml-auto text-xs text-muted-foreground">
          {formatRelativeTime(c.createdAt)}
        </span>
        {(c.author.id === currentUserId || isAdmin) && (
          <form action={deleteComment}>
            <input type="hidden" name="id" value={c.id} />
            <input type="hidden" name="post_id" value={postId} />
            <input type="hidden" name="board" value={board} />
            <button
              type="submit"
              aria-label="삭제"
              className="text-muted-foreground transition-colors hover:text-destructive"
            >
              <Trash2 className="size-3.5" />
            </button>
          </form>
        )}
      </div>
      <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed">{c.body}</p>
    </>
  );
}

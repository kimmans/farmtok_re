"use client";

import { useFormStatus } from "react-dom";
import { Heart, Bookmark } from "lucide-react";
import { toggleLike, toggleScrap } from "@/lib/post-actions";
import { cn, formatCount } from "@/lib/utils";

/** 글 상세 좋아요/스크랩 토글 */
export function PostInteractions({
  postId,
  board,
  likeCount,
  liked,
  scrapped,
}: {
  postId: string;
  board: string;
  likeCount: number;
  liked: boolean;
  scrapped: boolean;
}) {
  return (
    <div className="flex items-center justify-center gap-3">
      <form action={toggleLike}>
        <input type="hidden" name="post_id" value={postId} />
        <input type="hidden" name="board" value={board} />
        <ToggleButton active={liked} activeClass="border-primary bg-primary/10 text-primary">
          <Heart className={cn("size-4", liked && "fill-current")} />
          좋아요 {formatCount(likeCount)}
        </ToggleButton>
      </form>

      <form action={toggleScrap}>
        <input type="hidden" name="post_id" value={postId} />
        <input type="hidden" name="board" value={board} />
        <ToggleButton active={scrapped} activeClass="border-primary bg-primary/10 text-primary">
          <Bookmark className={cn("size-4", scrapped && "fill-current")} />
          {scrapped ? "스크랩됨" : "스크랩"}
        </ToggleButton>
      </form>
    </div>
  );
}

function ToggleButton({
  active,
  activeClass,
  children,
}: {
  active: boolean;
  activeClass: string;
  children: React.ReactNode;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      aria-pressed={active}
      disabled={pending}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors disabled:opacity-60",
        active ? activeClass : "border-border text-muted-foreground hover:bg-accent",
      )}
    >
      {children}
    </button>
  );
}

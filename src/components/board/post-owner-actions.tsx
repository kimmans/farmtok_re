"use client";

import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { deletePost } from "@/lib/post-actions";
import { cn } from "@/lib/utils";

/** 글 작성자/운영자에게만 노출되는 수정·삭제 버튼 */
export function PostOwnerActions({ postId, board }: { postId: string; board: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <Link
        href={`/write?id=${postId}`}
        className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
      >
        <Pencil />
        수정
      </Link>
      <form
        action={deletePost}
        onSubmit={(e) => {
          if (!confirm("이 글을 삭제할까요? 되돌릴 수 없습니다.")) e.preventDefault();
        }}
      >
        <input type="hidden" name="id" value={postId} />
        <input type="hidden" name="board" value={board} />
        <button
          type="submit"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "text-destructive hover:text-destructive")}
        >
          <Trash2 />
          삭제
        </button>
      </form>
    </div>
  );
}

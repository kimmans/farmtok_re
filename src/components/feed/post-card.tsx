import Link from "next/link";
import { Eye, Heart, MessageSquare, BadgeCheck, HelpCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PinBadge } from "@/components/board/pin-badge";
import { getNavItem } from "@/lib/constants";
import { cn, formatRelativeTime, formatCount } from "@/lib/utils";
import type { Post } from "@/lib/types";

/** 피드/게시판 목록의 글 카드 */
export function PostCard({ post, showBoard = false }: { post: Post; showBoard?: boolean }) {
  const board = getNavItem(post.board);

  return (
    <Link href={`/board/${post.board}/${post.id}`} className="block">
      <Card className="p-4 transition-colors hover:border-primary/40 hover:bg-accent/40 sm:p-5">
        {/* 메타 배지 */}
        <div className="flex flex-wrap items-center gap-1.5">
          <PinBadge pinType={post.pinType} />
          {showBoard && board && (
            <Badge variant="muted">
              <board.icon />
              {board.label}
            </Badge>
          )}
          {post.postType === "question" && (
            <Badge variant="primary">
              <HelpCircle />
              질문
            </Badge>
          )}
          <Badge variant="outline">{post.category}</Badge>
        </div>

        {/* 제목 + 본문 */}
        <h3 className="mt-2.5 line-clamp-1 font-semibold">{post.title}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{post.body}</p>

        {/* 작성자 + 통계 */}
        <div className="mt-3.5 flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
              {post.author.nickname.charAt(0)}
            </span>
            <span className="truncate font-medium text-foreground">{post.author.nickname}</span>
            {post.author.isCertified && <BadgeCheck className="size-3.5 shrink-0 text-primary" />}
            <span aria-hidden>·</span>
            <span className="shrink-0">{formatRelativeTime(post.createdAt)}</span>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <Stat icon={<Eye className="size-3.5" />} value={formatCount(post.viewCount)} />
            <Stat icon={<Heart className="size-3.5" />} value={formatCount(post.likeCount)} />
            <Stat
              icon={<MessageSquare className="size-3.5" />}
              value={formatCount(post.commentCount)}
              highlight={post.commentCount > 0}
            />
          </div>
        </div>
      </Card>
    </Link>
  );
}

function Stat({ icon, value, highlight }: { icon: React.ReactNode; value: string; highlight?: boolean }) {
  return (
    <span className={cn("flex items-center gap-1", highlight && "text-primary")}>
      {icon}
      {value}
    </span>
  );
}

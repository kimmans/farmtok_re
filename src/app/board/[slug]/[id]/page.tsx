import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { ChevronLeft, Eye, MessageSquare, HelpCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CertifiedBadge } from "@/components/certified-badge";
import { Comments } from "@/components/comment/comments";
import { PostOwnerActions } from "@/components/board/post-owner-actions";
import { PostInteractions } from "@/components/board/post-interactions";
import { PinBadge } from "@/components/board/pin-badge";
import { PinControl } from "@/components/board/pin-control";
import { getNavItem } from "@/lib/constants";
import { getPostById, getComments, incrementView, getMyInteraction } from "@/lib/posts";
import { getSessionUser } from "@/lib/auth";
import { formatRelativeTime, formatCount } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const post = await getPostById(id);
  if (!post) return { title: "게시글" };
  return { title: post.title, description: post.body.slice(0, 100) };
}

export default async function PostDetailPage({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params;
  const post = await getPostById(id);
  if (!post || post.board !== slug) notFound();

  const { user, profile } = await getSessionUser();
  const [, comments, interaction] = await Promise.all([
    incrementView(post.id),
    getComments(post.id),
    getMyInteraction(post.id, user?.id ?? null),
  ]);

  const board = getNavItem(post.board);
  const isQuestion = post.postType === "question";
  const isAdmin = profile?.role === "admin";
  const canManage = post.author.id === user?.id || isAdmin;

  return (
    <article className="flex flex-col gap-5">
      <Link
        href={`/board/${post.board}`}
        className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-4" />
        {board?.label}
      </Link>

      {/* 본문 헤더 */}
      <header className="flex flex-col gap-3 border-b border-border pb-5">
        <div className="flex flex-wrap items-center gap-1.5">
          <PinBadge pinType={post.pinType} />
          {isQuestion && (
            <Badge variant="primary">
              <HelpCircle />
              질문
            </Badge>
          )}
          <Badge variant="outline">{post.category}</Badge>
        </div>
        <h1 className="text-2xl font-bold leading-snug">{post.title}</h1>
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
            {post.author.nickname.charAt(0)}
          </span>
          <span className="font-medium text-foreground">{post.author.nickname}</span>
          {post.author.isCertified && <CertifiedBadge />}
          {post.author.region && <span className="text-xs">{post.author.region}</span>}
          <span aria-hidden>·</span>
          <span className="text-xs">{formatRelativeTime(post.createdAt)}</span>
          {canManage && (
            <div className="ml-auto">
              <PostOwnerActions postId={post.id} board={post.board} />
            </div>
          )}
        </div>
      </header>

      {/* 운영자 상단 고정 컨트롤 */}
      {isAdmin && <PinControl postId={post.id} board={post.board} current={post.pinType} />}

      {/* 본문 */}
      <div className="whitespace-pre-wrap text-[15px] leading-7">{post.body}</div>

      {/* 첨부 이미지 */}
      {post.images.length > 0 && (
        <div className="flex flex-col gap-3">
          {post.images.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={src}
              src={src}
              alt={`${post.title} 이미지 ${i + 1}`}
              loading="lazy"
              className="w-full rounded-xl border border-border"
            />
          ))}
        </div>
      )}

      {/* 통계 */}
      <div className="flex items-center gap-4 border-t border-border pt-3 text-sm text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Eye className="size-4" />
          {formatCount(post.viewCount)}
        </span>
        <span className="flex items-center gap-1.5">
          <MessageSquare className="size-4" />
          {formatCount(post.commentCount)}
        </span>
      </div>

      {/* 좋아요 / 스크랩 */}
      <div className="border-b border-border pb-5">
        <PostInteractions
          postId={post.id}
          board={post.board}
          likeCount={post.likeCount}
          liked={interaction.liked}
          scrapped={interaction.scrapped}
        />
      </div>

      {/* 답변/댓글 */}
      <section className="flex flex-col gap-4">
        <h2 className="font-bold">
          {isQuestion ? "답변" : "댓글"} <span className="text-primary">{comments.length}</span>
        </h2>
        <Comments
          comments={comments}
          postId={post.id}
          board={post.board}
          isQuestion={isQuestion}
          currentUserId={user?.id ?? null}
          isAdmin={isAdmin}
          canAccept={canManage}
        />
      </section>
    </article>
  );
}

import Link from "next/link";
import { AiDocBanner } from "@/components/ai-doc-banner";
import { PostCard } from "@/components/feed/post-card";
import { Badge } from "@/components/ui/badge";
import { NAV_ITEMS } from "@/lib/constants";
import { getPosts } from "@/lib/posts";
import { EmptyState } from "@/components/empty-state";

export default async function HomePage() {
  const { items } = await getPosts({ pageSize: 12 });

  return (
    <div className="flex flex-col gap-6">
      {/* AI 문서작성 배너 (별도 CTA) */}
      <AiDocBanner />

      {/* 게시판 바로가기 칩 */}
      <div className="flex flex-wrap gap-2">
        {NAV_ITEMS.map((item) => (
          <Link key={item.slug} href={item.href}>
            <Badge variant="outline" className="cursor-pointer px-3 py-1.5 hover:bg-accent">
              <item.icon className="size-3.5" />
              {item.label}
            </Badge>
          </Link>
        ))}
      </div>

      {/* 통합 피드 (고정글 우선 · 최신순) */}
      {items.length === 0 ? (
        <EmptyState message="아직 게시글이 없습니다. 첫 글을 남겨보세요." />
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((post) => (
            <PostCard key={post.id} post={post} showBoard />
          ))}
        </div>
      )}
    </div>
  );
}

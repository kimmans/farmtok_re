import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { PenLine } from "lucide-react";
import { PostCard } from "@/components/feed/post-card";
import { CategoryChips } from "@/components/board/category-chips";
import { SearchBar } from "@/components/board/search-bar";
import { Pagination } from "@/components/board/pagination";
import { EmptyState } from "@/components/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { getNavItem, CATEGORIES, SITE_NAME, type BoardSlug } from "@/lib/constants";
import { getPosts } from "@/lib/posts";
import { cn } from "@/lib/utils";

type BoardParam = Exclude<BoardSlug, "market">;

function resolveBoard(slug: string) {
  const item = getNavItem(slug);
  if (!item || item.isMarket) return null;
  return item;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const board = resolveBoard(slug);
  if (!board) return { title: "게시판" };
  return { title: board.label, description: `${board.label} · ${board.description} | ${SITE_NAME}` };
}

export default async function BoardPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ category?: string; q?: string; page?: string }>;
}) {
  const { slug } = await params;
  const board = resolveBoard(slug);
  if (!board) notFound();

  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const basePath = `/board/${slug}`;

  const { items, totalPages, total } = await getPosts({
    board: slug as BoardParam,
    category: sp.category,
    q: sp.q,
    page,
  });

  return (
    <div className="flex flex-col gap-5">
      {/* 게시판 헤더 */}
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <board.icon className="size-6" />
          </span>
          <div>
            <h1 className="text-xl font-bold">{board.label}</h1>
            <p className="text-sm text-muted-foreground">{board.description}</p>
          </div>
        </div>
        <Link href="/write" className={cn(buttonVariants({ size: "sm" }))}>
          <PenLine />
          <span className="hidden sm:inline">글쓰기</span>
        </Link>
      </header>

      {/* 검색 + 카테고리 */}
      <SearchBar basePath={basePath} defaultValue={sp.q} hidden={{ category: sp.category }} placeholder={`${board.label} 검색`} />
      <CategoryChips basePath={basePath} categories={CATEGORIES[slug as BoardParam]} current={sp.category} baseParams={{ q: sp.q }} />

      {/* 개수 */}
      <div className="flex justify-end">
        <span className="text-xs text-muted-foreground">{total}개</span>
      </div>

      {/* 목록 */}
      {items.length === 0 ? (
        <EmptyState message={sp.q ? `'${sp.q}' 검색 결과가 없습니다.` : "아직 게시글이 없습니다."} />
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      <Pagination basePath={basePath} page={page} totalPages={totalPages} baseParams={{ category: sp.category, q: sp.q }} />
    </div>
  );
}

import Link from "next/link";
import type { Metadata } from "next";
import { Store, Plus } from "lucide-react";
import { MarketCard } from "@/components/market/market-card";
import { CategoryChips } from "@/components/board/category-chips";
import { SearchBar } from "@/components/board/search-bar";
import { SortTabs } from "@/components/board/sort-tabs";
import { Pagination } from "@/components/board/pagination";
import { EmptyState } from "@/components/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { MARKET_CATEGORIES, SITE_NAME } from "@/lib/constants";
import { getMarketItems } from "@/lib/market";
import { cn, buildHref } from "@/lib/utils";

export const metadata: Metadata = {
  title: "거래",
  description: `농업 품목 통합 중고 장터 — 농기계·시설자재·농기구 거래 | ${SITE_NAME}`,
};

const TYPE_TABS = [
  { key: undefined, label: "전체" },
  { key: "sell", label: "판매" },
  { key: "buy", label: "구함" },
] as const;

export default async function MarketPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; sort?: string; page?: string; type?: string }>;
}) {
  const sp = await searchParams;
  const sort = sp.sort === "popular" ? "popular" : "latest";
  const page = Math.max(1, Number(sp.page) || 1);
  const tradeType = sp.type === "sell" || sp.type === "buy" ? sp.type : undefined;
  const basePath = "/market";

  const { items, totalPages, total } = await getMarketItems({
    category: sp.category,
    q: sp.q,
    tradeType,
    sort,
    page,
  });

  const shared = { q: sp.q, sort: sp.sort, type: sp.type, category: sp.category };

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Store className="size-6" />
          </span>
          <div>
            <h1 className="text-xl font-bold">거래</h1>
            <p className="text-sm text-muted-foreground">농기계·시설자재·농기구 통합 중고 장터</p>
          </div>
        </div>
        <Link href="/market/write" className={cn(buttonVariants({ size: "sm" }))}>
          <Plus />
          <span className="hidden sm:inline">거래글 등록</span>
        </Link>
      </header>

      <SearchBar basePath={basePath} defaultValue={sp.q} hidden={{ category: sp.category, sort: sp.sort, type: sp.type }} placeholder="거래 검색 (트랙터, 하우스 골조…)" />

      {/* 판매/구함 토글 */}
      <div className="flex gap-2">
        {TYPE_TABS.map((t) => {
          const active = tradeType === t.key;
          return (
            <Link
              key={t.label}
              href={buildHref(basePath, { ...shared, type: t.key, page: undefined })}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:bg-accent",
              )}
            >
              {t.label}
            </Link>
          );
        })}
      </div>

      <CategoryChips basePath={basePath} categories={MARKET_CATEGORIES} current={sp.category} baseParams={{ q: sp.q, sort: sp.sort, type: sp.type }} />

      <div className="flex items-end justify-between">
        <SortTabs basePath={basePath} current={sort} baseParams={{ category: sp.category, q: sp.q, type: sp.type }} />
        <span className="pb-2 text-xs text-muted-foreground">{total}개</span>
      </div>

      {items.length === 0 ? (
        <EmptyState message={sp.q ? `'${sp.q}' 검색 결과가 없습니다.` : "등록된 거래글이 없습니다."} />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {items.map((item) => (
            <MarketCard key={item.id} item={item} />
          ))}
        </div>
      )}

      <Pagination basePath={basePath} page={page} totalPages={totalPages} baseParams={{ category: sp.category, q: sp.q, sort: sp.sort, type: sp.type }} />
    </div>
  );
}

import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { ChevronLeft, MapPin, Eye, ImageIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CertifiedBadge } from "@/components/certified-badge";
import { TradeStatusControl } from "@/components/market/trade-status-control";
import { TRADE_STATUS_LABEL, SITE_NAME } from "@/lib/constants";
import { getMarketItemById, incrementMarketView } from "@/lib/market";
import { getSessionUser } from "@/lib/auth";
import { formatPrice, formatRelativeTime, formatCount } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const item = await getMarketItemById(id);
  if (!item) return { title: "거래" };
  return { title: item.title, description: item.body.slice(0, 100) };
}

function priceLabel(price: number, isBuy: boolean) {
  if (isBuy) return "가격 제안";
  if (price === 0) return "나눔/문의";
  return formatPrice(price);
}

export default async function MarketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = await getMarketItemById(id);
  if (!item) notFound();

  const { user, profile } = await getSessionUser();
  await incrementMarketView(item.id);

  const isBuy = item.tradeType === "buy";
  const done = item.status === "done";
  const canManage = item.author.id === user?.id || profile?.role === "admin";

  return (
    <article className="flex flex-col gap-5">
      <Link href="/market" className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" />
        거래
      </Link>

      {/* 이미지 */}
      {item.images.length > 0 ? (
        <div className="flex flex-col gap-2">
          {item.images.map((src, i) => (
            <div key={src} className="relative overflow-hidden rounded-xl border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`${item.title} ${i + 1}`} loading="lazy" className="w-full" />
              {done && i === 0 && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <span className="rounded-md bg-background/90 px-4 py-1.5 font-bold">거래완료</span>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="relative flex aspect-video items-center justify-center rounded-xl bg-muted">
          <ImageIcon className="size-10 text-muted-foreground/50" />
          {done && (
            <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/50">
              <span className="rounded-md bg-background/90 px-4 py-1.5 font-bold">거래완료</span>
            </div>
          )}
        </div>
      )}

      {/* 정보 */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant={isBuy ? "outline" : "primary"}>{isBuy ? "구함" : "판매"}</Badge>
          <Badge variant="muted">{item.category}</Badge>
          <Badge variant="outline">{TRADE_STATUS_LABEL[item.status]}</Badge>
        </div>
        <h1 className="text-2xl font-bold leading-snug">{item.title}</h1>
        <p className="text-2xl font-bold text-primary">{priceLabel(item.price, isBuy)}</p>

        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
            {item.author.nickname.charAt(0)}
          </span>
          <span className="font-medium text-foreground">{item.author.nickname}</span>
          {item.author.isCertified && <CertifiedBadge />}
          <span className="flex items-center gap-1 text-xs">
            <MapPin className="size-3" />
            {item.region}
          </span>
          <span aria-hidden>·</span>
          <span className="text-xs">{formatRelativeTime(item.createdAt)}</span>
        </div>

        {item.condition && (
          <dl className="flex gap-4 text-sm text-muted-foreground">
            <div className="flex gap-1.5">
              <dt>상태</dt>
              <dd className="font-medium text-foreground">{item.condition}</dd>
            </div>
          </dl>
        )}
      </div>

      <div className="whitespace-pre-wrap border-t border-border pt-4 text-[15px] leading-7">{item.body}</div>

      <div className="flex items-center gap-4 border-y border-border py-3 text-sm text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Eye className="size-4" />
          {formatCount(item.viewCount)}
        </span>
      </div>

      {/* 작성자/운영자: 상태 변경·수정·삭제 */}
      {canManage && <TradeStatusControl id={item.id} current={item.status} />}
    </article>
  );
}

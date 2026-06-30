import Link from "next/link";
import { MapPin, ImageIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TRADE_STATUS_LABEL } from "@/lib/constants";
import { cn, formatPrice, formatRelativeTime } from "@/lib/utils";
import type { MarketItem } from "@/lib/types";

function priceLabel(item: MarketItem) {
  if (item.tradeType === "buy") return "구해요";
  if (item.price === 0) return "나눔/문의";
  return formatPrice(item.price);
}

export function MarketCard({ item }: { item: MarketItem }) {
  const done = item.status === "done";

  return (
    <Link href={`/market/${item.id}`} className="block">
      <Card className="overflow-hidden p-0 transition-colors hover:border-primary/40">
        {/* 이미지 영역 */}
        <div className="relative flex aspect-[4/3] items-center justify-center bg-muted">
          {item.images.length > 0 ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.images[0]} alt={item.title} className="size-full object-cover" />
          ) : (
            <ImageIcon className="size-8 text-muted-foreground/50" />
          )}
          <div className="absolute left-2 top-2 flex gap-1">
            <Badge variant={item.tradeType === "buy" ? "outline" : "primary"}>
              {item.tradeType === "buy" ? "구함" : "판매"}
            </Badge>
          </div>
          {done && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <span className="rounded-md bg-background/90 px-3 py-1 text-sm font-bold">거래완료</span>
            </div>
          )}
        </div>

        <div className="p-3">
          <div className="flex items-center gap-1.5">
            <StatusDot status={item.status} />
            <span className="text-xs text-muted-foreground">{TRADE_STATUS_LABEL[item.status]}</span>
            <Badge variant="muted" className="ml-auto">
              {item.category}
            </Badge>
          </div>
          <h3 className="mt-1.5 line-clamp-1 text-sm font-semibold">{item.title}</h3>
          <p className="mt-1 font-bold text-primary">{priceLabel(item)}</p>
          <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3" />
            {item.region}
            <span aria-hidden>·</span>
            {formatRelativeTime(item.createdAt)}
          </p>
        </div>
      </Card>
    </Link>
  );
}

function StatusDot({ status }: { status: MarketItem["status"] }) {
  return (
    <span
      className={cn(
        "size-2 rounded-full",
        status === "selling" && "bg-primary",
        status === "reserved" && "bg-amber-500",
        status === "done" && "bg-muted-foreground",
      )}
    />
  );
}

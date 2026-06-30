import Link from "next/link";
import { Megaphone, ArrowUpRight } from "lucide-react";
import type { SupportBanner } from "@/lib/banners";

/** 사이드바 하단 — 운영자가 시기별로 노출하는 지원사업 배너 */
export function SupportBanners({ banners = [] }: { banners?: SupportBanner[] }) {
  if (banners.length === 0) return null;

  return (
    <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
      <p className="flex items-center gap-1.5 px-1 text-xs font-semibold text-muted-foreground">
        <Megaphone className="size-3.5" />
        진행 중 지원사업
      </p>
      {banners.map((b) => (
        <BannerCard key={b.id} banner={b} />
      ))}
    </div>
  );
}

function BannerCard({ banner }: { banner: SupportBanner }) {
  const dday = ddayLabel(banner.endsAt);
  const tag = banner.badge ?? dday;

  const inner = (
    <>
      <div className="flex items-start justify-between gap-1.5">
        <span className="text-sm font-bold leading-snug">{banner.title}</span>
        {banner.href && (
          <ArrowUpRight className="mt-0.5 size-3.5 shrink-0 text-primary opacity-0 transition-opacity group-hover:opacity-100" />
        )}
      </div>
      {banner.description && (
        <p className="line-clamp-2 text-xs text-muted-foreground">{banner.description}</p>
      )}
      {tag && (
        <span className="w-fit rounded bg-primary/15 px-1.5 py-0.5 text-[11px] font-semibold text-primary">
          {tag}
        </span>
      )}
    </>
  );

  const className =
    "group flex flex-col gap-1.5 rounded-xl border border-primary/20 bg-gradient-to-br from-primary/10 to-transparent p-3 transition-colors hover:border-primary/40";

  if (banner.href) {
    const external = /^https?:\/\//.test(banner.href);
    return external ? (
      <a href={banner.href} target="_blank" rel="noopener noreferrer" className={className}>
        {inner}
      </a>
    ) : (
      <Link href={banner.href} className={className}>
        {inner}
      </Link>
    );
  }

  return <div className={className}>{inner}</div>;
}

/** 종료일 → "D-7" / "오늘 마감" / null */
function ddayLabel(endsAt: string | null): string | null {
  if (!endsAt) return null;
  const end = new Date(`${endsAt}T23:59:59`);
  const now = new Date();
  const diff = Math.ceil((end.getTime() - now.getTime()) / 86_400_000);
  if (diff < 0) return null;
  if (diff === 0) return "오늘 마감";
  return `마감 D-${diff}`;
}

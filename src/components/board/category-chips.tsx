import Link from "next/link";
import { cn, buildHref } from "@/lib/utils";

interface Props {
  basePath: string;
  categories: string[];
  current?: string;
  /** 보존할 기존 파라미터 (q, sort 등) */
  baseParams?: Record<string, string | undefined>;
}

export function CategoryChips({ basePath, categories, current, baseParams = {} }: Props) {
  const href = (cat?: string) => buildHref(basePath, { ...baseParams, category: cat, page: undefined });

  return (
    <div className="flex flex-wrap gap-2">
      <Chip href={href(undefined)} active={!current}>
        전체
      </Chip>
      {categories.map((c) => (
        <Chip key={c} href={href(c)} active={current === c}>
          {c}
        </Chip>
      ))}
    </div>
  );
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={cn(
        "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground",
      )}
    >
      {children}
    </Link>
  );
}

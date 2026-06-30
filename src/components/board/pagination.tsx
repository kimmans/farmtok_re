import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn, buildHref } from "@/lib/utils";

interface Props {
  basePath: string;
  page: number;
  totalPages: number;
  baseParams?: Record<string, string | undefined>;
}

export function Pagination({ basePath, page, totalPages, baseParams = {} }: Props) {
  if (totalPages <= 1) return null;
  const href = (p: number) => buildHref(basePath, { ...baseParams, page: p === 1 ? undefined : p });
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav className="flex items-center justify-center gap-1" aria-label="페이지네이션">
      <PageLink href={href(page - 1)} disabled={page <= 1} aria-label="이전">
        <ChevronLeft className="size-4" />
      </PageLink>
      {pages.map((p) => (
        <PageLink key={p} href={href(p)} active={p === page}>
          {p}
        </PageLink>
      ))}
      <PageLink href={href(page + 1)} disabled={page >= totalPages} aria-label="다음">
        <ChevronRight className="size-4" />
      </PageLink>
    </nav>
  );
}

function PageLink({
  href,
  active,
  disabled,
  children,
  ...props
}: {
  href: string;
  active?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
} & React.AriaAttributes) {
  const cls = cn(
    "flex h-9 min-w-9 items-center justify-center rounded-md px-2 text-sm font-medium transition-colors",
    active
      ? "bg-primary text-primary-foreground"
      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
  );
  if (disabled) {
    return (
      <span className={cn(cls, "pointer-events-none opacity-40")} {...props}>
        {children}
      </span>
    );
  }
  return (
    <Link href={href} className={cls} {...props}>
      {children}
    </Link>
  );
}

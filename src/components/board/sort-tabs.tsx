import Link from "next/link";
import { Flame, Clock } from "lucide-react";
import { cn, buildHref } from "@/lib/utils";

interface Props {
  basePath: string;
  current: "popular" | "latest";
  baseParams?: Record<string, string | undefined>;
}

export function SortTabs({ basePath, current, baseParams = {} }: Props) {
  const href = (sort: string) => buildHref(basePath, { ...baseParams, sort, page: undefined });

  return (
    <div className="flex items-center gap-1 border-b border-border">
      <Tab href={href("popular")} active={current === "popular"}>
        <Flame className="size-4" /> 인기
      </Tab>
      <Tab href={href("latest")} active={current === "latest"}>
        <Clock className="size-4" /> 최신
      </Tab>
    </div>
  );
}

function Tab({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors",
        active ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </Link>
  );
}

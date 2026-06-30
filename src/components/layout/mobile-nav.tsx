"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home } from "lucide-react";
import { NAV_ITEMS, MOBILE_TAB_SLUGS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const TABS = [
  { slug: "home", label: "홈", href: "/", icon: Home },
  ...MOBILE_TAB_SLUGS.map((slug) => NAV_ITEMS.find((i) => i.slug === slug)!),
];

export function MobileNav() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur md:hidden">
      <div className="flex h-16 items-stretch">
        {TABS.map((tab) => (
          <Link
            key={tab.slug}
            href={tab.href}
            className={cn(
              "flex flex-1 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors",
              isActive(tab.href) ? "text-primary" : "text-muted-foreground",
            )}
          >
            <tab.icon className="size-5" />
            {tab.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home } from "lucide-react";
import { NAV_ITEMS } from "@/lib/constants";
import { SupportBanners } from "@/components/layout/support-banners";
import type { SupportBanner } from "@/lib/banners";
import { cn } from "@/lib/utils";

export function SiteSidebar({ banners }: { banners: SupportBanner[] }) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <aside className="hidden w-56 shrink-0 md:block">
      <nav className="sticky top-20 flex flex-col gap-1">
        <SidebarLink href="/" label="홈" active={pathname === "/"}>
          <Home className="size-4" />
        </SidebarLink>
        <div className="my-2 h-px bg-border" />
        {NAV_ITEMS.map((item) => (
          <SidebarLink key={item.slug} href={item.href} label={item.label} active={isActive(item.href)}>
            <item.icon className="size-4" />
          </SidebarLink>
        ))}
        <SupportBanners banners={banners} />
      </nav>
    </aside>
  );
}

function SidebarLink({
  href,
  label,
  active,
  children,
}: {
  href: string;
  label: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
      )}
    >
      {children}
      {label}
    </Link>
  );
}

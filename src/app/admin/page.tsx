import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { getAllBanners } from "@/lib/banners";
import { BannerManager } from "@/components/admin/banner-manager";
import { AdminNav } from "@/components/admin/admin-nav";

export const metadata: Metadata = { title: "관리자" };

export default async function AdminPage() {
  const { user, profile } = await getSessionUser();
  if (!user) redirect("/login");
  if (profile?.role !== "admin") redirect("/"); // 운영자 전용

  const banners = await getAllBanners();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 py-2">
      <div className="flex items-center gap-2">
        <ShieldCheck className="size-5 text-primary" />
        <h1 className="text-xl font-bold">관리자 · 지원사업 배너</h1>
      </div>
      <AdminNav />

      <p className="text-sm text-muted-foreground">
        사이드바에 노출되는 지원사업 배너를 시기별로 관리합니다. 노출 종료일을 지나면 자동으로 숨겨집니다.
      </p>

      <BannerManager banners={banners} />
    </div>
  );
}

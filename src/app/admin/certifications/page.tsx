import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { getPendingCertifications, signProofUrls } from "@/lib/certifications";
import { AdminNav } from "@/components/admin/admin-nav";
import { CertReviewCard } from "@/components/admin/cert-review-card";

export const metadata: Metadata = { title: "관리자 · 인증 심사" };

export default async function AdminCertificationsPage() {
  const { user, profile } = await getSessionUser();
  if (!user) redirect("/login");
  if (profile?.role !== "admin") redirect("/");

  const pending = await getPendingCertifications();

  // 각 신청의 증빙에 서명 URL 부여
  const cards = await Promise.all(
    pending.map(async (c) => {
      const urls = await signProofUrls(c.proofPaths);
      const proofs = c.proofPaths.map((path, i) => ({
        url: urls[i] ?? "",
        isPdf: path.toLowerCase().endsWith(".pdf"),
      }));
      return { ...c, proofs };
    }),
  );

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 py-2">
      <div className="flex items-center gap-2">
        <ShieldCheck className="size-5 text-primary" />
        <h1 className="text-xl font-bold">관리자 · 청년농 인증 심사</h1>
      </div>

      <AdminNav />

      {cards.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          대기 중인 인증 신청이 없습니다.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {cards.map((c) => (
            <CertReviewCard
              key={c.id}
              id={c.id}
              nickname={c.nickname}
              region={c.region}
              createdAt={c.createdAt}
              proofs={c.proofs}
            />
          ))}
        </div>
      )}
    </div>
  );
}

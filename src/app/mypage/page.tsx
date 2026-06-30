import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MapPin, FileText, MessageSquare, Bookmark, LogOut } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CertifiedBadge } from "@/components/certified-badge";
import { getSessionUser, isOnboarded } from "@/lib/auth";
import { getUserStats } from "@/lib/posts";
import { getMyCertification } from "@/lib/certifications";
import { signOut } from "@/lib/auth-actions";
import { CertificationForm } from "@/components/cert/certification-form";
import { cancelCertification } from "@/lib/cert-actions";
import { BadgeCheck, Clock, XCircle } from "lucide-react";

export const metadata: Metadata = { title: "마이페이지" };

export default async function MyPage() {
  const { user, profile } = await getSessionUser();
  if (!user) redirect("/login");
  if (!isOnboarded(profile)) redirect("/onboarding");

  const p = profile!;
  const [stats, cert] = await Promise.all([
    getUserStats(p.id),
    getMyCertification(p.id),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 py-2">
      <h1 className="text-xl font-bold">마이페이지</h1>

      {/* 프로필 카드 */}
      <Card className="flex items-center gap-4 p-5">
        <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
          {p.nickname.charAt(0)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-lg font-bold">{p.nickname}</span>
            {p.isCertified && <CertifiedBadge />}
            {p.role === "admin" && (
              <span className="rounded-md bg-secondary px-2 py-0.5 text-xs font-semibold">
                관리자
              </span>
            )}
          </div>
          <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="size-3.5" />
            {p.region}
          </p>
        </div>
      </Card>

      {/* 활동 */}
      <div className="grid grid-cols-3 gap-3">
        <ActivityStat icon={FileText} label="내 글" value={stats.posts} />
        <ActivityStat icon={MessageSquare} label="내 댓글" value={stats.comments} />
        <ActivityStat icon={Bookmark} label="스크랩" value={stats.scraps} />
      </div>

      {/* 청년농 인증 */}
      <Card className="flex flex-col gap-3 p-5">
        <h2 className="font-semibold">청년농 인증</h2>

        {p.isCertified ? (
          <p className="flex items-center gap-2 text-sm text-primary">
            <BadgeCheck className="size-4" />
            인증된 청년농입니다. 답변에 인증 배지가 표시됩니다.
          </p>
        ) : cert?.status === "pending" ? (
          <div className="flex flex-col gap-2">
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="size-4" />
              제출하신 증빙을 관리자가 검토 중입니다.
            </p>
            <form action={cancelCertification}>
              <input type="hidden" name="id" value={cert.id} />
              <Button type="submit" variant="outline" size="sm">
                신청 취소
              </Button>
            </form>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              청년농 선정자는 증빙(선정 통지서 등)을 제출하면 인증 배지를 받아 신뢰도 높은 답변을 달 수 있습니다.
            </p>
            {cert?.status === "rejected" && (
              <p className="flex items-start gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                <XCircle className="mt-0.5 size-4 shrink-0" />
                <span>이전 신청이 반려되었습니다.{cert.note ? ` 사유: ${cert.note}` : ""} 다시 신청할 수 있습니다.</span>
              </p>
            )}
            <CertificationForm userId={p.id} />
          </>
        )}
      </Card>

      {/* 로그아웃 */}
      <form action={signOut}>
        <Button type="submit" variant="outline" className="w-full">
          <LogOut />
          로그아웃
        </Button>
      </form>
    </div>
  );
}

function ActivityStat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
}) {
  return (
    <Card className="flex flex-col items-center gap-1 p-4">
      <Icon className="size-5 text-muted-foreground" />
      <span className="text-lg font-bold">{value}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </Card>
  );
}

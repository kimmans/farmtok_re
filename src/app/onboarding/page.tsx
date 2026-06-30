import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { OnboardingForm } from "@/components/auth/onboarding-form";
import { getSessionUser, isOnboarded } from "@/lib/auth";

export const metadata: Metadata = { title: "프로필 설정" };

export default async function OnboardingPage() {
  const { user, profile } = await getSessionUser();
  if (!user) redirect("/login");
  if (isOnboarded(profile)) redirect("/mypage");

  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-sm flex-col justify-center gap-6 py-8">
      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-xl font-bold">환영합니다! 👋</h1>
        <p className="text-sm text-muted-foreground">
          커뮤니티에서 사용할 닉네임과 활동 지역을 알려주세요.
        </p>
      </div>
      <OnboardingForm defaultNickname={profile?.nickname ?? ""} />
    </div>
  );
}

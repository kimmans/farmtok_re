import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Sprout } from "lucide-react";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { EmailAuthForm } from "@/components/auth/email-auth-form";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = { title: "로그인" };

export default async function LoginPage() {
  // 이미 로그인했으면 홈으로
  const { user } = await getSessionUser();
  if (user) redirect("/");

  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-sm flex-col justify-center gap-6 py-8">
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <Sprout className="size-6" />
        </span>
        <h1 className="text-xl font-bold">팜톡 로그인</h1>
        <p className="text-sm text-muted-foreground">
          간편하게 시작하고 농업인 커뮤니티에 참여하세요.
        </p>
      </div>

      <OAuthButtons />

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        또는 이메일로
        <span className="h-px flex-1 bg-border" />
      </div>

      <EmailAuthForm />

      <p className="text-center text-xs text-muted-foreground">
        로그인 없이도{" "}
        <Link href="/" className="font-medium text-foreground underline-offset-2 hover:underline">
          모든 게시판을 열람
        </Link>
        할 수 있습니다.
      </p>
    </div>
  );
}

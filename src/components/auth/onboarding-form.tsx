"use client";

import { useActionState } from "react";
import { UserRound, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { completeOnboarding, type AuthFormState } from "@/lib/auth-actions";

const INITIAL: AuthFormState = {};

/** 닉네임/지역 온보딩 폼 */
export function OnboardingForm({ defaultNickname }: { defaultNickname: string }) {
  const [state, formAction, pending] = useActionState(completeOnboarding, INITIAL);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="nickname" className="text-sm font-medium">
          닉네임
        </label>
        <div className="relative">
          <UserRound className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="nickname"
            name="nickname"
            required
            minLength={2}
            maxLength={20}
            defaultValue={defaultNickname}
            placeholder="커뮤니티에서 쓸 이름"
            className="pl-9"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="region" className="text-sm font-medium">
          활동 지역
        </label>
        <div className="relative">
          <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="region"
            name="region"
            required
            placeholder="예: 전북 김제시"
            className="pl-9"
          />
        </div>
      </div>

      {state.error && <p className="text-xs text-destructive">{state.error}</p>}

      <Button type="submit" disabled={pending} className="mt-1 h-11">
        {pending ? "저장 중…" : "시작하기"}
      </Button>
    </form>
  );
}

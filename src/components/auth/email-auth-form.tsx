"use client";

import * as React from "react";
import { useActionState } from "react";
import { Mail, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  signInWithEmail,
  signUpWithEmail,
  type AuthFormState,
} from "@/lib/auth-actions";

const INITIAL: AuthFormState = {};

/** 이메일 로그인/가입 폼 (탭 전환) */
export function EmailAuthForm() {
  const [mode, setMode] = React.useState<"login" | "signup">("login");
  const action = mode === "login" ? signInWithEmail : signUpWithEmail;
  const [state, formAction, pending] = useActionState(action, INITIAL);

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1 text-sm font-medium">
        <button
          type="button"
          onClick={() => setMode("login")}
          className={`rounded-md py-1.5 transition-colors ${
            mode === "login" ? "bg-background shadow-sm" : "text-muted-foreground"
          }`}
        >
          로그인
        </button>
        <button
          type="button"
          onClick={() => setMode("signup")}
          className={`rounded-md py-1.5 transition-colors ${
            mode === "signup" ? "bg-background shadow-sm" : "text-muted-foreground"
          }`}
        >
          이메일 가입
        </button>
      </div>

      <form action={formAction} className="flex flex-col gap-2.5">
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="이메일"
            className="pl-9"
          />
        </div>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            required
            minLength={6}
            placeholder={mode === "login" ? "비밀번호" : "비밀번호 (6자 이상)"}
            className="pl-9"
          />
        </div>

        {state.error && (
          <p className="text-xs text-destructive">{state.error}</p>
        )}
        {state.message && (
          <p className="text-xs text-primary">{state.message}</p>
        )}

        <Button type="submit" disabled={pending} className="mt-1 h-11">
          {pending
            ? "처리 중…"
            : mode === "login"
              ? "로그인"
              : "이메일로 가입"}
        </Button>
      </form>
    </div>
  );
}

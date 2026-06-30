"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export interface AuthFormState {
  error?: string;
  message?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** 이메일 + 비밀번호 로그인 */
export async function signInWithEmail(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!EMAIL_RE.test(email)) return { error: "올바른 이메일을 입력하세요." };
  if (!password) return { error: "비밀번호를 입력하세요." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "이메일 또는 비밀번호가 올바르지 않습니다." };

  revalidatePath("/", "layout");
  redirect("/");
}

/** 이메일 + 비밀번호 가입 */
export async function signUpWithEmail(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!EMAIL_RE.test(email)) return { error: "올바른 이메일을 입력하세요." };
  if (password.length < 6) return { error: "비밀번호는 6자 이상이어야 합니다." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password });

  if (error) {
    if (error.message.toLowerCase().includes("already"))
      return { error: "이미 가입된 이메일입니다. 로그인해 주세요." };
    return { error: "가입에 실패했습니다. 잠시 후 다시 시도하세요." };
  }

  // 이메일 확인이 켜져 있으면 세션이 없다 → 확인 안내
  if (!data.session) {
    return { message: "가입 확인 메일을 보냈습니다. 메일의 링크를 눌러 인증을 완료하세요." };
  }

  revalidatePath("/", "layout");
  redirect("/onboarding");
}

/** 로그아웃 */
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

/** 닉네임/지역 온보딩 저장 */
export async function completeOnboarding(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const nickname = String(formData.get("nickname") ?? "").trim();
  const region = String(formData.get("region") ?? "").trim();

  if (nickname.length < 2) return { error: "닉네임은 2자 이상이어야 합니다." };
  if (!region) return { error: "활동 지역을 입력하세요." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase
    .from("profiles")
    .update({ nickname, region })
    .eq("id", user.id);

  if (error) return { error: "저장에 실패했습니다. 다시 시도하세요." };

  revalidatePath("/", "layout");
  redirect("/mypage");
}

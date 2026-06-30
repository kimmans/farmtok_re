"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser, isOnboarded } from "@/lib/auth";

export interface CertFormState {
  error?: string;
  message?: string;
}

/** 청년농 인증 신청 (증빙 경로 + pending) */
export async function submitCertification(
  _prev: CertFormState,
  formData: FormData,
): Promise<CertFormState> {
  const { user, profile } = await getSessionUser();
  if (!user) redirect("/login");
  if (!isOnboarded(profile)) redirect("/onboarding");

  const proofs = formData.getAll("proofs").map(String).filter(Boolean).slice(0, 8);
  if (proofs.length === 0) return { error: "증빙 서류를 1개 이상 첨부하세요." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("certifications")
    .insert({ user_id: user.id, proof_paths: proofs });

  if (error) {
    if (error.code === "23505")
      return { error: "이미 심사 중인 신청이 있습니다." };
    return { error: "신청에 실패했습니다. 다시 시도하세요." };
  }

  revalidatePath("/mypage");
  return { message: "인증 신청이 접수됐습니다. 관리자 검토 후 알려드립니다." };
}

/** 본인 대기중 신청 취소 */
export async function cancelCertification(formData: FormData) {
  const { user } = await getSessionUser();
  if (!user) redirect("/login");

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const supabase = await createClient();
  await supabase.from("certifications").delete().eq("id", id).eq("status", "pending");
  revalidatePath("/mypage");
}

/** 운영자: 인증 승인/거절 (RPC가 권한 검증 + 프로필 갱신) */
export async function reviewCertification(formData: FormData) {
  const { user, profile } = await getSessionUser();
  if (!user || profile?.role !== "admin") redirect("/");

  const id = String(formData.get("id") ?? "");
  const approve = formData.get("approve") === "true";
  const note = String(formData.get("note") ?? "").trim() || null;
  if (!id) return;

  const supabase = await createClient();
  await supabase.rpc("review_certification", {
    p_id: id,
    p_approve: approve,
    p_note: note,
  });

  revalidatePath("/admin/certifications");
  revalidatePath("/mypage");
  revalidatePath("/", "layout");
}

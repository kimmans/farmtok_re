import { createClient } from "@/lib/supabase/server";

export type CertStatus = "pending" | "approved" | "rejected";

export interface MyCertification {
  id: string;
  status: CertStatus;
  note: string | null;
  proofPaths: string[];
  createdAt: string;
}

export interface PendingCertification {
  id: string;
  userId: string;
  nickname: string;
  region: string | null;
  proofPaths: string[];
  createdAt: string;
}

/** 내 최근 인증 신청 1건 */
export async function getMyCertification(userId: string): Promise<MyCertification | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("certifications")
    .select("id, status, note, proof_paths, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!data) return null;
  return {
    id: data.id,
    status: data.status,
    note: data.note,
    proofPaths: data.proof_paths ?? [],
    createdAt: data.created_at,
  };
}

/** 운영자용: 대기중 인증 신청 목록 */
export async function getPendingCertifications(): Promise<PendingCertification[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("certifications")
    .select("id, user_id, proof_paths, created_at, applicant:profiles!certifications_user_id_fkey(nickname, region)")
    .eq("status", "pending")
    .order("created_at", { ascending: true });
  if (!data) return [];
  /* eslint-disable @typescript-eslint/no-explicit-any */
  return data.map((r: any) => ({
    id: r.id,
    userId: r.user_id,
    nickname: r.applicant?.nickname ?? "(알 수 없음)",
    region: r.applicant?.region ?? null,
    proofPaths: r.proof_paths ?? [],
    createdAt: r.created_at,
  }));
}

/** 비공개 증빙 경로 → 서명 URL (1시간) */
export async function signProofUrls(paths: string[]): Promise<string[]> {
  if (paths.length === 0) return [];
  const supabase = await createClient();
  const { data } = await supabase.storage
    .from("certifications")
    .createSignedUrls(paths, 3600);
  return (data ?? []).map((d) => d.signedUrl).filter(Boolean) as string[];
}

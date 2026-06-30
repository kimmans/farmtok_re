"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth";

export interface BannerFormState {
  error?: string;
  message?: string;
}

async function assertAdmin() {
  const { user, profile } = await getSessionUser();
  if (!user || profile?.role !== "admin") {
    throw new Error("forbidden");
  }
}

function str(formData: FormData, key: string): string | null {
  const v = String(formData.get(key) ?? "").trim();
  return v === "" ? null : v;
}

/** 배너 생성/수정 (id 있으면 수정) */
export async function saveBanner(
  _prev: BannerFormState,
  formData: FormData,
): Promise<BannerFormState> {
  await assertAdmin();

  const id = str(formData, "id");
  const title = str(formData, "title");
  if (!title) return { error: "제목은 필수입니다." };

  const payload = {
    title,
    description: str(formData, "description"),
    href: str(formData, "href"),
    badge: str(formData, "badge"),
    starts_at: str(formData, "starts_at"),
    ends_at: str(formData, "ends_at"),
    sort_order: Number(formData.get("sort_order") ?? 0) || 0,
    is_active: formData.get("is_active") === "on",
  };

  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("support_banners").update(payload).eq("id", id)
    : await supabase.from("support_banners").insert(payload);

  if (error) return { error: "저장에 실패했습니다." };

  revalidatePath("/admin");
  revalidatePath("/", "layout");
  return { message: id ? "수정됐습니다." : "배너를 추가했습니다." };
}

/** 노출 on/off 토글 */
export async function toggleBanner(formData: FormData) {
  await assertAdmin();
  const id = String(formData.get("id") ?? "");
  const next = formData.get("next") === "true";
  if (!id) return;

  const supabase = await createClient();
  await supabase.from("support_banners").update({ is_active: next }).eq("id", id);

  revalidatePath("/admin");
  revalidatePath("/", "layout");
}

/** 배너 삭제 */
export async function deleteBanner(formData: FormData) {
  await assertAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const supabase = await createClient();
  await supabase.from("support_banners").delete().eq("id", id);

  revalidatePath("/admin");
  revalidatePath("/", "layout");
}

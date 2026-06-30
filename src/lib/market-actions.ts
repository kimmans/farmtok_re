"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser, isOnboarded } from "@/lib/auth";
import { MARKET_CATEGORIES } from "@/lib/constants";

export interface MarketFormState {
  error?: string;
}

const STATUSES = ["selling", "reserved", "done"];

/** 거래글 작성 / 수정 */
export async function saveMarketItem(
  _prev: MarketFormState,
  formData: FormData,
): Promise<MarketFormState> {
  const { user, profile } = await getSessionUser();
  if (!user) redirect("/login");
  if (!isOnboarded(profile)) redirect("/onboarding");

  const id = String(formData.get("id") ?? "").trim();
  const tradeType = String(formData.get("trade_type") ?? "sell").trim();
  const category = String(formData.get("category") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const region = String(formData.get("region") ?? "").trim();
  const condition = String(formData.get("condition") ?? "").trim();
  const priceRaw = Number(formData.get("price") ?? 0);
  const price = Number.isFinite(priceRaw) && priceRaw > 0 ? Math.floor(priceRaw) : 0;

  if (tradeType !== "sell" && tradeType !== "buy") return { error: "거래 유형을 선택하세요." };
  if (!MARKET_CATEGORIES.includes(category)) return { error: "카테고리를 선택하세요." };
  if (title.length < 2) return { error: "제목을 2자 이상 입력하세요." };
  if (body.length < 5) return { error: "내용을 5자 이상 입력하세요." };
  if (!region) return { error: "지역을 입력하세요." };

  const images = formData
    .getAll("images")
    .map(String)
    .filter((s) => s.startsWith("http"))
    .slice(0, 8);

  const supabase = await createClient();
  const payload = {
    trade_type: tradeType,
    category,
    title,
    body,
    region,
    condition,
    price,
    images,
  };

  let itemId = id;
  if (id) {
    const { error } = await supabase.from("market_items").update(payload).eq("id", id);
    if (error) return { error: "수정에 실패했습니다." };
  } else {
    const { data, error } = await supabase
      .from("market_items")
      .insert({ ...payload, author_id: user.id })
      .select("id")
      .single();
    if (error || !data) return { error: "등록에 실패했습니다." };
    itemId = data.id;
  }

  revalidatePath("/market");
  revalidatePath(`/market/${itemId}`);
  redirect(`/market/${itemId}`);
}

/** 거래 상태 변경 (판매중/예약중/완료) */
export async function setTradeStatus(formData: FormData) {
  const { user } = await getSessionUser();
  if (!user) redirect("/login");

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !STATUSES.includes(status)) return;

  const supabase = await createClient();
  await supabase.from("market_items").update({ trade_status: status }).eq("id", id);

  revalidatePath("/market");
  revalidatePath(`/market/${id}`);
}

/** 거래글 삭제 */
export async function deleteMarketItem(formData: FormData) {
  const { user } = await getSessionUser();
  if (!user) redirect("/login");

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const supabase = await createClient();
  await supabase.from("market_items").delete().eq("id", id);

  revalidatePath("/market");
  redirect("/market");
}

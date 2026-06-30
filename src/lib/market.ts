import { createClient } from "@/lib/supabase/server";
import type { MarketItem, Profile } from "@/lib/types";

type Sort = "popular" | "latest";

const COLS =
  "id, trade_type, category, title, body, price, region, condition, trade_status, images, view_count, like_count, created_at, author:profiles!market_items_author_id_fkey(id, nickname, region, is_certified)";

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapAuthor(a: any): Profile {
  return {
    id: a?.id ?? "",
    nickname: a?.nickname ?? "탈퇴한 사용자",
    region: a?.region ?? "",
    isCertified: a?.is_certified ?? false,
  };
}

function mapItem(r: any): MarketItem {
  return {
    id: r.id,
    tradeType: r.trade_type,
    category: r.category,
    title: r.title,
    body: r.body,
    price: r.price,
    region: r.region,
    condition: r.condition,
    status: r.trade_status,
    images: r.images ?? [],
    author: mapAuthor(r.author),
    viewCount: r.view_count,
    likeCount: r.like_count,
    createdAt: r.created_at,
  };
}

export interface MarketQuery {
  category?: string;
  q?: string;
  tradeType?: "sell" | "buy";
  sort?: Sort;
  page?: number;
  pageSize?: number;
}

export async function getMarketItems({
  category,
  q,
  tradeType,
  sort = "latest",
  page = 1,
  pageSize = 9,
}: MarketQuery): Promise<{ items: MarketItem[]; total: number; totalPages: number; page: number }> {
  const supabase = await createClient();
  let query = supabase.from("market_items").select(COLS, { count: "exact" });

  if (category) query = query.eq("category", category);
  if (tradeType) query = query.eq("trade_type", tradeType);
  if (q) query = query.or(`title.ilike.%${q}%,body.ilike.%${q}%`);

  if (sort === "popular") {
    query = query.order("view_count", { ascending: false }).order("created_at", { ascending: false });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const from = (page - 1) * pageSize;
  query = query.range(from, from + pageSize - 1);

  const { data, count, error } = await query;
  if (error || !data) return { items: [], total: 0, totalPages: 1, page };

  const total = count ?? 0;
  return {
    items: data.map(mapItem),
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    page,
  };
}

export async function getMarketItemById(id: string): Promise<MarketItem | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("market_items").select(COLS).eq("id", id).maybeSingle();
  if (error || !data) return null;
  return mapItem(data);
}

export async function incrementMarketView(id: string): Promise<void> {
  const supabase = await createClient();
  await supabase.rpc("increment_market_view", { p_id: id });
}

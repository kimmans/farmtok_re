import { createClient } from "@/lib/supabase/server";

export interface SupportBanner {
  id: string;
  title: string;
  description: string | null;
  href: string | null;
  badge: string | null;
  /** YYYY-MM-DD or null */
  startsAt: string | null;
  endsAt: string | null;
  isActive: boolean;
  sortOrder: number;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapRow(r: any): SupportBanner {
  return {
    id: r.id,
    title: r.title,
    description: r.description,
    href: r.href,
    badge: r.badge,
    startsAt: r.starts_at,
    endsAt: r.ends_at,
    isActive: r.is_active,
    sortOrder: r.sort_order,
  };
}

const COLS = "id, title, description, href, badge, starts_at, ends_at, is_active, sort_order";

/** 사이드바용: 현재 노출기간에 해당하는 활성 배너만 */
export async function getActiveBanners(): Promise<SupportBanner[]> {
  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

  const { data, error } = await supabase
    .from("support_banners")
    .select(COLS)
    .eq("is_active", true)
    .or(`starts_at.is.null,starts_at.lte.${today}`)
    .or(`ends_at.is.null,ends_at.gte.${today}`)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data.map(mapRow);
}

/** 관리자용: 전체 배너 (비활성·예정 포함) */
export async function getAllBanners(): Promise<SupportBanner[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("support_banners")
    .select(COLS)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data.map(mapRow);
}

import {
  HandCoins,
  Warehouse,
  Map,
  Tractor,
  Sprout,
  Store,
  Users,
  type LucideIcon,
} from "lucide-react";

export const SITE_NAME = "팜톡";
export const SITE_DESC = "농업인을 위한 커뮤니티 — 지원사업·시설·토지·농기계·소농자재·거래·청년농";

export type BoardSlug =
  | "support"
  | "facility"
  | "land"
  | "machine"
  | "supplies"
  | "market"
  | "youth";

export interface NavItem {
  slug: BoardSlug;
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
  /** 통합 장터(거래) 여부 — 별도 데이터 구조 */
  isMarket?: boolean;
}

/** 주 네비게이션 (게시판 + 거래) */
export const NAV_ITEMS: NavItem[] = [
  { slug: "support", label: "지원사업", href: "/board/support", icon: HandCoins, description: "정부·지자체 지원사업 정보와 후기" },
  { slug: "facility", label: "시설", href: "/board/facility", icon: Warehouse, description: "하우스·축사·창고 등 시설 정보·Q&A" },
  { slug: "land", label: "토지", href: "/board/land", icon: Map, description: "농지 임대·매매 정보·Q&A" },
  { slug: "machine", label: "농기계", href: "/board/machine", icon: Tractor, description: "트랙터·관리기 등 농기계 정보·Q&A" },
  { slug: "supplies", label: "소농자재", href: "/board/supplies", icon: Sprout, description: "종자·비료·농약·소농기구 정보·Q&A" },
  { slug: "market", label: "거래", href: "/market", icon: Store, description: "농업 품목 통합 중고 장터", isMarket: true },
  { slug: "youth", label: "청년농", href: "/board/youth", icon: Users, description: "청년농 정보·커뮤니티 (인증 회원 활동 공간)" },
];

/** 게시판(거래 제외) */
export const BOARD_ITEMS = NAV_ITEMS.filter((i) => !i.isMarket);

/** 모바일 하단 탭바에 노출할 핵심 항목 */
export const MOBILE_TAB_SLUGS: BoardSlug[] = ["support", "machine", "market", "youth"];

/** slug → 네비 항목 조회 */
export function getNavItem(slug: string): NavItem | undefined {
  return NAV_ITEMS.find((i) => i.slug === slug);
}

/** 게시판별 카테고리 (거래 제외) */
export const CATEGORIES: Record<Exclude<BoardSlug, "market">, string[]> = {
  support: ["청년농", "시설지원", "교육", "융자", "기타"],
  facility: ["하우스", "축사", "창고", "스마트팜", "기타"],
  land: ["임대", "매매", "개간", "기타"],
  machine: ["트랙터", "관리기", "드론", "부품", "기타"],
  supplies: ["종자", "비료", "농약", "농기구", "기타"],
  youth: ["정착지원", "영농정착", "교육", "네트워킹", "기타"],
};

/** 거래(장터) 카테고리 */
export const MARKET_CATEGORIES = ["농기계", "시설자재", "농기구", "종자/묘목", "기타"];

/** 거래 상태 라벨 */
export const TRADE_STATUS_LABEL: Record<string, string> = {
  selling: "판매중",
  reserved: "예약중",
  done: "거래완료",
};

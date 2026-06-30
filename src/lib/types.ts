import type { BoardSlug } from "@/lib/constants";

export interface Profile {
  id: string;
  nickname: string;
  region: string;
  /** 청년농 선정자 인증 여부 */
  isCertified: boolean;
}

export type PostType = "post" | "question";

/** 관리자 상단 고정 유형 */
export type PinType = "notice" | "featured" | "verified" | null;

export interface Post {
  id: string;
  board: Exclude<BoardSlug, "market">;
  postType: PostType;
  pinType: PinType;
  category: string;
  title: string;
  body: string;
  images: string[];
  author: Profile;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  /** ISO 8601 */
  createdAt: string;
}

export interface Comment {
  id: string;
  postId: string;
  author: Profile;
  body: string;
  /** 질문글에서 채택된 답변 */
  isAccepted: boolean;
  /** 대댓글이면 부모 댓글 id */
  parentId: string | null;
  createdAt: string;
}

export type TradeType = "sell" | "buy";
export type TradeStatus = "selling" | "reserved" | "done";

export interface MarketItem {
  id: string;
  tradeType: TradeType;
  category: string;
  title: string;
  body: string;
  price: number;
  region: string;
  condition: string;
  status: TradeStatus;
  images: string[];
  author: Profile;
  viewCount: number;
  likeCount: number;
  createdAt: string;
}

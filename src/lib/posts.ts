import { createClient } from "@/lib/supabase/server";
import type { Post, Comment, Profile } from "@/lib/types";
import type { BoardSlug } from "@/lib/constants";

type BoardParam = Exclude<BoardSlug, "market">;

const POST_COLS =
  "id, board, post_type, pin_type, category, title, body, images, view_count, like_count, comment_count, status, created_at, author:profiles!posts_author_id_fkey(id, nickname, region, is_certified)";

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapAuthor(a: any): Profile {
  return {
    id: a?.id ?? "",
    nickname: a?.nickname ?? "탈퇴한 사용자",
    region: a?.region ?? "",
    isCertified: a?.is_certified ?? false,
  };
}

function mapPost(r: any): Post {
  return {
    id: r.id,
    board: r.board,
    postType: r.post_type,
    pinType: r.pin_type ?? null,
    category: r.category,
    title: r.title,
    body: r.body,
    images: r.images ?? [],
    author: mapAuthor(r.author),
    viewCount: r.view_count,
    likeCount: r.like_count,
    commentCount: r.comment_count,
    createdAt: r.created_at,
  };
}

function mapComment(r: any): Comment {
  return {
    id: r.id,
    postId: r.post_id,
    author: mapAuthor(r.author),
    body: r.body,
    isAccepted: r.is_accepted,
    parentId: r.parent_id ?? null,
    createdAt: r.created_at,
  };
}

export interface PostQuery {
  board?: BoardParam;
  category?: string;
  q?: string;
  page?: number;
  pageSize?: number;
}

export async function getPosts({
  board,
  category,
  q,
  page = 1,
  pageSize = 8,
}: PostQuery): Promise<{ items: Post[]; total: number; totalPages: number; page: number }> {
  const supabase = await createClient();
  let query = supabase
    .from("posts")
    .select(POST_COLS, { count: "exact" })
    .eq("status", "published");

  if (board) query = query.eq("board", board);
  if (category) query = query.eq("category", category);
  if (q) query = query.or(`title.ilike.%${q}%,body.ilike.%${q}%`);

  // 고정(공지>인기>인증) 우선, 그다음 최신
  query = query
    .order("pin_rank", { ascending: false })
    .order("created_at", { ascending: false });

  const from = (page - 1) * pageSize;
  query = query.range(from, from + pageSize - 1);

  const { data, count, error } = await query;
  if (error || !data) return { items: [], total: 0, totalPages: 1, page };

  const total = count ?? 0;
  return {
    items: data.map(mapPost),
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    page,
  };
}

export async function getPostById(id: string): Promise<Post | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("posts")
    .select(POST_COLS)
    .eq("id", id)
    .neq("status", "deleted")
    .maybeSingle();
  if (error || !data) return null;
  return mapPost(data);
}

export async function getComments(postId: string): Promise<Comment[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("comments")
    .select("id, post_id, parent_id, body, is_accepted, created_at, author:profiles!comments_author_id_fkey(id, nickname, region, is_certified)")
    .eq("post_id", postId)
    .order("is_accepted", { ascending: false })
    .order("created_at", { ascending: true });
  if (error || !data) return [];
  return data.map(mapComment);
}

/** 상세 진입 시 조회수 +1 (RLS 우회 RPC). 실패는 무시. */
export async function incrementView(postId: string): Promise<void> {
  const supabase = await createClient();
  await supabase.rpc("increment_post_view", { p_id: postId });
}

/** 현재 사용자의 해당 글 좋아요/스크랩 여부 */
export async function getMyInteraction(
  postId: string,
  userId: string | null,
): Promise<{ liked: boolean; scrapped: boolean }> {
  if (!userId) return { liked: false, scrapped: false };
  const supabase = await createClient();
  const [{ data: like }, { data: scrap }] = await Promise.all([
    supabase.from("likes").select("post_id").eq("user_id", userId).eq("post_id", postId).maybeSingle(),
    supabase.from("scraps").select("post_id").eq("user_id", userId).eq("post_id", postId).maybeSingle(),
  ]);
  return { liked: !!like, scrapped: !!scrap };
}

/** 마이페이지 활동 통계 */
export async function getUserStats(
  userId: string,
): Promise<{ posts: number; comments: number; scraps: number }> {
  const supabase = await createClient();
  const [posts, comments, scraps] = await Promise.all([
    supabase.from("posts").select("id", { count: "exact", head: true }).eq("author_id", userId).eq("status", "published"),
    supabase.from("comments").select("id", { count: "exact", head: true }).eq("author_id", userId),
    supabase.from("scraps").select("post_id", { count: "exact", head: true }).eq("user_id", userId),
  ]);
  return {
    posts: posts.count ?? 0,
    comments: comments.count ?? 0,
    scraps: scraps.count ?? 0,
  };
}

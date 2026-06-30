"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser, isOnboarded } from "@/lib/auth";
import { CATEGORIES, type BoardSlug } from "@/lib/constants";

export interface PostFormState {
  error?: string;
}

type BoardParam = Exclude<BoardSlug, "market">;
const BOARDS = Object.keys(CATEGORIES) as BoardParam[];

function isValidBoard(b: string): b is BoardParam {
  return (BOARDS as string[]).includes(b);
}

/** 글 작성 / 수정 (id 있으면 수정) */
export async function savePost(
  _prev: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  const { user, profile } = await getSessionUser();
  if (!user) redirect("/login");
  if (!isOnboarded(profile)) redirect("/onboarding");

  const id = String(formData.get("id") ?? "").trim();
  const board = String(formData.get("board") ?? "").trim();
  const postType = String(formData.get("post_type") ?? "post").trim();
  const category = String(formData.get("category") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();

  if (!isValidBoard(board)) return { error: "게시판을 선택하세요." };
  if (!CATEGORIES[board].includes(category)) return { error: "카테고리를 선택하세요." };
  if (postType !== "post" && postType !== "question")
    return { error: "글 유형이 올바르지 않습니다." };
  if (title.length < 2) return { error: "제목을 2자 이상 입력하세요." };
  if (body.length < 5) return { error: "내용을 5자 이상 입력하세요." };

  const images = formData
    .getAll("images")
    .map(String)
    .map((s) => s.trim())
    .filter((s) => s.startsWith("http"))
    .slice(0, 8);

  const supabase = await createClient();
  const payload = { board, post_type: postType, category, title, body, images };

  let postId = id;
  if (id) {
    const { error } = await supabase.from("posts").update(payload).eq("id", id);
    if (error) return { error: "수정에 실패했습니다." };
  } else {
    const { data, error } = await supabase
      .from("posts")
      .insert({ ...payload, author_id: user.id })
      .select("id")
      .single();
    if (error || !data) return { error: "작성에 실패했습니다." };
    postId = data.id;
  }

  revalidatePath("/");
  revalidatePath(`/board/${board}`);
  revalidatePath(`/board/${board}/${postId}`);
  redirect(`/board/${board}/${postId}`);
}

/** 상단 고정 지정/해제 (운영자만) — 공지/인기/인증 */
export async function setPostPin(formData: FormData) {
  const { user, profile } = await getSessionUser();
  if (!user || profile?.role !== "admin") redirect("/");

  const id = String(formData.get("id") ?? "");
  const board = String(formData.get("board") ?? "");
  const raw = String(formData.get("pin") ?? "");
  const pinType = ["notice", "featured", "verified"].includes(raw) ? raw : null;
  if (!id) return;

  const supabase = await createClient();
  await supabase.from("posts").update({ pin_type: pinType }).eq("id", id);

  revalidatePath("/");
  if (board) {
    revalidatePath(`/board/${board}`);
    revalidatePath(`/board/${board}/${id}`);
  }
}

/** 글 삭제 (작성자/운영자만 — RLS 보강) */
export async function deletePost(formData: FormData) {
  const { user } = await getSessionUser();
  if (!user) redirect("/login");

  const id = String(formData.get("id") ?? "");
  const board = String(formData.get("board") ?? "");
  if (!id) return;

  const supabase = await createClient();
  await supabase.from("posts").delete().eq("id", id);

  revalidatePath("/");
  if (board) revalidatePath(`/board/${board}`);
  redirect(board ? `/board/${board}` : "/");
}

/** 댓글 작성 */
export async function createComment(
  _prev: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  const { user, profile } = await getSessionUser();
  if (!user) redirect("/login");
  if (!isOnboarded(profile)) redirect("/onboarding");

  const postId = String(formData.get("post_id") ?? "").trim();
  const board = String(formData.get("board") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const parentId = String(formData.get("parent_id") ?? "").trim() || null;

  if (!postId) return { error: "잘못된 요청입니다." };
  if (body.length < 2) return { error: "내용을 2자 이상 입력하세요." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("comments")
    .insert({ post_id: postId, author_id: user.id, body, parent_id: parentId });
  if (error) return { error: "댓글 작성에 실패했습니다." };

  if (board) {
    revalidatePath(`/board/${board}/${postId}`);
    revalidatePath(`/board/${board}`);
  }
  revalidatePath("/");
  return {};
}

function revalidatePost(board: string, postId: string) {
  if (board) {
    revalidatePath(`/board/${board}/${postId}`);
    revalidatePath(`/board/${board}`);
  }
  revalidatePath("/");
}

/** 좋아요 토글 */
export async function toggleLike(formData: FormData) {
  const { user } = await getSessionUser();
  if (!user) redirect("/login");

  const postId = String(formData.get("post_id") ?? "").trim();
  const board = String(formData.get("board") ?? "").trim();
  if (!postId) return;

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("likes")
    .select("post_id")
    .eq("user_id", user.id)
    .eq("post_id", postId)
    .maybeSingle();

  if (existing) {
    await supabase.from("likes").delete().eq("user_id", user.id).eq("post_id", postId);
  } else {
    await supabase.from("likes").insert({ user_id: user.id, post_id: postId });
  }
  revalidatePost(board, postId);
}

/** 스크랩 토글 */
export async function toggleScrap(formData: FormData) {
  const { user } = await getSessionUser();
  if (!user) redirect("/login");

  const postId = String(formData.get("post_id") ?? "").trim();
  const board = String(formData.get("board") ?? "").trim();
  if (!postId) return;

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("scraps")
    .select("post_id")
    .eq("user_id", user.id)
    .eq("post_id", postId)
    .maybeSingle();

  if (existing) {
    await supabase.from("scraps").delete().eq("user_id", user.id).eq("post_id", postId);
  } else {
    await supabase.from("scraps").insert({ user_id: user.id, post_id: postId });
  }
  revalidatePost(board, postId);
}

/** 답변 채택/해제 (글 작성자·운영자만 — RPC가 권한 검증) */
export async function acceptComment(formData: FormData) {
  const { user } = await getSessionUser();
  if (!user) redirect("/login");

  const commentId = String(formData.get("comment_id") ?? "").trim();
  const postId = String(formData.get("post_id") ?? "").trim();
  const board = String(formData.get("board") ?? "").trim();
  if (!commentId) return;

  const supabase = await createClient();
  await supabase.rpc("set_accepted_comment", { p_comment_id: commentId });
  revalidatePost(board, postId);
}

/** 답글 작성 (form action 직접 바인딩용 — void 반환) */
export async function replyComment(formData: FormData) {
  await createComment({}, formData);
}

/** 댓글 삭제 */
export async function deleteComment(formData: FormData) {
  const { user } = await getSessionUser();
  if (!user) redirect("/login");

  const id = String(formData.get("id") ?? "");
  const postId = String(formData.get("post_id") ?? "");
  const board = String(formData.get("board") ?? "");
  if (!id) return;

  const supabase = await createClient();
  await supabase.from("comments").delete().eq("id", id);

  if (board && postId) revalidatePath(`/board/${board}/${postId}`);
  revalidatePath("/");
}

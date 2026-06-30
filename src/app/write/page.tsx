import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PostForm, type PostFormInitial } from "@/components/board/post-form";
import { getSessionUser, isOnboarded } from "@/lib/auth";
import { getPostById } from "@/lib/posts";
import type { BoardSlug } from "@/lib/constants";

export const metadata: Metadata = { title: "글쓰기" };

export default async function WritePage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { user, profile } = await getSessionUser();
  if (!user) redirect("/login");
  if (!isOnboarded(profile)) redirect("/onboarding");

  const { id } = await searchParams;

  let initial: PostFormInitial | undefined;
  if (id) {
    const post = await getPostById(id);
    // 본인 글 또는 운영자만 수정
    if (!post || (post.author.id !== user.id && profile?.role !== "admin")) {
      redirect("/");
    }
    initial = {
      id: post.id,
      board: post.board as Exclude<BoardSlug, "market">,
      postType: post.postType,
      category: post.category,
      title: post.title,
      body: post.body,
      images: post.images,
    };
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 py-2">
      <h1 className="text-xl font-bold">{initial ? "글 수정" : "글쓰기"}</h1>
      <PostForm initial={initial} userId={user.id} />
    </div>
  );
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MarketForm, type MarketFormInitial } from "@/components/market/market-form";
import { getSessionUser, isOnboarded } from "@/lib/auth";
import { getMarketItemById } from "@/lib/market";

export const metadata: Metadata = { title: "거래글 등록" };

export default async function MarketWritePage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { user, profile } = await getSessionUser();
  if (!user) redirect("/login");
  if (!isOnboarded(profile)) redirect("/onboarding");

  const { id } = await searchParams;

  let initial: MarketFormInitial | undefined;
  if (id) {
    const item = await getMarketItemById(id);
    if (!item || (item.author.id !== user.id && profile?.role !== "admin")) {
      redirect("/market");
    }
    initial = {
      id: item.id,
      tradeType: item.tradeType,
      category: item.category,
      title: item.title,
      body: item.body,
      price: item.price,
      region: item.region,
      condition: item.condition,
      images: item.images,
    };
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 py-2">
      <h1 className="text-xl font-bold">{initial ? "거래글 수정" : "거래글 등록"}</h1>
      <MarketForm initial={initial} userId={user.id} />
    </div>
  );
}

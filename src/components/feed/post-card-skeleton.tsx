import { Card } from "@/components/ui/card";

/** 피드 로딩 스켈레톤 (M1에서 실제 데이터로 대체) */
export function PostCardSkeleton() {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-2">
        <div className="size-6 animate-pulse rounded-full bg-muted" />
        <div className="h-3 w-24 animate-pulse rounded bg-muted" />
      </div>
      <div className="mt-3 h-4 w-3/4 animate-pulse rounded bg-muted" />
      <div className="mt-2 h-3 w-full animate-pulse rounded bg-muted" />
      <div className="mt-1.5 h-3 w-5/6 animate-pulse rounded bg-muted" />
      <div className="mt-4 flex gap-3">
        <div className="h-3 w-10 animate-pulse rounded bg-muted" />
        <div className="h-3 w-10 animate-pulse rounded bg-muted" />
      </div>
    </Card>
  );
}

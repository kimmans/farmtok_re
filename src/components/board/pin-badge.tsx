import { Megaphone, Flame, BadgeCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { PinType } from "@/lib/types";

/** 상단 고정 유형 배지 (공지/인기/인증) */
export function PinBadge({ pinType, className }: { pinType: PinType; className?: string }) {
  if (pinType === "notice") {
    return (
      <Badge className={cn("border-destructive/30 bg-destructive/10 text-destructive", className)}>
        <Megaphone />
        공지
      </Badge>
    );
  }
  if (pinType === "featured") {
    return (
      <Badge variant="primary" className={className}>
        <Flame />
        인기
      </Badge>
    );
  }
  if (pinType === "verified") {
    return (
      <Badge variant="certified" className={className}>
        <BadgeCheck />
        인증
      </Badge>
    );
  }
  return null;
}

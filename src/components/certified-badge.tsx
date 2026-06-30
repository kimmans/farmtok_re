import { BadgeCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/** 청년농 선정자 인증 배지 */
export function CertifiedBadge({ className, label = "청년농 인증" }: { className?: string; label?: string }) {
  return (
    <Badge variant="certified" className={cn("font-semibold", className)}>
      <BadgeCheck />
      {label}
    </Badge>
  );
}

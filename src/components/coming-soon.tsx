import Link from "next/link";
import { Construction } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ComingSoon({
  title,
  description,
  cta,
}: {
  title: string;
  description: string;
  cta?: { href: string; label: string };
}) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Construction className="size-7" />
      </span>
      <h1 className="text-xl font-bold">{title}</h1>
      <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      <div className="mt-2 flex gap-2">
        {cta && (
          <Link href={cta.href} className={cn(buttonVariants({ size: "sm" }))}>
            {cta.label}
          </Link>
        )}
        <Link href="/" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
          홈으로
        </Link>
      </div>
    </div>
  );
}

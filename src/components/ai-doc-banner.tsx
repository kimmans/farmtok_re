import Link from "next/link";
import { Sparkles, FileText, ArrowRight } from "lucide-react";

/** AI 문서작성(영농계획서·사업계획서) 진입 배너 — 메뉴가 아닌 별도 CTA */
export function AiDocBanner() {
  return (
    <Link
      href="/ai-docs"
      className="group relative block overflow-hidden rounded-xl border border-primary/20 bg-gradient-to-br from-primary/10 via-primary/5 to-brand-orange/10 p-5 transition-colors hover:border-primary/40"
    >
      <div className="flex items-center gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-brand-orange text-primary-foreground shadow-sm">
          <Sparkles className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-primary">
            AI 문서작성 <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[11px] font-bold">무료</span>
          </p>
          <h2 className="mt-0.5 font-bold leading-tight">영농계획서·사업계획서를 AI로 빠르게</h2>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1"><FileText className="size-3" /> 영농계획서</span>
            <span className="inline-flex items-center gap-1"><FileText className="size-3" /> 사업계획서</span>
          </p>
        </div>
        <ArrowRight className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-1" />
      </div>
    </Link>
  );
}

import { SITE_NAME } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 text-sm text-muted-foreground">
        <p className="font-semibold text-foreground">{SITE_NAME}</p>
        <p className="mt-1">농업인을 위한 커뮤니티 — 지원사업·시설·토지·농기계·소농자재·거래·청년농</p>
        <p className="mt-4 text-xs">© {SITE_NAME}. 비로그인도 게시판 열람이 가능합니다.</p>
      </div>
    </footer>
  );
}

import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteSidebar } from "@/components/layout/site-sidebar";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SITE_NAME, SITE_DESC } from "@/lib/constants";
import { getSessionUser } from "@/lib/auth";
import { getActiveBanners } from "@/lib/banners";

const notoSansKr = Noto_Sans_KR({
  variable: "--font-sans-kr",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: { default: `${SITE_NAME} — 농업인 커뮤니티`, template: `%s · ${SITE_NAME}` },
  description: SITE_DESC,
};

// 다크/라이트 초기 테마를 페인트 전에 적용 (FOUC 방지)
const themeScript = `
(function(){try{var t=localStorage.getItem('theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark');}catch(e){}})();
`;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [{ profile }, banners] = await Promise.all([
    getSessionUser(),
    getActiveBanners(),
  ]);

  return (
    <html lang="ko" className={`${notoSansKr.variable} h-full`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <SiteHeader profile={profile} />
        <div className="mx-auto flex w-full max-w-6xl flex-1 gap-6 px-4 py-6">
          <SiteSidebar banners={banners} />
          <main className="min-w-0 flex-1 pb-20 md:pb-0">{children}</main>
        </div>
        <SiteFooter />
        <MobileNav />
      </body>
    </html>
  );
}

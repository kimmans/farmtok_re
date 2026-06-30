import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "AI 문서작성" };

export default function AiDocsPage() {
  return (
    <ComingSoon
      title="AI 문서작성 (무료)"
      description="영농계획서·사업계획서를 AI로 작성하는 기능을 준비 중입니다. (M6) Gemini 기반으로 무료 제공될 예정입니다."
    />
  );
}

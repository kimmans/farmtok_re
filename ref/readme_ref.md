# 🌾 FarmTok - 청년농업인 커뮤니티 플랫폼

청년농업인 영농정착지원사업 관련 질의응답 및 AI 상담 커뮤니티

## ✨ 주요 기능

- 📝 **커뮤니티 게시판**: 청년농업인들의 질문과 경험 공유
- 🤖 **AI 상담**: 정부 시행지침 기반 RAG 시스템으로 실시간 답변
- 👨‍💼 **AI 댓글**: 관리자의 AI 기반 공식 답변 제공
- 🔍 **카테고리 필터**: 지원자격, 지원내용, 의무사항 등으로 분류
- 📊 **관리자 대시보드**: AI 상담 로그 및 통계 확인
- 🖼️ **이미지 업로드**: 자동 압축 및 최적화

## 🛠️ 기술 스택

### Frontend
- **Vue 3** + **Vite**
- **Pinia** (상태 관리)
- **Tailwind CSS** (스타일링)
- **Lucide Vue** (아이콘)

### Backend
- **Supabase** (데이터베이스, 인증, 스토리지)
- **PostgreSQL** (pgvector 확장)
- **Edge Functions** (서버리스 API)

### AI
- **Anthropic Claude 3.5 Sonnet**
- **RAG (Retrieval-Augmented Generation)**
- **Vector Embeddings**

## 📦 설치 및 실행

### 사전 요구사항
- Node.js 18+
- Supabase 계정
- Anthropic API 키

### 환경 변수 설정

`.env` 파일 생성:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Supabase Edge Functions 환경 변수:
```bash
ANTHROPIC_API_KEY=your_anthropic_api_key
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 로컬 개발

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 빌드
npm run build
```

## 🚀 배포

### Vercel 배포

```bash
# Vercel CLI 설치
npm i -g vercel

# 배포
vercel
```

환경 변수 설정:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

### Supabase Edge Functions 배포

```bash
# Supabase CLI 설치
npm i supabase --save-dev

# 로그인
npx supabase login

# 프로젝트 연결
npx supabase link --project-ref your-project-ref

# Edge Functions 배포
npx supabase functions deploy chat
npx supabase functions deploy generate-ai-answer
npx supabase functions deploy keyword-analysis
```

## 📝 라이선스

MIT License

## 👨‍💻 개발자

FarmTok Team
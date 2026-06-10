# Momentfolio 디자인 가이드 🎨

## 브랜드 아이덴티티

### 서비스명
**Momentfolio** (모먼트폴리오)
- **의미**: Moment(순간) + Portfolio(포트폴리오)
- **슬로건**: "순간을 담다" - 당신의 문화 취향을 담은 순간들

### 핵심 가치
- **개인화**: 사용자만의 고유한 취향 분석
- **투명성**: AI가 왜 추천하는지 명확한 설명
- **아름다움**: 감성적이고 모던한 UI/UX

---

## 컬러 시스템

### Primary (메인 컬러)
```
Pink-Purple Gradient
- 50:  #fdf4ff
- 100: #fae8ff
- 200: #f5d0fe
- 300: #f0abfc
- 400: #e879f9
- 500: #d946ef ⭐ Main
- 600: #c026d3
- 700: #a21caf
- 800: #86198f
- 900: #701a75
```
**용도**: 주요 버튼, 강조 요소, 로고

### Secondary (보조 컬러)
```
Blue
- 500: #3b82f6 ⭐
- 600: #2563eb
```
**용도**: 차트, 서브 버튼, 링크

### Accent (액센트)
```
Orange
- 500: #f97316
```
**용도**: 알림, 특별 강조

### Moment Colors (브랜드 컬러)
```
- Pink:   #ff6b9d
- Purple: #c44dff
- Blue:   #4d9fff
- Orange: #ffb84d
```

---

## 타이포그래피

### 폰트 패밀리
```css
font-sans: Pretendard, Inter, system-ui, sans-serif
font-display: Montserrat, Pretendard, sans-serif
```

### 사용 규칙
- **Display Font (Montserrat)**: 
  - 메인 헤딩
  - 브랜드 로고
  - 강조 타이틀
  
- **Sans Font (Pretendard)**:
  - 본문 텍스트
  - 설명문
  - UI 요소

### 크기 가이드
```
- 7xl: 72px (메인 히어로)
- 5xl: 48px (페이지 타이틀)
- 3xl: 30px (섹션 헤딩)
- 2xl: 24px (카드 타이틀)
- xl:  20px (강조 텍스트)
- lg:  18px (본문)
- base: 16px (기본)
- sm:  14px (보조 텍스트)
- xs:  12px (메타 정보)
```

---

## 컴포넌트 스타일

### 버튼
```jsx
// Primary 버튼
<button className="btn btn-primary">
  버튼 텍스트
</button>

// Secondary 버튼
<button className="btn btn-secondary">
  버튼 텍스트
</button>

// Outline 버튼
<button className="btn btn-outline">
  버튼 텍스트
</button>
```

### 카드
```jsx
// 기본 카드
<div className="card">
  콘텐츠
</div>

// 그라디언트 카드
<div className="card-gradient">
  콘텐츠
</div>

// 모먼트 카드 (hover 효과)
<div className="moment-card">
  콘텐츠
</div>
```

### 배지
```jsx
// Primary 배지
<span className="badge badge-primary">텍스트</span>

// Secondary 배지
<span className="badge badge-secondary">텍스트</span>

// Accent 배지
<span className="badge badge-accent">텍스트</span>
```

### 텍스트 그라디언트
```jsx
// 기본 그라디언트
<h1 className="text-gradient">제목</h1>

// 레인보우 그라디언트
<h1 className="text-gradient-rainbow">제목</h1>
```

---

## 애니메이션

### 기본 애니메이션
```
- fade-in: 페이드 인 (0.5s)
- slide-up: 아래에서 위로 슬라이드 (0.5s)
- scale-in: 스케일 인 (0.3s)
- bounce-slow: 느린 바운스 (3s 반복)
- pulse-slow: 느린 펄스 (3s 반복)
```

### 사용 예시
```jsx
<div className="animate-fade-in">
  페이드 인 콘텐츠
</div>

<div className="animate-slide-up">
  슬라이드 업 콘텐츠
</div>
```

### Hover 효과
- `hover:scale-105` - 5% 확대
- `hover:scale-110` - 10% 확대
- `hover:shadow-glow` - 빛나는 그림자
- `hover:text-primary-600` - 색상 변경

---

## 그림자 시스템

```
- shadow-soft: 부드러운 그림자
- shadow-glow: 빛나는 효과
- shadow-glow-lg: 큰 빛나는 효과
```

---

## 페이지별 디자인 컨셉

### 1. 메인 페이지 (HomePage)
**컨셉**: 환영하는, 초대하는 분위기
- 배경: 그라디언트 블러 원형 3개 애니메이션
- 히어로 섹션: 대형 타이틀 + 레인보우 그라디언트
- CTA: 눈에 띄는 Primary 버튼

### 2. 취향 선택 페이지 (SelectionPage)
**컨셉**: 탐색하는, 선택하는 즐거움
- 탭: 이모지 + 텍스트, 선택 시 그라디언트
- 카드: moment-card 클래스, hover 시 확대
- 선택 표시: 체크마크 애니메이션
- 플로팅 버튼: 화면 하단 고정

### 3. 취향 분석 페이지 (ProfilePage)
**컨셉**: 데이터 시각화, 인사이트 제공
- 차트: 브랜드 컬러 사용
- 섹션 헤더: 아이콘 + 그라디언트 배경
- 카드: card-gradient 클래스

### 4. 추천 페이지 (RecommendationPage)
**컨셉**: 큐레이션된, 설명 가능한 추천
- 매칭도: 점수별 색상 차별화
- 추천 카드: 큰 사이즈, 상세 정보
- 추천 이유: 강조된 박스

---

## 반응형 디자인

### 브레이크포인트
```
- sm:  640px
- md:  768px
- lg:  1024px
- xl:  1280px
- 2xl: 1536px
```

### 주요 규칙
- 모바일 우선 (Mobile First)
- 데스크톱에서 그리드 확장
- 터치 친화적 버튼 크기 (최소 44px)

---

## 아이콘 사용

### Lucide React 아이콘
```jsx
import { 
  Sparkles,    // 로고, 마법같은 느낌
  Heart,       // 좋아요, 저장
  Star,        // 추천, 평점
  TrendingUp,  // 분석, 성장
  Film,        // 영화
  BookOpen,    // 도서
  Theater,     // 뮤지컬
  Info,        // 정보, 설명
  ArrowRight   // 다음, 진행
} from 'lucide-react';
```

### 크기 가이드
- 작은 아이콘: w-4 h-4 (16px)
- 중간 아이콘: w-5 h-5 (20px)
- 큰 아이콘: w-6 h-6 (24px)
- 히어로 아이콘: w-20 h-20 (80px)

---

## UX 원칙

### 1. 피드백
- 모든 인터랙션에 즉각적인 시각적 피드백
- hover, active, focus 상태 명확히
- 로딩 상태 표시

### 2. 일관성
- 동일한 기능은 동일한 디자인
- 컬러 시스템 일관성 유지
- 간격과 여백 규칙 준수

### 3. 접근성
- 충분한 색상 대비
- 키보드 네비게이션 지원
- 의미 있는 alt 텍스트

### 4. 성능
- 애니메이션 최적화 (transform, opacity)
- 이미지 lazy loading
- 불필요한 리렌더링 방지

---

## 베스트 프랙티스

### DO ✅
- 브랜드 컬러 시스템 사용
- 일관된 간격 (4px 단위)
- 의미 있는 애니메이션
- 접근 가능한 디자인

### DON'T ❌
- 과도한 애니메이션
- 랜덤한 색상 사용
- 너무 작은 터치 영역
- 의미 없는 장식

---

## 구현 체크리스트

- [x] 브랜드 컬러 시스템 적용
- [x] 커스텀 폰트 로드
- [x] 컴포넌트 클래스 정의
- [x] 애니메이션 구현
- [x] 반응형 레이아웃
- [x] 다크모드 지원 (추후)
- [x] 접근성 개선 (추후)

---

## 참고 자료

- [TailwindCSS 문서](https://tailwindcss.com)
- [Lucide Icons](https://lucide.dev)
- [Pretendard 폰트](https://github.com/orioncactus/pretendard)
- [Montserrat 폰트](https://fonts.google.com/specimen/Montserrat)

---

**Momentfolio** - 당신의 문화 취향을 아름답게 담아냅니다 ✨

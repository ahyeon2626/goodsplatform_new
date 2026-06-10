# 굿이지 (GoodEZ) - 대한민국 굿즈 플랫폼

> 대한민국 굿즈가 한곳에! 전국 각지의 특색있는 굿즈를 판매하는 플랫폼

## 프로젝트 소개

굿이지는 대한민국 전역의 지역 특산 굿즈를 한곳에서 만나볼 수 있는 온라인 쇼핑 플랫폼입니다.

### 주요 기능

- **고정 헤더**: 모든 페이지에서 동일한 헤더 유지
- **검색 기능**: 원하는 굿즈를 빠르게 검색
- **사용자 인증**: 로그인 및 회원가입
- **쇼핑 기능**: 장바구니, 위시리스트
- **카테고리 탐색**: 
  - 홈
  - 베스트 상품
  - 지역별 상품
  - 카테고리별 상품
  - 이벤트

## 기술 스택

- **Frontend**: React 18
- **Build Tool**: Vite
- **Styling**: TailwindCSS
- **Routing**: React Router v6
- **Icons**: Lucide React

## 설치 및 실행

### 1. 의존성 설치

```bash
npm install
```

### 2. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:3000` 으로 접속하세요.

### 3. 프로덕션 빌드

```bash
npm run build
```

## 프로젝트 구조

```
goodsplatform_8/
├── src/
│   ├── components/
│   │   └── Header.jsx          # 고정 헤더 컴포넌트
│   ├── pages/
│   │   ├── Home.jsx            # 홈 페이지
│   │   ├── BestProducts.jsx    # 베스트 상품
│   │   ├── RegionalProducts.jsx # 지역별 상품
│   │   ├── CategoryProducts.jsx # 카테고리별 상품
│   │   ├── Events.jsx          # 이벤트
│   │   ├── Login.jsx           # 로그인
│   │   ├── SignUp.jsx          # 회원가입
│   │   ├── Cart.jsx            # 장바구니
│   │   └── Wishlist.jsx        # 위시리스트
│   ├── App.jsx                 # 메인 앱 컴포넌트
│   ├── main.jsx                # 엔트리 포인트
│   └── index.css               # 글로벌 스타일
├── index.html
├── package.json
├── vite.config.js
└── tailwind.config.js
```

## 페이지 설명

### 홈 (/)
- 플랫폼 소개 및 메인 배너
- 카테고리별 쇼핑 섹션
- 추천 상품 및 신상품 영역

### 베스트 상품 (/best)
- 인기 상품 리스트 (일간/주간/월간)
- 상품 필터링 기능

### 지역별 상품 (/regional)
- 17개 시도별 굿즈 탐색
- 지역 선택 인터페이스

### 카테고리별 상품 (/category)
- 8가지 카테고리별 상품 분류
- 문구/사무, 의류/패션, 식품/음료 등

### 이벤트 (/events)
- 진행중인 이벤트 및 프로모션
- 특가 할인, 쿠폰 이벤트

### 로그인/회원가입 (/login, /signup)
- 이메일 로그인
- 소셜 로그인 (카카오, 네이버, 구글)

### 장바구니 (/cart)
- 선택한 상품 관리
- 결제 정보 확인

### 위시리스트 (/wishlist)
- 관심 상품 저장
- 빠른 재구매 기능

## 상품 추가 방법

현재 상품 영역은 빈 상태로 설정되어 있습니다. 
상품 데이터는 별도로 추가하실 수 있도록 준비되어 있습니다.

## 라이선스

MIT License

# Momentfolio ✨

**문화 콘텐츠 큐레이션 웹서비스**  
*"순간을 담다" - 당신의 문화 취향을 발견하고 큐레이션합니다*

사용자의 선택 이력과 선호 패턴을 분석하여 영화, 도서, 뮤지컬 콘텐츠를 추천하는 AI 기반 추천 시스템입니다.

![Momentfolio](https://img.shields.io/badge/Status-Active-success)
![Python](https://img.shields.io/badge/Python-3.8+-blue)
![React](https://img.shields.io/badge/React-18-61dafb)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.3-38bdf8)

## 📌 프로젝트 특징

### 🎯 핵심 기능
- **취향 수치화**: 장르, 분위기, 키워드 수준에서 사용자 취향 분석
- **설명 가능한 추천**: 단순 추천이 아닌 "왜 이 콘텐츠를 추천하는지" 명확한 설명 제공
- **콘텐츠 기반 필터링 (CBF)**: Cosine Similarity를 활용한 유사도 계산
- **다중 콘텐츠 지원**: 영화, 도서, 뮤지컬 통합 관리

### 🔍 추천 알고리즘
```
추천 점수 = 0.5 × 장르 유사도 + 0.3 × 분위기 유사도 + 0.2 × 인기도
```

## 🏗️ 시스템 아키텍처

```
[사용자 입력]
   ↓
[취향 프로파일 생성]
- 장르 선호 벡터
- 키워드 빈도
- 감성/분위기 지표
   ↓
[콘텐츠 데이터베이스]
- 영화/도서/뮤지컬 메타데이터
   ↓
[추천 로직 (CBF)]
- Cosine Similarity
- 가중치 기반 점수 산출
   ↓
[웹 출력]
- 추천 리스트
- 취향 분석 리포트
- 추천 이유 설명
```

## 🛠️ 기술 스택

### Backend
- **Framework**: Flask 3.0
- **Database**: SQLite + SQLAlchemy
- **ML/Analysis**: NumPy, scikit-learn, pandas
- **API**: RESTful API with Flask-CORS

### Frontend
- **Framework**: React 18 + Vite
- **Styling**: TailwindCSS
- **Charts**: Recharts
- **Icons**: Lucide React
- **Router**: React Router v6

## 📦 설치 및 실행

### 1️⃣ 백엔드 설정

```bash
cd backend

# 가상환경 생성 (선택사항)
python -m venv venv
source venv/bin/activate  # Linux/Mac
# venv\Scripts\activate  # Windows

# 패키지 설치
pip install -r requirements.txt

# 데이터베이스 초기화 및 샘플 데이터 추가
python data/seed_data.py

# 서버 실행
python app.py
```

백엔드 서버: http://localhost:5000

### 2️⃣ 프론트엔드 설정

```bash
cd frontend

# 패키지 설치
npm install

# 개발 서버 실행
npm run dev
```

프론트엔드 서버: http://localhost:3000

## 📁 프로젝트 구조

```
content-curator/
├── backend/
│   ├── models/
│   │   └── content.py          # DB 모델 (Content, User, Rating)
│   ├── routes/                 # API 라우트 (app.py에 통합)
│   ├── utils/
│   │   └── recommendation_engine.py  # 추천 알고리즘
│   ├── data/
│   │   └── seed_data.py        # 샘플 데이터
│   ├── app.py                  # Flask 메인 애플리케이션
│   ├── config.py               # 설정
│   └── requirements.txt        # Python 패키지
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── Header.jsx      # 헤더 컴포넌트
    │   ├── pages/
    │   │   ├── HomePage.jsx    # 메인 페이지
    │   │   ├── SelectionPage.jsx    # 취향 선택
    │   │   ├── ProfilePage.jsx      # 취향 분석
    │   │   └── RecommendationPage.jsx  # 추천 결과
    │   ├── services/
    │   │   └── api.js          # API 통신
    │   ├── styles/
    │   │   └── index.css       # 글로벌 스타일
    │   ├── App.jsx             # 메인 앱
    │   └── main.jsx            # 진입점
    ├── index.html
    └── package.json
```

## 🎨 주요 화면

### 1. 메인 페이지
- 닉네임 입력 및 취향 분석 시작

### 2. 취향 선택 페이지
- 영화/도서/뮤지컬 탭 분리
- 최소 3개 이상 선택
- 카드형 UI로 직관적 선택

### 3. 취향 분석 페이지
- 장르 선호도 파이 차트
- 분위기 선호도 바 차트
- 주요 키워드 워드클라우드
- 선택한 콘텐츠 목록

### 4. 추천 페이지
- 콘텐츠별 매칭도 표시
- 추천 이유 카드형 설명
- 관심 목록 저장 기능

## 📊 데이터베이스 스키마

### Contents (콘텐츠)
- id, title, content_type (movie/book/musical)
- genres, moods, keywords (JSON)
- description, popularity_score
- image_url, release_year

### Users (사용자)
- id, username, created_at

### Ratings (평가)
- id, user_id, content_id, rating (1.0~5.0)

### UserPreferences (취향 프로파일)
- id, user_id
- genre_vector, mood_vector, keyword_vector (JSON)

## 🔌 API 엔드포인트

### 콘텐츠
- `GET /api/contents?type=movie&limit=50` - 콘텐츠 목록
- `GET /api/contents/:id` - 특정 콘텐츠 조회

### 사용자
- `POST /api/users` - 사용자 생성
- `POST /api/users/:id/ratings` - 평가 추가
- `GET /api/users/:id/ratings` - 평가 목록
- `GET /api/users/:id/profile` - 취향 프로파일
- `GET /api/users/:id/recommendations?type=movie&limit=10` - 추천

### 관리
- `POST /api/init-db` - DB 초기화

## 🚀 추후 개선 사항

- [ ] 실제 영화/도서 API 연동 (TMDB, Kakao Books)
- [ ] 협업 필터링 (Collaborative Filtering) 추가
- [ ] 사용자 인증 시스템
- [ ] 평가 수정/삭제 기능
- [ ] 더 많은 샘플 데이터
- [ ] 반응형 디자인 최적화
- [ ] 추천 알고리즘 고도화 (딥러닝)

## 👨‍💻 개발자

프로그래밍 실습 프로젝트

## 📄 라이선스

MIT License

# 프로젝트 요약

## 🎬 문화 콘텐츠 큐레이션 웹서비스

### 프로젝트 개요
사용자의 선택 이력과 선호 패턴을 분석하여 영화, 도서, 뮤지컬 콘텐츠를 기반으로 **설명 가능한 추천**을 제공하는 AI 기반 큐레이션 서비스

### 핵심 특징
1. **취향 수치화**: 장르, 분위기, 키워드 수준에서 사용자 취향을 벡터화
2. **설명 가능한 AI**: "왜 이 콘텐츠를 추천하는지" 명확한 이유 제시
3. **실시간 영화 검색**: 영화진흥위원회 API 연동 (장르별 검색)
4. **Content-Based Filtering**: Cosine Similarity 기반 추천 알고리즘

---

## 📁 프로젝트 구조

```
/
├── config/                      # 설정 파일
│   └── config.php              # DB 및 API 설정
├── database/                    # 데이터베이스
│   └── schema.sql              # DB 스키마 및 샘플 데이터
├── php/                         # PHP 백엔드
│   └── api/                    # API 엔드포인트
│       ├── search_movies.php   # 영화 검색 API
│       ├── get_recommendations.php  # 추천 생성 API
│       └── rate_content.php    # 콘텐츠 평가 API
├── python/                      # Python 추천 엔진
│   ├── cli.py                  # CLI 인터페이스
│   ├── api_client.py           # 영화진흥위원회 API 클라이언트
│   ├── recommender.py          # 추천 알고리즘 (CBF)
│   ├── analyzer.py             # 취향 분석 엔진
│   └── requirements.txt        # Python 의존성
├── pages/                       # 주요 페이지
│   ├── search.php              # 영화 검색 페이지
│   ├── profile.php             # 취향 분석 페이지
│   └── recommend.php           # 추천 결과 페이지
├── assets/                      # 정적 리소스
│   ├── css/
│   │   └── style.css           # 통합 스타일시트
│   └── js/
│       └── main.js             # JavaScript 유틸리티
├── index.php                    # 메인 페이지
├── .htaccess                    # Apache 설정
├── README.md                    # 프로젝트 개요
├── INSTALL.md                   # 설치 가이드
├── USAGE.md                     # 사용 가이드
└── QUICKSTART.md                # 빠른 시작 가이드
```

---

## 🔧 기술 스택

### Frontend
- **PHP** 7.4+
- **HTML5** / **CSS3**
- **JavaScript** (Vanilla)

### Backend
- **Python** 3.7+
- **NumPy** / **Pandas** / **scikit-learn**
- **Requests** (HTTP 클라이언트)

### Database
- **MySQL** 5.7+ / **MariaDB** 10.2+

### External API
- **영화진흥위원회 (KOBIS) API**
  - API Key: `6b12f7b531a3d2495712e66a89436180`
  - 장르별 영화 검색 기능

---

## 🎯 주요 기능

### 1. 영화 검색 (장르 기반)
- **기능**: 영화진흥위원회 API를 통한 실시간 장르별 영화 검색
- **구현**: `php/api/search_movies.php` + `python/api_client.py`
- **지원 장르**: 드라마, 로맨스, 액션, 스릴러, 코미디, SF, 판타지, 공포, 애니메이션

**사용 예시:**
```bash
python3 python/cli.py --action search-genre --genre "드라마" --limit 10
```

### 2. 취향 분석
- **3단계 프로세스**:
  1. 좋아하는 콘텐츠 선택 (3~5개)
  2. 별점 평가 (1~5점)
  3. 선호 분위기 선택 (복수 가능)

- **생성되는 데이터**:
  - 장르 선호도 벡터 (Genre Vector)
  - 분위기 선호도 벡터 (Mood Vector)

### 3. 추천 알고리즘

#### Content-Based Filtering (CBF)
```python
최종 점수 = 0.5 × 장르_유사도 + 0.3 × 분위기_유사도 + 0.2 × 인기도
```

#### Cosine Similarity
- 사용자 취향 벡터 vs 콘텐츠 특성 벡터
- 0~1 범위의 유사도 계산
- 높은 점수일수록 높은 일치율

#### 추천 이유 생성
```
"이 영화는 당신이 좋아한 ○○과 장르가 비슷하고,
감성 키워드 '성장'이 많이 등장합니다."
```

### 4. 시각화
- **장르 비율 그래프**: 사용자의 장르 선호도를 막대 그래프로 표시
- **감성 키워드 워드클라우드**: 분위기 키워드를 크기와 투명도로 시각화

---

## 💾 데이터베이스 스키마

### 주요 테이블

1. **users**: 사용자 정보
2. **contents**: 콘텐츠 (영화/도서/뮤지컬)
3. **genres**: 장르 마스터
4. **moods**: 분위기/감성 키워드
5. **content_genres**: 콘텐츠-장르 매핑 (가중치 포함)
6. **content_moods**: 콘텐츠-분위기 매핑 (가중치 포함)
7. **user_profiles**: 사용자 취향 프로파일 (JSON)
8. **user_ratings**: 사용자 평가 이력
9. **recommendation_logs**: 추천 로그

### 관계도
```
users ─┬─ user_profiles (1:1)
       ├─ user_ratings (1:N)
       └─ recommendation_logs (1:N)

contents ─┬─ content_genres (1:N)
          ├─ content_moods (1:N)
          ├─ user_ratings (1:N)
          └─ recommendation_logs (1:N)
```

---

## 🔄 시스템 플로우

```
[사용자 입력]
   ↓
좋아하는 영화 선택 (3~5개)
별점 평가 (1~5점)
분위기 선택 (밝은/우울한/긴장감 등)
   ↓
[취향 프로파일 생성]
장르 선호 벡터 계산
분위기 빈도 분석
   ↓
[Python 추천 엔진]
CBF 알고리즘 실행
Cosine Similarity 계산
가중치 기반 점수 산출
   ↓
[추천 결과]
TOP-N 추천 리스트
추천 이유 설명
취향 분석 리포트
```

---

## 📊 알고리즘 상세

### 1. 사용자 프로파일 생성
```python
# 각 평가에 대해
for rating in user_ratings:
    weight = rating / 5.0  # 정규화
    
    # 장르 점수 누적
    genre_scores[genre_id] += weight * genre_weight
    
    # 분위기 점수 누적
    mood_scores[mood_id] += weight * mood_weight

# 정규화
genre_vector = normalize(genre_scores)
mood_vector = normalize(mood_scores)
```

### 2. 유사도 계산
```python
# Cosine Similarity
similarity = dot(user_vector, content_vector) / (
    norm(user_vector) * norm(content_vector)
)
```

### 3. 추천 점수 계산
```python
score = (
    0.5 * cosine_sim(user.genres, content.genres) +
    0.3 * cosine_sim(user.moods, content.moods) +
    0.2 * normalize(content.popularity)
)
```

---

## 🚀 API 엔드포인트

### 1. 영화 검색
```
POST /php/api/search_movies.php
Content-Type: application/json

{
  "genre": "드라마",
  "limit": 20
}
```

### 2. 추천 생성
```
POST /php/api/get_recommendations.php
Content-Type: application/json

{
  "user_id": 1,
  "content_type": "movie",
  "top_n": 10
}
```

### 3. 콘텐츠 평가
```
POST /php/api/rate_content.php
Content-Type: application/json

{
  "user_id": 1,
  "content_id": 3,
  "rating": 4.5,
  "is_liked": true
}
```

---

## 📈 성능 최적화

1. **데이터베이스 인덱싱**
   - `content_id`, `user_id`, `type_id`에 인덱스
   - 빠른 조인 및 검색

2. **Python 벡터 연산**
   - NumPy 사용으로 빠른 행렬 계산
   - O(N) 복잡도

3. **API 응답 캐싱** (향후 구현)
   - 영화진흥위원회 API 결과 캐싱
   - Redis/Memcached 사용 고려

---

## 🎨 UI/UX 특징

### 디자인 시스템
- **컬러 스킴**: 퍼플 그라디언트 (Primary: #6366f1, Secondary: #8b5cf6)
- **타이포그래피**: -apple-system, Noto Sans KR
- **레이아웃**: 반응형 그리드 시스템

### 주요 페이지

1. **메인 페이지** (`index.php`)
   - 히어로 섹션
   - 프로세스 설명
   - 퀵 장르 검색

2. **검색 페이지** (`pages/search.php`)
   - 탭 형식 (장르/키워드)
   - 실시간 검색 결과

3. **취향 분석** (`pages/profile.php`)
   - 3단계 진행 바
   - 인터랙티브 선택 UI

4. **추천 결과** (`pages/recommend.php`)
   - 취향 분석 차트
   - 추천 카드 레이아웃
   - 일치율 표시

---

## 🔐 보안 고려사항

1. **SQL Injection 방지**
   - PDO Prepared Statements 사용
   
2. **XSS 방지**
   - HTML 이스케이프 처리
   
3. **명령어 인젝션 방지**
   - `escapeshellarg()` 사용
   
4. **세션 관리**
   - PHP 세션 사용
   - CSRF 토큰 (향후 구현)

---

## 📝 향후 개선 사항

### Phase 2
- [ ] 사용자 계정 시스템 (회원가입/로그인)
- [ ] 도서/뮤지컬 데이터 추가
- [ ] 추천 히스토리 기능
- [ ] 소셜 공유 기능

### Phase 3
- [ ] Collaborative Filtering 추가
- [ ] Hybrid Recommendation System
- [ ] 실시간 추천 업데이트
- [ ] 모바일 앱 개발

### Phase 4
- [ ] 딥러닝 기반 추천 (TensorFlow)
- [ ] 자연어 처리 (리뷰 분석)
- [ ] 이미지 인식 (포스터 분석)
- [ ] 추천 설명 자동 생성 (GPT)

---

## 📞 기술 지원

### 문서
- **README.md**: 프로젝트 개요
- **INSTALL.md**: 상세 설치 가이드
- **USAGE.md**: 사용법 및 API 문서
- **QUICKSTART.md**: 빠른 시작 가이드

### 로그 확인
```bash
# PHP 오류 로그
tail -f /var/log/apache2/error.log

# Python 출력
python3 python/cli.py --action search-genre --genre "드라마"
```

---

## 📜 라이선스

본 프로젝트는 교육 및 연구 목적으로 개발되었습니다.

**API 제공:**
- 영화진흥위원회 (KOBIS) 오픈 API

**사용 기술:**
- PHP (The PHP License)
- Python (PSF License)
- NumPy, Pandas, scikit-learn (BSD License)

---

**프로젝트 완료일**: 2024년 12월  
**개발 환경**: PHP 7.4+ / Python 3.7+ / MySQL 5.7+  
**테스트 환경**: Apache 2.4 / Ubuntu 20.04 LTS

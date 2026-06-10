# 사용 가이드

## 기본 사용법

### 1. 메인 페이지

`index.php`를 열면 서비스 소개 페이지가 표시됩니다.

#### 주요 기능
- 서비스 개요 및 작동 방식 설명
- 인기 장르별 영화 빠른 검색
- 취향 분석 시작 버튼

### 2. 영화 검색 (search.php)

영화진흥위원회 API를 통해 실시간으로 영화를 검색할 수 있습니다.

#### 장르 검색
1. "장르 검색" 탭 선택
2. 원하는 장르 선택 (드라마, 로맨스, 액션 등)
3. "검색하기" 버튼 클릭
4. 검색 결과 확인

#### 키워드 검색
1. "키워드 검색" 탭 선택
2. 영화 제목 입력 (예: "어벤져스")
3. "검색하기" 버튼 클릭
4. 검색 결과 확인

**예시:**
```
장르: 드라마
결과: 드라마 장르의 영화 목록 (최대 20개)
```

### 3. 취향 분석 (profile.php)

사용자의 취향 프로파일을 생성하는 3단계 과정입니다.

#### Step 1: 영화 선택
- 좋아하는 영화를 **3~5개** 선택
- 클릭하여 선택/해제
- 선택한 영화는 파란색 테두리로 표시

#### Step 2: 별점 평가
- 선택한 각 영화에 대해 별점 부여 (1~5점)
- 별을 클릭하여 평가
- 모든 영화에 평가를 완료해야 다음 단계로 진행 가능

#### Step 3: 선호 분위기 선택
- 선호하는 분위기를 복수 선택 가능
- 옵션: 밝은, 우울한, 긴장감, 감동, 잔잔한, 강렬한, 따뜻한, 차가운
- 최소 1개 이상 선택

#### 완료
- "분석 완료" 버튼 클릭
- 자동으로 추천 페이지로 이동

### 4. 추천 결과 (recommend.php)

생성된 취향 프로파일을 기반으로 맞춤 추천을 제공합니다.

#### 취향 분석 요약
- 선호 장르 분포 (차트)
- 취향 요약 정보
- 평균 평점

#### 추천 콘텐츠
- AI가 분석한 맞춤 추천 목록
- 각 추천에 대한 **일치율** 표시
- **추천 이유** 상세 설명
- 좋아요/저장 기능

#### 콘텐츠 타입 필터
- 전체: 모든 콘텐츠
- 영화: 영화만
- 도서: 도서만
- 뮤지컬: 뮤지컬만

## API 사용법

### 영화 검색 API

```bash
# POST 요청
curl -X POST http://localhost/php/api/search_movies.php \
  -H "Content-Type: application/json" \
  -d '{"genre": "드라마", "limit": 10}'
```

**응답:**
```json
{
  "success": true,
  "message": "영화 검색 완료",
  "data": {
    "movies": [
      {
        "movie_code": "20198401",
        "title": "기생충",
        "year": "2019",
        "genres": ["드라마", "스릴러"],
        "directors": [{"peopleNm": "봉준호"}]
      }
    ]
  }
}
```

### 추천 생성 API

```bash
curl -X POST http://localhost/php/api/get_recommendations.php \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "content_type": "movie",
    "top_n": 10
  }'
```

**응답:**
```json
{
  "success": true,
  "message": "추천 생성 완료",
  "data": {
    "recommendations": [
      {
        "content_id": 11,
        "title": "클래식",
        "score": 0.9234,
        "explanation": "선호하시는 드라마 장르와 일치합니다"
      }
    ]
  }
}
```

### 콘텐츠 평가 API

```bash
curl -X POST http://localhost/php/api/rate_content.php \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "content_id": 3,
    "rating": 4.5,
    "is_liked": true
  }'
```

## Python CLI 직접 사용

### 영화 검색

```bash
# 장르별 검색
python3 python/cli.py --action search-genre --genre "드라마" --limit 10

# 키워드 검색
python3 python/cli.py --action search-keyword --keyword "어벤져스" --limit 5
```

### 취향 프로파일 생성

```bash
# ratings.json 파일 준비
cat > /tmp/ratings.json << EOF
{
  "ratings": [
    {
      "content_id": 1,
      "rating": 5.0,
      "genres": {"1": 0.6, "4": 0.4},
      "moods": {"3": 0.7, "8": 0.3}
    }
  ]
}
EOF

# 프로파일 생성
python3 python/cli.py --action create-profile --input /tmp/ratings.json
```

### 추천 생성

```bash
# input.json 파일 준비
cat > /tmp/recommend.json << EOF
{
  "user_profile": {
    "genre_vector": {"1": 0.45, "4": 0.25},
    "mood_vector": {"3": 0.35, "4": 0.30}
  },
  "contents": [
    {
      "content_id": 3,
      "title": "타이타닉",
      "genres": {"2": 0.7, "1": 0.3},
      "moods": {"4": 0.6, "10": 0.4},
      "popularity_score": 8.8
    }
  ],
  "top_n": 5
}
EOF

# 추천 실행
python3 python/cli.py --action recommend --input /tmp/recommend.json
```

## 데이터 구조

### 장르 ID 매핑
- 1: 드라마
- 2: 로맨스
- 3: 액션
- 4: 스릴러
- 5: 코미디
- 6: SF
- 7: 판타지
- 8: 공포
- 9: 다큐멘터리
- 10: 애니메이션

### 분위기 ID 매핑
- 1: 밝은
- 2: 우울한
- 3: 긴장감
- 4: 감동
- 5: 잔잔한
- 6: 강렬한
- 7: 따뜻한
- 8: 차가운
- 9: 유쾌한
- 10: 슬픈

### 콘텐츠 타입
- MOVIE: 영화
- BOOK: 도서
- MUSICAL: 뮤지컬

## 추천 알고리즘 이해하기

### 점수 계산 방식

```
최종 점수 = (0.5 × 장르 유사도) + (0.3 × 분위기 유사도) + (0.2 × 인기도)
```

- **장르 유사도**: Cosine Similarity 사용
- **분위기 유사도**: Cosine Similarity 사용
- **인기도**: 0~10 점수를 0~1로 정규화

### 유사도가 높은 경우
- 장르 벡터가 80% 이상 일치
- 분위기 키워드가 유사
- 높은 평점 (8.0 이상)

## 문제 해결

### 취향 프로파일이 없다고 표시되는 경우
1. `profile.php`에서 취향 분석 완료
2. 최소 3개의 영화에 별점 부여
3. 브라우저 로컬 스토리지 확인

### 추천 결과가 나오지 않는 경우
1. 데이터베이스에 콘텐츠가 있는지 확인
2. Python 스크립트 권한 확인
3. PHP 오류 로그 확인

### API 응답이 느린 경우
- 영화진흥위원회 API는 외부 서비스이므로 응답 시간이 다를 수 있음
- 캐싱 구현 고려

## 팁과 Best Practices

1. **다양한 장르 선택**: 추천 정확도를 높이려면 다양한 장르의 영화를 평가하세요
2. **정확한 평가**: 별점을 신중하게 부여하면 더 정확한 추천을 받을 수 있습니다
3. **주기적 업데이트**: 새로운 영화를 평가하면 취향 프로파일이 업데이트됩니다
4. **분위기 선택**: 선호 분위기를 정확하게 선택하면 감성 기반 추천이 개선됩니다

## 향후 기능

- 사용자 계정 시스템
- 도서/뮤지컬 데이터 추가
- 협업 필터링 (Collaborative Filtering)
- 추천 히스토리
- 소셜 공유 기능

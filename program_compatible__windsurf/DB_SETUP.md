# 데이터베이스 설정 가이드

## 데이터베이스 테이블 생성

웹 UI는 현재 작동 중이지만, 모든 기능을 사용하려면 데이터베이스 테이블을 생성해야 합니다.

### 방법 1: phpMyAdmin 사용 (권장)

1. phpMyAdmin 접속: https://dev.dcarecloud.com/phpmyadmin/
2. 왼쪽에서 `ahyeon2626` 데이터베이스 선택
3. "SQL" 탭 클릭
4. `database/schema.sql` 파일의 내용을 복사하여 붙여넣기
5. "실행" 버튼 클릭

### 방법 2: 명령줄 사용

올바른 비밀번호를 사용하여 실행:

```bash
mysql -u ahyeon2626 -p ahyeon2626 < "/home/ahyeon2626/public_html/ program_compatible__windsurf/database/schema.sql"
```

비밀번호 입력 후 Enter

### 생성되는 테이블

- `users` - 사용자 정보
- `content_types` - 콘텐츠 타입 (영화/도서/뮤지컬)
- `genres` - 장르 마스터
- `moods` - 분위기/감성 키워드
- `contents` - 콘텐츠 정보
- `content_genres` - 콘텐츠-장르 매핑
- `content_moods` - 콘텐츠-분위기 매핑
- `user_profiles` - 사용자 취향 프로파일
- `user_ratings` - 사용자 평가 이력
- `recommendation_logs` - 추천 로그

### 확인 방법

```sql
USE ahyeon2626;
SHOW TABLES;
```

다음과 같은 테이블 목록이 표시되어야 합니다:
- users
- content_types
- genres
- moods
- contents
- content_genres
- content_moods
- user_profiles
- user_ratings
- recommendation_logs

### 문제 해결

#### 비밀번호 오류
```
ERROR 1045 (28000): Access denied for user 'ahyeon2626'@'localhost'
```

해결: `config/config.php`에서 올바른 비밀번호로 수정

#### 테이블 생성 오류
특정 테이블 생성 시 오류가 발생하면 해당 테이블을 삭제 후 재생성:
```sql
DROP TABLE IF EXISTS table_name;
```

### 현재 상태

- ✅ 웹 UI 작동 중
- ✅ 프론트엔드 페이지 표시
- ⚠️ 데이터베이스 연결 필요 (추천 기능 사용 시)
- ⚠️ Python 의존성 설치 필요 (영화 검색 기능 사용 시)

### Python 의존성 설치

```bash
pip install -r "/home/ahyeon2626/public_html/ program_compatible__windsurf/python/requirements.txt"
```

또는

```bash
pip3 install numpy pandas scikit-learn requests mysql-connector-python scipy
```

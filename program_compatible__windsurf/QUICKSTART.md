# 빠른 시작 가이드

## 5분 안에 시작하기

### 1. 데이터베이스 설정 (1분)

```bash
# MySQL 접속
mysql -u root -p

# 스키마 적용
source database/schema.sql

# 또는
mysql -u root -p < database/schema.sql
```

### 2. Python 의존성 설치 (2분)

```bash
# requirements.txt에 있는 패키지 설치
pip install -r python/requirements.txt
```

필수 패키지:
- numpy
- pandas
- scikit-learn
- requests
- mysql-connector-python

### 3. 설정 확인 (1분)

`config/config.php` 파일을 열어 다음을 확인하세요:

```php
// 데이터베이스 정보
define('DB_HOST', 'localhost');
define('DB_USER', 'root');          // 실제 사용자명으로 변경
define('DB_PASS', '');              // 실제 비밀번호로 변경
define('DB_NAME', 'content_curator');

// Python 경로 (확인 필요)
define('PYTHON_PATH', '/usr/bin/python3');
```

Python 경로 확인:
```bash
which python3
```

### 4. 권한 설정 (30초)

```bash
# Python 스크립트 실행 권한
chmod +x python/*.py
```

### 5. 테스트 (30초)

#### Python CLI 테스트
```bash
# 영화 검색 테스트
python3 python/cli.py --action search-genre --genre "드라마" --limit 5
```

성공하면 JSON 형식의 영화 목록이 출력됩니다.

#### 웹 브라우저에서 접속
```
http://localhost/
```

또는 PHP 내장 서버 사용:
```bash
php -S localhost:8000
```

## 첫 사용 워크플로우

### 1단계: 메인 페이지
- 브라우저에서 `index.php` 열기
- "내 취향 분석 시작하기" 버튼 클릭

### 2단계: 영화 선택
- 좋아하는 영화 3~5개 선택
- "다음 단계" 버튼 클릭

### 3단계: 별점 평가
- 선택한 각 영화에 별점 부여 (1~5점)
- "다음 단계" 버튼 클릭

### 4단계: 분위기 선택
- 선호하는 분위기 선택 (복수 가능)
- "분석 완료" 버튼 클릭

### 5단계: 추천 받기
- 자동으로 추천 페이지로 이동
- AI가 분석한 맞춤 추천 확인
- 추천 이유 확인

## 주요 기능 테스트

### 영화 검색 기능
1. 메뉴에서 "영화 검색" 클릭
2. 장르 선택 또는 키워드 입력
3. "검색하기" 버튼 클릭
4. 영화진흥위원회 API에서 실시간으로 데이터 가져옴

### 취향 분석 기능
1. 콘텐츠 선택 및 평가
2. 장르 선호도 벡터 자동 생성
3. 분위기 키워드 분석
4. 시각화된 차트로 확인

### 추천 시스템
1. Content-Based Filtering 알고리즘
2. Cosine Similarity 계산
3. 설명 가능한 추천 이유 제공
4. 일치율 퍼센트 표시

## 문제 발생 시 체크리스트

### ✅ 데이터베이스 연결 오류
```bash
# MySQL 서비스 상태 확인
sudo systemctl status mysql

# 재시작
sudo systemctl restart mysql

# 데이터베이스 존재 확인
mysql -u root -p -e "SHOW DATABASES;"
```

### ✅ Python 모듈 오류
```bash
# 설치된 패키지 확인
pip list | grep -E "numpy|pandas|scikit|requests"

# 재설치
pip install -r python/requirements.txt --force-reinstall
```

### ✅ Python 경로 오류
```bash
# Python 경로 찾기
which python3

# config/config.php에서 PYTHON_PATH 업데이트
```

### ✅ 권한 오류
```bash
# Python 스크립트 권한
chmod +x python/*.py

# 소유권 변경 (필요시)
sudo chown -R $USER:$USER .
```

### ✅ API 응답 없음
- 인터넷 연결 확인
- 영화진흥위원회 API 키 확인
- PHP 오류 로그 확인: `tail -f /var/log/apache2/error.log`

## 다음 단계

✅ 완료한 항목:
- [x] 데이터베이스 설정
- [x] Python 환경 구성
- [x] 웹 서버 실행
- [x] 기본 기능 테스트

📚 더 알아보기:
- 상세 설치: `INSTALL.md`
- 사용 가이드: `USAGE.md`
- 프로젝트 개요: `README.md`

## 기술 지원

문제가 계속되면:
1. PHP 버전 확인: `php -v` (7.4 이상 필요)
2. Python 버전 확인: `python3 --version` (3.7 이상 필요)
3. 오류 로그 확인
4. 방화벽 설정 확인

## 샘플 명령어

```bash
# 전체 프로세스 한 번에 (Linux/Mac)
mysql -u root -p < database/schema.sql && \
pip install -r python/requirements.txt && \
chmod +x python/*.py && \
python3 python/cli.py --action search-genre --genre "드라마" --limit 3 && \
php -S localhost:8000
```

브라우저에서 `http://localhost:8000` 접속

---

**축하합니다! 🎉**  
문화 콘텐츠 큐레이션 시스템이 준비되었습니다.

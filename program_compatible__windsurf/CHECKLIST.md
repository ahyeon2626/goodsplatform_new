# 프로젝트 완성 체크리스트

## ✅ 파일 구조 확인

### 설정 파일
- [x] `config/config.php` - 데이터베이스 및 API 설정
- [x] `.htaccess` - Apache 웹 서버 설정

### 데이터베이스
- [x] `database/schema.sql` - DB 스키마 및 샘플 데이터

### Python 백엔드
- [x] `python/cli.py` - CLI 인터페이스
- [x] `python/api_client.py` - 영화진흥위원회 API 클라이언트
- [x] `python/recommender.py` - 추천 알고리즘 (CBF)
- [x] `python/analyzer.py` - 취향 분석 엔진
- [x] `python/requirements.txt` - Python 의존성

### PHP 프론트엔드
- [x] `index.php` - 메인 페이지
- [x] `pages/search.php` - 영화 검색 페이지
- [x] `pages/profile.php` - 취향 분석 페이지
- [x] `pages/recommend.php` - 추천 결과 페이지

### PHP API
- [x] `php/api/search_movies.php` - 영화 검색 API
- [x] `php/api/get_recommendations.php` - 추천 생성 API
- [x] `php/api/rate_content.php` - 콘텐츠 평가 API

### 정적 리소스
- [x] `assets/css/style.css` - 통합 스타일시트
- [x] `assets/js/main.js` - JavaScript 유틸리티
- [x] `assets/images/README.md` - 이미지 디렉토리 가이드

### 문서
- [x] `README.md` - 프로젝트 개요
- [x] `INSTALL.md` - 설치 가이드
- [x] `USAGE.md` - 사용 가이드
- [x] `QUICKSTART.md` - 빠른 시작 가이드
- [x] `PROJECT_SUMMARY.md` - 프로젝트 요약
- [x] `CHECKLIST.md` - 이 파일

### 스크립트
- [x] `setup.sh` - 자동 설치 스크립트
- [x] `test_api.sh` - API 테스트 스크립트

---

## 🔧 설치 전 체크리스트

### 시스템 요구사항
- [ ] PHP 7.4 이상 설치 확인
  ```bash
  php -v
  ```
- [ ] Python 3.7 이상 설치 확인
  ```bash
  python3 --version
  ```
- [ ] MySQL/MariaDB 설치 확인
  ```bash
  mysql --version
  ```

### 권한 확인
- [ ] Python 스크립트 실행 권한
  ```bash
  chmod +x python/*.py setup.sh test_api.sh
  ```

---

## 📦 설치 체크리스트

### 1. Python 의존성
- [ ] requirements.txt 패키지 설치
  ```bash
  pip install -r python/requirements.txt
  ```
- [ ] 설치 확인
  ```bash
  python3 -c "import numpy, pandas, sklearn, requests; print('OK')"
  ```

### 2. 데이터베이스
- [ ] MySQL 서비스 실행 중
  ```bash
  sudo systemctl status mysql
  ```
- [ ] 데이터베이스 생성
  ```bash
  mysql -u root -p < database/schema.sql
  ```
- [ ] 테이블 생성 확인
  ```sql
  USE content_curator;
  SHOW TABLES;
  ```

### 3. 설정 파일
- [ ] `config/config.php` 수정
  - [ ] DB_USER 설정
  - [ ] DB_PASS 설정
  - [ ] PYTHON_PATH 확인
- [ ] Python 경로 확인
  ```bash
  which python3
  ```

---

## 🧪 테스트 체크리스트

### API 테스트
- [ ] 영화 검색 (장르)
  ```bash
  python3 python/cli.py --action search-genre --genre "드라마" --limit 5
  ```
- [ ] 영화 검색 (키워드)
  ```bash
  python3 python/cli.py --action search-keyword --keyword "어벤져스" --limit 3
  ```
- [ ] 전체 API 테스트
  ```bash
  ./test_api.sh
  ```

### 웹 서버 테스트
- [ ] PHP 내장 서버 시작
  ```bash
  php -S localhost:8000
  ```
- [ ] 브라우저에서 접속 확인
  - [ ] http://localhost:8000
  - [ ] 메인 페이지 로드 확인
  - [ ] CSS/JS 로드 확인

### 페이지별 테스트
- [ ] 메인 페이지 (`index.php`)
  - [ ] 히어로 섹션 표시
  - [ ] 네비게이션 작동
  - [ ] 퀵 검색 기능
  
- [ ] 영화 검색 (`pages/search.php`)
  - [ ] 장르 검색 작동
  - [ ] 키워드 검색 작동
  - [ ] 검색 결과 표시
  
- [ ] 취향 분석 (`pages/profile.php`)
  - [ ] 영화 선택 UI
  - [ ] 별점 평가 UI
  - [ ] 분위기 선택 UI
  - [ ] 프로필 저장
  
- [ ] 추천 결과 (`pages/recommend.php`)
  - [ ] 취향 분석 차트
  - [ ] 추천 목록 표시
  - [ ] 추천 이유 표시

---

## 🚀 배포 체크리스트 (선택사항)

### Apache 설정
- [ ] mod_rewrite 활성화
  ```bash
  sudo a2enmod rewrite
  ```
- [ ] Virtual Host 설정
- [ ] .htaccess 작동 확인

### Nginx 설정
- [ ] PHP-FPM 설정
- [ ] server 블록 설정
- [ ] 재시작
  ```bash
  sudo systemctl restart nginx
  ```

### 보안 설정
- [ ] PHP 오류 표시 비활성화 (프로덕션)
- [ ] HTTPS 설정 (Let's Encrypt)
- [ ] 방화벽 설정
- [ ] 파일 권한 재확인

### 성능 최적화
- [ ] PHP opcache 활성화
- [ ] GZIP 압축 확인
- [ ] 브라우저 캐싱 설정
- [ ] 데이터베이스 인덱스 확인

---

## 📝 기능 테스트 시나리오

### 시나리오 1: 신규 사용자 플로우
1. [ ] 메인 페이지 접속
2. [ ] "내 취향 분석 시작하기" 클릭
3. [ ] 영화 3개 선택
4. [ ] 각 영화에 별점 부여
5. [ ] 분위기 2개 선택
6. [ ] "분석 완료" 클릭
7. [ ] 추천 결과 확인
8. [ ] 추천 이유 확인

### 시나리오 2: 영화 검색
1. [ ] "영화 검색" 메뉴 클릭
2. [ ] 장르 "드라마" 선택
3. [ ] 검색 실행
4. [ ] 결과 목록 확인
5. [ ] 키워드 검색 테스트
6. [ ] "어벤져스" 검색
7. [ ] 결과 확인

### 시나리오 3: API 직접 호출
1. [ ] cURL로 영화 검색 API 호출
2. [ ] JSON 응답 확인
3. [ ] Python CLI로 추천 생성
4. [ ] 결과 검증

---

## 🔍 문제 해결 체크리스트

### Python 관련
- [ ] 모듈 임포트 오류
  - 해결: `pip install -r python/requirements.txt --force-reinstall`
- [ ] 권한 오류
  - 해결: `chmod +x python/*.py`
- [ ] 경로 오류
  - 해결: `config/config.php`에서 PYTHON_PATH 확인

### 데이터베이스 관련
- [ ] 연결 실패
  - 해결: MySQL 서비스 상태 확인
- [ ] 테이블 없음
  - 해결: `database/schema.sql` 재실행
- [ ] 권한 오류
  - 해결: MySQL 사용자 권한 확인

### 웹 서버 관련
- [ ] 404 오류
  - 해결: DocumentRoot 경로 확인
- [ ] 500 오류
  - 해결: PHP 오류 로그 확인
- [ ] CSS/JS 로드 실패
  - 해결: 파일 경로 및 권한 확인

### API 관련
- [ ] 영화진흥위원회 API 응답 없음
  - 해결: 인터넷 연결 확인
  - 해결: API 키 확인
- [ ] Python 스크립트 실행 실패
  - 해결: 오류 메시지 확인
  - 해결: 수동으로 CLI 실행해보기

---

## ✨ 최종 확인

### 모든 기능이 작동하는가?
- [ ] 영화 검색 (장르/키워드)
- [ ] 취향 분석 (3단계)
- [ ] 추천 생성
- [ ] 추천 이유 표시
- [ ] 시각화 (차트)

### 문서가 완비되었는가?
- [ ] README.md
- [ ] INSTALL.md
- [ ] USAGE.md
- [ ] QUICKSTART.md
- [ ] PROJECT_SUMMARY.md

### 코드 품질
- [ ] 주석 작성
- [ ] 오류 처리
- [ ] 보안 검증
- [ ] 성능 최적화

---

## 🎉 프로젝트 완성!

모든 항목을 체크했다면 프로젝트가 완성된 것입니다!

다음 단계:
1. **데모 준비**: 실제 사용자에게 시연
2. **문서 검토**: 오타 및 누락 확인
3. **성능 테스트**: 대용량 데이터 처리
4. **보안 감사**: 취약점 점검
5. **배포 계획**: 프로덕션 환경 준비

---

**프로젝트 상태**: ✅ 완료  
**마지막 업데이트**: 2024년 12월  
**버전**: 1.0.0

# 🎬 문화 콘텐츠 큐레이션 웹서비스

> 사용자의 선택 이력과 선호 패턴을 분석하여 **설명 가능한 추천**을 제공하는 AI 기반 큐레이션 시스템

[![PHP](https://img.shields.io/badge/PHP-7.4+-777BB4?style=flat&logo=php)](https://www.php.net/)
[![Python](https://img.shields.io/badge/Python-3.7+-3776AB?style=flat&logo=python)](https://www.python.org/)
[![MySQL](https://img.shields.io/badge/MySQL-5.7+-4479A1?style=flat&logo=mysql)](https://www.mysql.com/)

## ✨ 핵심 특징

- 🎯 **취향 수치화**: 장르, 분위기, 키워드를 벡터로 정량화
- 💡 **설명 가능한 AI**: "왜 이 콘텐츠를 추천하는지" 명확한 이유 제시
- 🎬 **실시간 영화 검색**: 영화진흥위원회 API 연동 (장르별 검색)
- 🤖 **CBF 알고리즘**: Content-Based Filtering + Cosine Similarity

## 🚀 빠른 시작

### 자동 설치 (권장)

```bash
# 설치 스크립트 실행
./setup.sh

# API 테스트
./test_api.sh

# 웹 서버 시작
php -S localhost:8000
```

### 수동 설치

```bash
# 1. Python 의존성 설치
pip install -r python/requirements.txt

# 2. 데이터베이스 설정
mysql -u root -p < database/schema.sql

# 3. 설정 파일 수정
nano config/config.php

# 4. 웹 서버 시작
php -S localhost:8000
```

브라우저에서 `http://localhost:8000` 접속

## 📋 요구사항

- PHP 7.4 이상
- Python 3.7 이상
- MySQL 5.7 이상 또는 MariaDB 10.2 이상
- Apache/Nginx (선택사항)

## 🛠 기술 스택

| 분류 | 기술 |
|------|------|
| **Frontend** | PHP, HTML5, CSS3, JavaScript |
| **Backend** | Python 3.7+ |
| **Algorithm** | Content-Based Filtering, Cosine Similarity |
| **Database** | MySQL 5.7+ / MariaDB 10.2+ |
| **Libraries** | NumPy, Pandas, scikit-learn, Requests |
| **External API** | 영화진흥위원회 (KOBIS) API |

## 디렉토리 구조
```
/
├── index.php              # 메인 페이지
├── config/                # 설정 파일
├── database/              # DB 스키마 및 초기 데이터
├── php/                   # PHP 백엔드
│   ├── api/              # API 엔드포인트
│   └── includes/         # 공통 함수
├── python/                # Python 추천 엔진
│   ├── recommender.py    # 추천 알고리즘
│   ├── analyzer.py       # 취향 분석
│   └── api_client.py     # 영화진흥위원회 API
├── assets/                # 정적 리소스
│   ├── css/
│   ├── js/
│   └── images/
└── pages/                 # 주요 페이지
    ├── profile.php       # 취향 분석
    ├── recommend.php     # 추천 결과
    └── analysis.php      # 취향 리포트
```

## 📖 문서

- **[QUICKSTART.md](QUICKSTART.md)** - 5분 안에 시작하기
- **[INSTALL.md](INSTALL.md)** - 상세 설치 가이드
- **[USAGE.md](USAGE.md)** - 사용법 및 API 문서
- **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** - 프로젝트 전체 요약

## 🎯 주요 기능

### 1. 영화 검색 (장르 기반)
```bash
# CLI로 영화 검색
python3 python/cli.py --action search-genre --genre "드라마" --limit 10
```

영화진흥위원회 API를 통해 실시간으로 장르별 영화를 검색합니다.

### 2. 취향 분석 (3단계)

1. **콘텐츠 선택**: 좋아하는 영화 3~5개 선택
2. **별점 평가**: 각 영화에 1~5점 평가
3. **분위기 선택**: 선호하는 분위기 복수 선택

→ **결과**: 장르 선호도 벡터 + 분위기 선호도 벡터 생성

### 3. AI 추천

```
추천 점수 = 0.5 × 장르_유사도 + 0.3 × 분위기_유사도 + 0.2 × 인기도
```

- **Cosine Similarity** 기반 유사도 계산
- **설명 가능한 추천 이유** 자동 생성
- **일치율 퍼센트** 표시

### 4. 시각화

- 장르 비율 그래프 (막대 그래프)
- 감성 키워드 워드클라우드
- 취향 분석 리포트

## 🔧 API 엔드포인트

### 영화 검색
```bash
POST /php/api/search_movies.php
Content-Type: application/json

{
  "genre": "드라마",
  "limit": 20
}
```

### 추천 생성
```bash
POST /php/api/get_recommendations.php
Content-Type: application/json

{
  "user_id": 1,
  "content_type": "movie",
  "top_n": 10
}
```

### 콘텐츠 평가
```bash
POST /php/api/rate_content.php
Content-Type: application/json

{
  "user_id": 1,
  "content_id": 3,
  "rating": 4.5
}
```

## 🎨 스크린샷 (예정)

| 메인 페이지 | 취향 분석 | 추천 결과 |
|------------|----------|----------|
| 서비스 소개 및 퀵 검색 | 3단계 취향 분석 | AI 맞춤 추천 |

## 🔐 보안

- SQL Injection 방지 (PDO Prepared Statements)
- XSS 방지 (HTML 이스케이프)
- 명령어 인젝션 방지 (escapeshellarg)
- 세션 관리 및 CSRF 토큰 (향후)

## 📊 프로젝트 구조

```
📦 program_compatible__windsurf
├── 📄 index.php                 # 메인 페이지
├── 📂 config/                   # 설정 파일
├── 📂 database/                 # DB 스키마
├── 📂 php/api/                  # PHP API
├── 📂 python/                   # Python 엔진
│   ├── cli.py                  # CLI 인터페이스
│   ├── api_client.py           # KOBIS API
│   ├── recommender.py          # 추천 알고리즘
│   └── analyzer.py             # 취향 분석
├── 📂 pages/                    # 웹 페이지
├── 📂 assets/                   # CSS/JS/이미지
├── 📜 setup.sh                  # 자동 설치 스크립트
├── 📜 test_api.sh              # API 테스트 스크립트
└── 📚 문서들 (*.md)
```

## 🧪 테스트

```bash
# API 테스트 실행
./test_api.sh

# 또는 개별 테스트
python3 python/cli.py --action search-genre --genre "드라마" --limit 5
```

## 🚀 배포

### Apache
```apache
<VirtualHost *:80>
    ServerName culturecurator.example.com
    DocumentRoot /path/to/project
    
    <Directory /path/to/project>
        AllowOverride All
        Require all granted
    </Directory>
</VirtualHost>
```

### Nginx
```nginx
server {
    listen 80;
    server_name culturecurator.example.com;
    root /path/to/project;
    index index.php;
    
    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php7.4-fpm.sock;
        include fastcgi_params;
    }
}
```

## 📝 향후 계획

- [ ] 사용자 계정 시스템
- [ ] 도서/뮤지컬 데이터 추가
- [ ] Collaborative Filtering 구현
- [ ] 딥러닝 기반 추천 (Phase 4)
- [ ] 모바일 앱 개발

## 🤝 기여

이 프로젝트는 교육 및 연구 목적으로 개발되었습니다.

## 📜 라이선스

- **영화진흥위원회 (KOBIS) API** 제공
- **오픈소스 라이브러리**: BSD/PSF License

## 📞 지원

문제가 발생하면 다음을 확인하세요:

1. **QUICKSTART.md** - 빠른 시작 가이드
2. **INSTALL.md** - 설치 문제 해결
3. **USAGE.md** - 사용법 및 FAQ
4. **로그 확인**: `/var/log/apache2/error.log`

---

**Made with ❤️ for Culture Lovers**  
영화진흥위원회 API: `6b12f7b531a3d2495712e66a89436180`

# 📱💻 위치 기반 근태 관리 시스템

PC와 모바일에서 동일하게 사용할 수 있는 위치 기반 출퇴근 관리 시스템입니다.

## 📁 디렉토리 구조

```
system2/
├── index.html              # 메인 애플리케이션
├── mobile.html             # 모바일 전용 페이지
├── script.js               # 메인 JavaScript 로직
├── styles.css              # 스타일시트
├── package.json            # Node.js 패키지 설정
├── package-lock.json       # 패키지 잠금 파일
├── backend/                # 백엔드 파일들
│   ├── api.php            # 메인 API 엔드포인트
│   ├── api-client.js      # API 클라이언트
│   ├── config.php         # 데이터베이스 설정
│   ├── setup.php          # 초기 설정 스크립트
│   ├── add-users.php      # 사용자 추가 스크립트
│   ├── check-users.php    # 사용자 확인 스크립트
│   ├── create-db.php      # 데이터베이스 생성
│   ├── create-mysql-tables.php  # MySQL 테이블 생성
│   └── recreate-db.php    # 데이터베이스 재생성
├── tests/                  # 테스트 및 디버그 파일들
│   ├── status.html        # 시스템 상태 확인
│   ├── test-sync.html     # 동기화 테스트
│   ├── test.html          # 종합 테스트
│   ├── quick-test.html    # 빠른 테스트
│   ├── debug.php          # 일반 디버깅
│   ├── debug-api.php      # API 디버깅
│   ├── debug-mysql-api.php # MySQL API 디버깅
│   ├── check-storage.php  # 저장소 확인
│   ├── check-attendance-table.php # 출석 테이블 확인
│   ├── error-check.php    # 오류 확인
│   ├── mysql-test.php     # MySQL 테스트
│   ├── test-sync.php      # 동기화 테스트 (PHP)
│   └── diagnose-data-reset.php # 데이터 리셋 진단
├── database/               # 데이터베이스 파일들
│   ├── attendance_system.db      # SQLite 데이터베이스
│   ├── attendance_system.db.backup # 백업 파일
│   └── database.sql       # SQL 스키마
└── docs/                   # 문서 파일들
    ├── README.md          # 이 파일
    ├── CLAUDE.md          # AI 개발 로그
    └── .windsurfrules     # Windsurf 설정
```

## ✨ 주요 기능

### 🔐 관리자 기능
- **직원 관리**: 직원 추가, 삭제, 정보 수정
- **출퇴근 기록 조회**: 날짜별, 직원별 필터링
- **실시간 통계**: 현재 재실 인원, 출석률 등
- **학교 위치 설정**: GPS 좌표 및 허용 반경 설정
- **직원별 시간표**: 주간 출퇴근 시간표 시각화
- **데이터 내보내기**: CSV 파일로 기록 다운로드

### 👤 직원 기능
- **간편 출퇴근 체크**: 위치 기반 자동 출퇴근 처리
- **마이페이지**: 개인 출퇴근 현황 및 통계
- **실시간 위치 확인**: 현재 위치와 학교와의 거리 표시
- **개인 시간표**: 주간 근무 시간 시각화
- **빠른 출퇴근**: 마이페이지에서 원터치 출퇴근

### 📱 모바일 최적화
- **터치 친화적 UI**: 44px 이상의 터치 타겟
- **반응형 디자인**: 모든 화면 크기에 최적화
- **iOS/Android 호환**: 크로스 플랫폼 지원
- **위치 권한 관리**: 상세한 오류 메시지 및 재시도 기능

## 🚀 설치 및 설정

### 1. 파일 업로드
모든 파일을 웹 서버의 디렉토리에 업로드하세요.

### 2. 데이터베이스 설정
```bash
# MySQL 데이터베이스 생성
CREATE DATABASE attendance_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. 설정 파일 수정
`backend/config.php` 파일에서 데이터베이스 연결 정보를 수정하세요:
```php
private $host = 'localhost';        // 데이터베이스 호스트
private $db_name = 'attendance_system';  // 데이터베이스 이름
private $username = 'root';         // 사용자명
private $password = '';             // 비밀번호
```

### 4. 초기 설정
브라우저에서 `tests/test.html`에 접속하여 시스템을 설정하세요:
1. **데이터베이스 설정** 버튼 클릭
2. **API 연결 테스트** 실행
3. **데이터 동기화 테스트** 실행

## 📖 사용 방법

### 🔧 관리자 설정
1. `index.html`에 접속
2. **관리자 로그인** 클릭
3. 최초 실행 시 관리자 계정 생성
4. **설정** 메뉴에서 학교 위치 설정
5. **직원 관리**에서 직원 추가

### 👥 직원 사용법
1. `index.html`에 접속
2. **직원 로그인** 클릭
3. 직원 ID와 이름 입력
4. **출근/퇴근** 버튼으로 출퇴근 체크
5. **마이페이지**에서 개인 현황 확인

### 📱 모바일 사용법
1. 모바일 브라우저에서 동일한 URL 접속
2. 위치 권한 허용
3. PC와 동일한 방법으로 사용
4. **모든 데이터가 실시간으로 동기화됨**

## 🔄 데이터 동기화

### 자동 동기화
- 서버 연결 시: 모든 데이터가 실시간으로 서버에 저장
- 오프라인 시: 로컬 저장소에 임시 저장 후 온라인 시 자동 동기화

### 수동 동기화
- `test.html`에서 **데이터 동기화** 기능 사용
- 로컬 데이터를 서버로 업로드 가능

## 🛠️ 기술 스택

### Frontend
- **HTML5**: 시맨틱 마크업
- **CSS3**: 반응형 디자인, CSS Grid/Flexbox
- **JavaScript ES6+**: 모던 JavaScript, Async/Await
- **Geolocation API**: 위치 기반 서비스

### Backend
- **PHP 7.4+**: RESTful API
- **MySQL 5.7+**: 관계형 데이터베이스
- **PDO**: 안전한 데이터베이스 접근

### 모바일 최적화
- **Progressive Web App (PWA)**: 앱과 같은 사용자 경험
- **Touch Events**: 터치 디바이스 최적화
- **Responsive Design**: 모든 화면 크기 지원

## 📊 데이터베이스 구조

### employees 테이블
- `id`: 직원 ID (Primary Key)
- `name`: 직원 이름
- `department`: 소속 부서
- `created_at`: 생성일시

### attendance_records 테이블
- `record_id`: 기록 ID (Auto Increment)
- `employee_id`: 직원 ID (Foreign Key)
- `record_date`: 출퇴근 날짜
- `record_time`: 출퇴근 시간
- `status`: 상태 (출근/퇴근/결석)
- `location_type`: 위치 (교내/교외)
- `gps_coordinates`: GPS 좌표
- `distance_from_school`: 학교로부터의 거리

### school_location 테이블
- `latitude`: 학교 위도
- `longitude`: 학교 경도
- `allowed_radius`: 허용 반경 (미터)

## 🔒 보안 기능

### 데이터 보호
- **SQL Injection 방지**: PDO Prepared Statements 사용
- **XSS 방지**: 입력 데이터 sanitization
- **CSRF 방지**: 토큰 기반 인증 (선택사항)

### 위치 보안
- **정확한 위치 확인**: Haversine 공식으로 거리 계산
- **위치 스푸핑 방지**: 고정밀 GPS 사용
- **허용 반경 설정**: 관리자가 유연하게 조정 가능

## 🚨 문제 해결

### 일반적인 문제

#### 1. 모바일에서 데이터가 보이지 않음
**해결방법:**
- 브라우저 캐시 삭제
- `test.html`에서 API 연결 확인
- 서버 연결 상태 확인

#### 2. 위치 권한 오류
**해결방법:**
- 브라우저 설정에서 위치 권한 허용
- HTTPS 연결 사용 (위치 API 요구사항)
- 위치 서비스 활성화 확인

#### 3. 데이터베이스 연결 오류
**해결방법:**
- `config.php`의 데이터베이스 정보 확인
- MySQL 서버 실행 상태 확인
- 데이터베이스 권한 확인

#### 4. API 오류
**해결방법:**
- `api.php` 파일 권한 확인 (755)
- PHP 버전 확인 (7.4 이상)
- 서버 오류 로그 확인

### 디버깅 도구
- **test.html**: 시스템 상태 확인
- **브라우저 개발자 도구**: 네트워크 및 콘솔 오류 확인
- **서버 로그**: PHP 오류 로그 확인

## 📈 성능 최적화

### 클라이언트 최적화
- **지연 로딩**: 필요한 데이터만 로드
- **캐싱**: 자주 사용하는 데이터 캐시
- **압축**: Gzip 압축 사용

### 서버 최적화
- **인덱스**: 데이터베이스 쿼리 최적화
- **연결 풀링**: 데이터베이스 연결 재사용
- **CDN**: 정적 파일 배포 (선택사항)

## 🔮 향후 계획

### 추가 기능
- [ ] 푸시 알림 (PWA)
- [ ] 다국어 지원
- [ ] 얼굴 인식 출퇴근
- [ ] 팀별 관리 기능
- [ ] 휴가 신청 시스템

### 기술 개선
- [ ] TypeScript 도입
- [ ] React/Vue.js 프론트엔드
- [ ] Node.js 백엔드
- [ ] Docker 컨테이너화

## 📞 지원

문제가 발생하거나 기능 요청이 있으시면 언제든지 연락주세요!

---

**© 2024 위치 기반 근태 관리 시스템. Made with ❤️**

# 설치 가이드

## 시스템 요구사항

- PHP 7.4 이상
- Python 3.7 이상
- MySQL 5.7 이상 또는 MariaDB 10.2 이상
- Apache 또는 Nginx 웹 서버

## 설치 단계

### 1. 데이터베이스 설정

```bash
# MySQL/MariaDB 접속
mysql -u root -p

# 데이터베이스 생성 및 스키마 적용
source database/schema.sql
```

또는:

```bash
mysql -u root -p < database/schema.sql
```

### 2. Python 환경 설정

```bash
# 가상환경 생성 (선택사항)
python3 -m venv venv
source venv/bin/activate  # Linux/Mac
# venv\Scripts\activate  # Windows

# 의존성 설치
pip install -r python/requirements.txt
```

### 3. 설정 파일 수정

`config/config.php` 파일을 열어 데이터베이스 정보를 수정하세요:

```php
define('DB_HOST', 'localhost');
define('DB_USER', 'your_username');
define('DB_PASS', 'your_password');
define('DB_NAME', 'content_curator');
```

Python 경로도 확인하세요:

```php
define('PYTHON_PATH', '/usr/bin/python3');  // 실제 Python 경로로 수정
```

### 4. 권한 설정

```bash
# Python 스크립트 실행 권한 부여
chmod +x python/*.py

# 웹 서버 사용자가 임시 파일 생성 가능하도록 설정
sudo chown -R www-data:www-data .
```

### 5. 웹 서버 설정

#### Apache

`.htaccess` 파일이 이미 포함되어 있습니다. `mod_rewrite`가 활성화되어 있는지 확인하세요:

```bash
sudo a2enmod rewrite
sudo systemctl restart apache2
```

#### Nginx

Nginx 설정 예시:

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /path/to/project;
    index index.php;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php7.4-fpm.sock;
        fastcgi_index index.php;
        include fastcgi_params;
        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
    }
}
```

### 6. Python CLI 테스트

```bash
# 영화 검색 테스트
python3 python/cli.py --action search-genre --genre "드라마" --limit 5

# API 클라이언트 직접 테스트
python3 python/api_client.py
```

### 7. 웹 브라우저에서 접속

```
http://localhost/
```

또는 도메인으로 접속하세요.

## 문제 해결

### Python 모듈을 찾을 수 없는 경우

```bash
# Python 경로 확인
which python3

# 모듈 설치 확인
pip list
```

### 데이터베이스 연결 오류

- `config/config.php`의 DB 정보를 확인하세요
- MySQL 서비스가 실행 중인지 확인하세요:

```bash
sudo systemctl status mysql
```

### API 호출 실패

- PHP 오류 로그 확인:

```bash
tail -f /var/log/apache2/error.log
```

- Python 스크립트 권한 확인:

```bash
ls -la python/
```

### 영화진흥위원회 API 오류

- API 키가 올바른지 확인하세요
- 인터넷 연결을 확인하세요
- API 사용량 제한을 확인하세요

## 개발 모드

PHP 내장 서버로 빠르게 테스트:

```bash
php -S localhost:8000
```

## 프로덕션 배포

1. 오류 표시 비활성화
2. HTTPS 설정
3. 데이터베이스 백업 설정
4. 로그 로테이션 설정
5. 캐싱 활성화

## 추가 설정

### 샘플 데이터 추가

데이터베이스에 더 많은 샘플 영화를 추가하려면:

```sql
-- database/schema.sql에 이미 기본 샘플 데이터가 포함되어 있습니다
```

### API 키 변경

영화진흥위원회 API 키를 변경하려면 `config/config.php`에서:

```php
define('KOBIS_API_KEY', 'your_new_api_key');
```

## 지원

문제가 발생하면 다음을 확인하세요:

1. PHP 버전: `php -v`
2. Python 버전: `python3 --version`
3. MySQL 버전: `mysql --version`
4. 오류 로그: `/var/log/apache2/error.log` 또는 `/var/log/nginx/error.log`

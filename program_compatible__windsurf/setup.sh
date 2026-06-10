#!/bin/bash
# 자동 설치 스크립트

echo "======================================"
echo "문화 콘텐츠 큐레이션 시스템 설치"
echo "======================================"
echo ""

# 1. Python 의존성 설치
echo "[1/4] Python 의존성 설치 중..."
pip3 install -r python/requirements.txt
if [ $? -ne 0 ]; then
    echo "✗ Python 패키지 설치 실패"
    exit 1
fi
echo "✓ Python 패키지 설치 완료"
echo ""

# 2. 실행 권한 부여
echo "[2/4] Python 스크립트 실행 권한 설정..."
chmod +x python/*.py
chmod +x test_api.sh
chmod +x setup.sh
echo "✓ 권한 설정 완료"
echo ""

# 3. 데이터베이스 설정 확인
echo "[3/4] 데이터베이스 설정"
echo "MySQL 사용자 이름을 입력하세요 (기본값: root):"
read -r DB_USER
DB_USER=${DB_USER:-root}

echo "MySQL 비밀번호를 입력하세요:"
read -s DB_PASS

echo ""
echo "데이터베이스를 생성하시겠습니까? (y/n)"
read -r CREATE_DB

if [ "$CREATE_DB" = "y" ] || [ "$CREATE_DB" = "Y" ]; then
    mysql -u "$DB_USER" -p"$DB_PASS" < database/schema.sql
    if [ $? -eq 0 ]; then
        echo "✓ 데이터베이스 생성 완료"
    else
        echo "✗ 데이터베이스 생성 실패"
        echo "수동으로 실행하세요: mysql -u $DB_USER -p < database/schema.sql"
    fi
else
    echo "데이터베이스 생성을 건너뜁니다"
    echo "나중에 수동으로 실행하세요: mysql -u $DB_USER -p < database/schema.sql"
fi
echo ""

# 4. config.php 업데이트 (선택사항)
echo "[4/4] 설정 파일 업데이트"
echo "config/config.php를 자동으로 업데이트하시겠습니까? (y/n)"
read -r UPDATE_CONFIG

if [ "$UPDATE_CONFIG" = "y" ] || [ "$UPDATE_CONFIG" = "Y" ]; then
    # Python 경로 찾기
    PYTHON_PATH=$(which python3)
    
    # config.php 백업
    cp config/config.php config/config.php.bak
    
    # DB 정보 업데이트 (간단한 sed 사용)
    sed -i "s/define('DB_USER', 'root');/define('DB_USER', '$DB_USER');/" config/config.php
    sed -i "s|define('PYTHON_PATH', '/usr/bin/python3');|define('PYTHON_PATH', '$PYTHON_PATH');|" config/config.php
    
    echo "✓ 설정 파일 업데이트 완료"
    echo "  - DB_USER: $DB_USER"
    echo "  - PYTHON_PATH: $PYTHON_PATH"
    echo "  - 백업 파일: config/config.php.bak"
    echo ""
    echo "⚠️  DB_PASS는 보안상 수동으로 설정하세요!"
else
    echo "설정 파일 업데이트를 건너뜁니다"
    echo "수동으로 config/config.php를 편집하세요"
fi
echo ""

echo "======================================"
echo "✓ 설치가 완료되었습니다!"
echo "======================================"
echo ""
echo "다음 단계:"
echo "1. config/config.php에서 DB_PASS 설정"
echo "2. 테스트 실행: ./test_api.sh"
echo "3. 웹 서버 시작: php -S localhost:8000"
echo "4. 브라우저 접속: http://localhost:8000"
echo ""

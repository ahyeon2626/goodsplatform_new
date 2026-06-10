#!/bin/bash

# 쇼핑몰 서버 자동 시작 설정 스크립트

SHOPMALL_DIR="/home/ahyeon2626/public_html/shopmall"
CRONTAB_ENTRY="@reboot cd $SHOPMALL_DIR && ./server.sh start >/dev/null 2>&1"

case "$1" in
    install)
        echo "🔧 쇼핑몰 서버 자동 시작을 설정합니다..."
        
        # 현재 crontab 확인
        if crontab -l 2>/dev/null | grep -q "$SHOPMALL_DIR"; then
            echo "⚠️  이미 자동 시작이 설정되어 있습니다!"
            echo "현재 설정:"
            crontab -l | grep "$SHOPMALL_DIR"
            exit 1
        fi
        
        # crontab에 추가
        (crontab -l 2>/dev/null; echo "$CRONTAB_ENTRY") | crontab -
        
        if [ $? -eq 0 ]; then
            echo "✅ 자동 시작이 설정되었습니다!"
            echo "📋 시스템 재부팅 시 자동으로 서버가 시작됩니다."
            echo "🔍 설정 확인: $0 status"
        else
            echo "❌ 자동 시작 설정에 실패했습니다."
            exit 1
        fi
        ;;
        
    remove)
        echo "🗑️  쇼핑몰 서버 자동 시작을 제거합니다..."
        
        # crontab에서 제거
        crontab -l 2>/dev/null | grep -v "$SHOPMALL_DIR" | crontab -
        
        if [ $? -eq 0 ]; then
            echo "✅ 자동 시작이 제거되었습니다."
        else
            echo "❌ 자동 시작 제거에 실패했습니다."
            exit 1
        fi
        ;;
        
    status)
        echo "📊 자동 시작 설정 상태..."
        
        if crontab -l 2>/dev/null | grep -q "$SHOPMALL_DIR"; then
            echo "✅ 자동 시작이 설정되어 있습니다:"
            crontab -l | grep "$SHOPMALL_DIR"
        else
            echo "❌ 자동 시작이 설정되지 않았습니다."
        fi
        ;;
        
    test)
        echo "🧪 자동 시작 스크립트를 테스트합니다..."
        echo "현재 디렉토리에서 서버 시작 스크립트를 실행합니다..."
        
        cd "$SHOPMALL_DIR"
        ./server.sh stop
        sleep 2
        ./server.sh start
        ;;
        
    *)
        echo "🔄 쇼핑몰 서버 자동 시작 설정 도구"
        echo ""
        echo "사용법: $0 {install|remove|status|test}"
        echo ""
        echo "명령어:"
        echo "  install - 자동 시작 설정 (시스템 재부팅 시 자동 시작)"
        echo "  remove  - 자동 시작 설정 제거"
        echo "  status  - 현재 설정 상태 확인"
        echo "  test    - 자동 시작 스크립트 테스트"
        echo ""
        echo "예시:"
        echo "  $0 install  # 자동 시작 설정"
        echo "  $0 status   # 설정 확인"
        echo "  $0 remove   # 설정 제거"
        exit 1
        ;;
esac 
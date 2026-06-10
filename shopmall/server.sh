#!/bin/bash

# 쇼핑몰 백엔드 서버 관리 스크립트

case "$1" in
    start)
        echo "🚀 쇼핑몰 서버를 시작합니다..."
        cd server
        
        # 기존 서버가 실행 중인지 확인
        if lsof -i :3001 >/dev/null 2>&1; then
            echo "⚠️  서버가 이미 실행 중입니다!"
            echo "현재 실행 중인 서버:"
            lsof -i :3001
            exit 1
        fi
        
        # 백그라운드로 서버 시작
        nohup npm start > server.log 2>&1 &
        echo "서버 PID: $!"
        
        # 잠시 기다린 후 상태 확인
        sleep 3
        if lsof -i :3001 >/dev/null 2>&1; then
            echo "✅ 서버가 성공적으로 시작되었습니다!"
            echo "📍 API 주소: http://localhost:3001/api"
            echo "📋 로그 확인: tail -f server/server.log"
        else
            echo "❌ 서버 시작에 실패했습니다. 로그를 확인하세요:"
            cat server/server.log
        fi
        ;;
        
    stop)
        echo "🛑 쇼핑몰 서버를 종료합니다..."
        if pkill -f "node server.js"; then
            echo "✅ 서버가 종료되었습니다."
        else
            echo "⚠️  실행 중인 서버를 찾을 수 없습니다."
        fi
        ;;
        
    restart)
        echo "🔄 쇼핑몰 서버를 재시작합니다..."
        $0 stop
        sleep 2
        $0 start
        ;;
        
    status)
        echo "📊 서버 상태 확인..."
        if lsof -i :3001 >/dev/null 2>&1; then
            echo "✅ 서버가 실행 중입니다:"
            lsof -i :3001
            echo ""
            echo "📋 최근 로그 (마지막 10줄):"
            tail -n 10 server/server.log
        else
            echo "❌ 서버가 실행되지 않고 있습니다."
        fi
        ;;
        
    log)
        echo "📋 서버 로그를 실시간으로 확인합니다..."
        echo "종료하려면 Ctrl+C를 누르세요."
        tail -f server/server.log
        ;;
        
    *)
        echo "🛍️  쇼핑몰 백엔드 서버 관리 스크립트"
        echo ""
        echo "사용법: $0 {start|stop|restart|status|log}"
        echo ""
        echo "명령어:"
        echo "  start   - 서버 시작"
        echo "  stop    - 서버 종료"
        echo "  restart - 서버 재시작"
        echo "  status  - 서버 상태 확인"
        echo "  log     - 서버 로그 실시간 보기"
        echo ""
        echo "예시:"
        echo "  $0 start    # 서버 시작"
        echo "  $0 status   # 상태 확인"
        echo "  $0 log      # 로그 보기"
        exit 1
        ;;
esac 
#!/bin/bash

echo "🎬 Content Curator 시작"
echo "========================"

# 백엔드 실행
echo "📦 백엔드 서버 시작 중..."
cd backend
python app.py &
BACKEND_PID=$!
cd ..

# 잠시 대기
sleep 3

# 프론트엔드 실행
echo "🎨 프론트엔드 서버 시작 중..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ 서버가 실행되었습니다!"
echo "   - 백엔드: http://localhost:5000"
echo "   - 프론트엔드: http://localhost:3000"
echo ""
echo "종료하려면 Ctrl+C를 누르세요"

# 종료 시 프로세스 정리
trap "kill $BACKEND_PID $FRONTEND_PID" EXIT

wait

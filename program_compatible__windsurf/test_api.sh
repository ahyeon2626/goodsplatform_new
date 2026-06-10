#!/bin/bash
# API 테스트 스크립트

echo "======================================"
echo "문화 콘텐츠 큐레이션 API 테스트"
echo "======================================"
echo ""

# Python 버전 확인
echo "[1] Python 버전 확인"
python3 --version
echo ""

# Python 모듈 확인
echo "[2] Python 필수 모듈 확인"
python3 -c "import numpy, pandas, sklearn, requests; print('✓ 모든 모듈이 설치되어 있습니다')" 2>/dev/null
if [ $? -ne 0 ]; then
    echo "✗ 일부 모듈이 설치되지 않았습니다"
    echo "다음 명령어로 설치하세요: pip install -r python/requirements.txt"
    exit 1
fi
echo ""

# 영화 검색 테스트 (장르)
echo "[3] 영화 검색 테스트 - 드라마 장르"
python3 python/cli.py --action search-genre --genre "드라마" --limit 5
echo ""

# 영화 검색 테스트 (키워드)
echo "[4] 영화 검색 테스트 - 키워드"
python3 python/cli.py --action search-keyword --keyword "어벤져스" --limit 3
echo ""

# 추천 엔진 테스트
echo "[5] 추천 엔진 테스트"
cat > /tmp/test_recommend.json << 'EOF'
{
  "user_profile": {
    "genre_vector": {"1": 0.45, "4": 0.25, "6": 0.20, "2": 0.10},
    "mood_vector": {"3": 0.35, "4": 0.30, "6": 0.20, "8": 0.15}
  },
  "contents": [
    {
      "content_id": 3,
      "title": "타이타닉",
      "genres": {"2": 0.7, "1": 0.3},
      "moods": {"4": 0.6, "10": 0.4},
      "popularity_score": 8.8
    },
    {
      "content_id": 4,
      "title": "어벤져스",
      "genres": {"3": 0.6, "6": 0.4},
      "moods": {"6": 0.7, "3": 0.3},
      "popularity_score": 9.0
    }
  ],
  "top_n": 2
}
EOF

python3 python/cli.py --action recommend --input /tmp/test_recommend.json
rm -f /tmp/test_recommend.json
echo ""

echo "======================================"
echo "✓ 모든 테스트가 완료되었습니다!"
echo "======================================"
echo ""
echo "다음 단계:"
echo "1. 데이터베이스 설정: mysql -u root -p < database/schema.sql"
echo "2. config/config.php에서 DB 정보 수정"
echo "3. 웹 서버 시작: php -S localhost:8000"
echo "4. 브라우저에서 접속: http://localhost:8000"

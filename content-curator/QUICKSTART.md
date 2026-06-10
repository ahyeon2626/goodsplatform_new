# 🚀 Momentfolio 빠른 시작 가이드

*"순간을 담다" - 문화 콘텐츠 큐레이션 서비스*

## 1단계: 백엔드 설정 및 실행

```bash
# 프로젝트 디렉토리로 이동
cd /home/ahyeon2626/public_html/content-curator

# 백엔드 디렉토리로 이동
cd backend

# Python 패키지 설치
pip install -r requirements.txt

# 데이터베이스 초기화 및 샘플 데이터 추가
python data/seed_data.py

# Flask 서버 실행
python app.py
```

✅ 백엔드 서버가 http://localhost:5000 에서 실행됩니다.

---

## 2단계: 프론트엔드 설정 및 실행

**새 터미널을 열어서:**

```bash
# 프론트엔드 디렉토리로 이동
cd /home/ahyeon2626/public_html/content-curator/frontend

# Node.js 패키지 설치
npm install

# Vite 개발 서버 실행
npm run dev
```

✅ 프론트엔드 서버가 http://localhost:3000 에서 실행됩니다.

---

## 3단계: 웹 브라우저에서 접속

http://localhost:3000 으로 접속하여 서비스를 이용하세요!

---

## 🎯 사용 흐름

1. **메인 페이지**: 닉네임 입력 → "취향 분석 시작하기" 클릭
2. **취향 선택 페이지**: 좋아하는 영화/도서/뮤지컬 최소 3개 이상 선택
3. **취향 분석 페이지**: 나의 장르/분위기 선호도 확인
4. **추천 페이지**: 맞춤 추천 콘텐츠 확인 및 관심 목록 저장

---

## 🔧 문제 해결

### 포트가 이미 사용 중인 경우

**백엔드 (5000번 포트):**
```bash
# app.py 마지막 줄 수정
app.run(debug=True, host='0.0.0.0', port=5001)  # 포트 변경
```

**프론트엔드 (3000번 포트):**
```bash
# vite.config.js의 server.port 수정
server: {
  port: 3001,  // 포트 변경
  ...
}
```

### 데이터베이스가 없다는 오류

```bash
cd backend
python data/seed_data.py
```

### 프론트엔드에서 API 호출 실패

- 백엔드 서버가 실행 중인지 확인
- http://localhost:5000/api/contents 접속하여 API 응답 확인

---

## 📦 필요한 환경

- **Python**: 3.8 이상
- **Node.js**: 16 이상
- **npm**: 8 이상

---

## 🎉 완료!

이제 문화 콘텐츠 큐레이션 서비스를 사용할 수 있습니다!

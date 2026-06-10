# ShopMall Backend Server

이 프로젝트는 ShopMall의 백엔드 API 서버입니다. Node.js + Express + SQLite로 구성되어 있습니다.

## 🚀 빠른 시작

### 1. 의존성 설치
```bash
cd server
npm install
```

### 2. 환경 설정
```bash
cp .env.example .env
# .env 파일을 열어서 JWT_SECRET을 변경하세요
```

### 3. 데이터베이스 초기화
```bash
npm run init-db
```

### 4. 서버 실행
```bash
# 개발 모드 (nodemon)
npm run dev

# 프로덕션 모드
npm start
```

## 📊 데이터베이스 구조

### Users 테이블
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Cart Items 테이블
```sql
CREATE TABLE cart_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    product_name TEXT NOT NULL,
    product_price INTEGER NOT NULL,
    product_icon TEXT,
    quantity INTEGER DEFAULT 1,
    size TEXT,
    color TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);
```

### Wishlist Items 테이블
```sql
CREATE TABLE wishlist_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    product_name TEXT NOT NULL,
    product_price INTEGER NOT NULL,
    product_icon TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    UNIQUE(user_id, product_name)
);
```

## 🔗 API 엔드포인트

### 인증 (Auth)
- `POST /api/auth/signup` - 회원가입
- `POST /api/auth/login` - 로그인
- `GET /api/auth/me` - 사용자 정보 조회 (인증 필요)

### 장바구니 (Cart)
- `GET /api/cart` - 장바구니 조회 (인증 필요)
- `POST /api/cart/add` - 장바구니에 상품 추가 (인증 필요)
- `PUT /api/cart/update/:itemId` - 장바구니 상품 수량 변경 (인증 필요)
- `DELETE /api/cart/remove/:itemId` - 장바구니에서 상품 제거 (인증 필요)
- `DELETE /api/cart/clear` - 장바구니 비우기 (인증 필요)

### 관심상품 (Wishlist)
- `GET /api/wishlist` - 관심상품 조회 (인증 필요)
- `POST /api/wishlist/add` - 관심상품에 추가 (인증 필요)
- `DELETE /api/wishlist/remove/:itemId` - 관심상품에서 제거 (인증 필요)
- `DELETE /api/wishlist/remove-by-name` - 상품명으로 관심상품에서 제거 (인증 필요)
- `DELETE /api/wishlist/clear` - 관심상품 모두 삭제 (인증 필요)

### 기타
- `GET /api/health` - 서버 상태 확인

## 🔐 인증

JWT (JSON Web Token)를 사용하여 인증을 구현합니다.

### 헤더 형식
```
Authorization: Bearer <your-jwt-token>
```

### 토큰 만료 시간
기본적으로 24시간으로 설정되어 있습니다.

## 🛡️ 보안 기능

- **Helmet**: 보안 헤더 설정
- **CORS**: Cross-Origin Resource Sharing 설정
- **Rate Limiting**: API 요청 제한
- **Password Hashing**: bcrypt를 사용한 비밀번호 해시화
- **Input Validation**: 입력 데이터 검증

## 📝 사용 예시

### 회원가입
```javascript
const response = await fetch('/api/auth/signup', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({
        name: '홍길동',
        email: 'hong@example.com',
        password: 'password123'
    })
});
```

### 로그인
```javascript
const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({
        email: 'hong@example.com',
        password: 'password123'
    })
});

const data = await response.json();
const token = data.token; // JWT 토큰 저장
```

### 장바구니 조회
```javascript
const response = await fetch('/api/cart', {
    headers: {
        'Authorization': `Bearer ${token}`
    }
});
```

## 🚧 개발 중 기능

- [ ] 주문 관리
- [ ] 상품 관리
- [ ] 카테고리 관리
- [ ] 리뷰 시스템
- [ ] 결제 시스템

## 📞 문의

문제가 있거나 질문이 있으시면 이슈를 생성해주세요. 
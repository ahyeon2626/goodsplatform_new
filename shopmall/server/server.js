import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';

// 라우트 import
import authRoutes from './routes/auth.js';
import cartRoutes from './routes/cart.js';
import wishlistRoutes from './routes/wishlist.js';
import productsRoutes from './routes/products.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// 보안 미들웨어
app.use(helmet({
    crossOriginEmbedderPolicy: false
}));

// CORS 설정
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:5173', 'http://127.0.0.1:5500', 'http://localhost:8000', 'https://dev.dcarecloud.com', 'http://203.247.33.184:8000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    exposedHeaders: ['Content-Length', 'X-Foo', 'X-Bar']
}));

// 요청 제한 (개발 환경에서는 완화)
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15분
    max: process.env.NODE_ENV === 'development' ? 1000 : 100, // 개발: 1000번, 프로덕션: 100번
    message: { error: '너무 많은 요청입니다. 잠시 후 다시 시도해주세요.' }
});
app.use(limiter);

// 바디 파서
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 정적 파일 서빙 (업로드된 이미지)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API 라우트
app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/products', productsRoutes);

// 헬스 체크
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV 
    });
});

// 404 에러 핸들링
app.use('*', (req, res) => {
    res.status(404).json({ error: '요청한 리소스를 찾을 수 없습니다.' });
});

// 전역 에러 핸들링
app.use((err, req, res, next) => {
    console.error('서버 오류:', err.stack);
    res.status(500).json({ error: '서버 내부 오류가 발생했습니다.' });
});

// 서버 시작 - 모든 인터페이스에서 접근 가능하도록 설정
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 서버가 포트 ${PORT}에서 실행 중입니다.`);
    console.log(`📍 API 주소: http://localhost:${PORT}/api`);
    console.log(`🏥 헬스 체크: http://localhost:${PORT}/api/health`);
    
    if (process.env.NODE_ENV === 'development') {
        console.log('\n📋 사용 가능한 API 엔드포인트:');
        console.log('  POST /api/auth/signup     - 회원가입');
        console.log('  POST /api/auth/login      - 로그인');
        console.log('  GET  /api/auth/me         - 사용자 정보');
        console.log('  DELETE /api/auth/delete   - 계정 삭제');
        console.log('  GET  /api/cart            - 장바구니 조회');
        console.log('  POST /api/cart/add        - 장바구니 추가');
        console.log('  GET  /api/wishlist        - 관심상품 조회');
        console.log('  POST /api/wishlist/add    - 관심상품 추가');
        console.log('  POST /api/products/upload - 상품 등록');
        console.log('  POST /api/products/image  - 이미지 업로드');
        console.log('');
    }
}); 
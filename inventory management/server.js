const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const { initializeDatabase, dbFunctions } = require('./database');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'jungbu-chemical-secret-key-2024';

// 미들웨어 설정
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// 데이터베이스 초기화
initializeDatabase().catch(console.error);

// JWT 토큰 검증 미들웨어
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.sendStatus(401);
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.sendStatus(403);
        }
        req.user = user;
        next();
    });
};

// 라우트 설정

// 홈페이지
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// API 라우트

// 회원가입
app.post('/api/register', async (req, res) => {
    try {
        const { name, email, phone, company, password } = req.body;

        // 입력 데이터 검증
        if (!name || !email || !phone || !password) {
            return res.status(400).json({ 
                success: false, 
                message: '필수 정보를 모두 입력해주세요.' 
            });
        }

        // 이메일 중복 확인
        const existingUser = await dbFunctions.getUserByEmail(email);
        if (existingUser) {
            return res.status(400).json({ 
                success: false, 
                message: '이미 등록된 이메일입니다.' 
            });
        }

        // 비밀번호 해시화
        const hashedPassword = await bcrypt.hash(password, 10);

        // 새 사용자 생성
        const userData = {
            name,
            email,
            phone,
            company: company || '',
            password: hashedPassword
        };

        const newUser = await dbFunctions.createUser(userData);

        res.status(201).json({
            success: true,
            message: '회원가입이 완료되었습니다.',
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                company: newUser.company
            }
        });
    } catch (error) {
        console.error('회원가입 오류:', error);
        res.status(500).json({ 
            success: false, 
            message: '서버 오류가 발생했습니다.' 
        });
    }
});

// 로그인
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // 입력 데이터 검증
        if (!email || !password) {
            return res.status(400).json({ 
                success: false, 
                message: '이메일과 비밀번호를 입력해주세요.' 
            });
        }

        // 사용자 찾기
        const user = await dbFunctions.getUserByEmail(email);
        if (!user) {
            return res.status(401).json({ 
                success: false, 
                message: '이메일 또는 비밀번호가 올바르지 않습니다.' 
            });
        }

        // 비밀번호 확인
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ 
                success: false, 
                message: '이메일 또는 비밀번호가 올바르지 않습니다.' 
            });
        }

        // JWT 토큰 생성
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            success: true,
            message: '로그인에 성공했습니다.',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                company: user.company
            }
        });
    } catch (error) {
        console.error('로그인 오류:', error);
        res.status(500).json({ 
            success: false, 
            message: '서버 오류가 발생했습니다.' 
        });
    }
});

// 제품 목록 조회
app.get('/api/products', async (req, res) => {
    try {
        const products = await dbFunctions.getAllProducts();
        res.json({
            success: true,
            products: products
        });
    } catch (error) {
        console.error('제품 목록 조회 오류:', error);
        res.status(500).json({ 
            success: false, 
            message: '서버 오류가 발생했습니다.' 
        });
    }
});

// 특정 제품 조회
app.get('/api/products/:id', async (req, res) => {
    try {
        const product = await dbFunctions.getProductById(req.params.id);
        
        if (!product) {
            return res.status(404).json({ 
                success: false, 
                message: '제품을 찾을 수 없습니다.' 
            });
        }

        res.json({
            success: true,
            product: product
        });
    } catch (error) {
        console.error('제품 조회 오류:', error);
        res.status(500).json({ 
            success: false, 
            message: '서버 오류가 발생했습니다.' 
        });
    }
});

// 주문 생성 (인증 필요)
app.post('/api/orders', authenticateToken, async (req, res) => {
    try {
        const { items, totalAmount, shippingAddress } = req.body;
        const userId = req.user.userId;

        // 재고 확인
        for (let item of items) {
            const product = await dbFunctions.getProductById(item.productId);
            if (!product) {
                return res.status(400).json({ 
                    success: false, 
                    message: `제품 ${item.productId}을(를) 찾을 수 없습니다.` 
                });
            }
            if (product.stock < item.quantity) {
                return res.status(400).json({ 
                    success: false, 
                    message: `${product.name}의 재고가 부족합니다.` 
                });
            }
        }

        // 주문 생성
        const orderData = {
            userId: userId,
            items: items,
            totalAmount: totalAmount,
            shippingAddress: shippingAddress
        };

        const newOrder = await dbFunctions.createOrder(orderData);

        // 재고 업데이트
        for (let item of items) {
            const product = await dbFunctions.getProductById(item.productId);
            const newStock = product.stock - item.quantity;
            await dbFunctions.updateProductStock(item.productId, newStock);
        }

        res.status(201).json({
            success: true,
            message: '주문이 성공적으로 생성되었습니다.',
            order: newOrder
        });
    } catch (error) {
        console.error('주문 생성 오류:', error);
        res.status(500).json({ 
            success: false, 
            message: '서버 오류가 발생했습니다.' 
        });
    }
});

// 사용자 주문 내역 조회 (인증 필요)
app.get('/api/orders', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const userOrders = await dbFunctions.getOrdersByUserId(userId);

        res.json({
            success: true,
            orders: userOrders
        });
    } catch (error) {
        console.error('주문 내역 조회 오류:', error);
        res.status(500).json({ 
            success: false, 
            message: '서버 오류가 발생했습니다.' 
        });
    }
});

// 회사 정보 API
app.get('/api/company-info', (req, res) => {
    res.json({
        success: true,
        company: {
            name: '(주)중부화학',
            description: '검정비닐봉지 전문 제조 및 판매',
            phone: '02-1234-5678',
            email: 'info@jungbu-chemical.co.kr',
            address: '서울특별시 강남구 테헤란로 123',
            businessNumber: '123-45-67890',
            ceo: '홍길동',
            workingHours: '평일 09:00-18:00'
        }
    });
});

// 관리자 대시보드 (간단한 통계)
app.get('/api/admin/stats', authenticateToken, async (req, res) => {
    try {
        // 실제로는 관리자 권한 확인이 필요
        const totalUsers = await dbFunctions.getUserCount();
        const totalOrders = await dbFunctions.getOrderCount();
        const totalRevenue = await dbFunctions.getTotalRevenue();
        const products = await dbFunctions.getAllProducts();
        
        const productStats = products.map(product => ({
            name: product.name,
            stock: product.stock,
            sold: 1000 - product.stock // 초기 재고에서 현재 재고를 뺀 값
        }));

        const stats = {
            totalUsers,
            totalOrders,
            totalRevenue,
            productStats
        };

        res.json({
            success: true,
            stats: stats
        });
    } catch (error) {
        console.error('통계 조회 오류:', error);
        res.status(500).json({ 
            success: false, 
            message: '서버 오류가 발생했습니다.' 
        });
    }
});

// 404 에러 처리
app.use((req, res) => {
    res.status(404).sendFile(path.join(__dirname, 'index.html'));
});

// 서버 시작
app.listen(PORT, () => {
    console.log(`🚀 (주)중부화학 웹사이트 서버가 포트 ${PORT}에서 실행 중입니다.`);
    console.log(`📱 웹사이트: http://localhost:${PORT}`);
    console.log(`🔧 API 엔드포인트: http://localhost:${PORT}/api`);
});

// 프로세스 종료 시 정리
process.on('SIGINT', () => {
    console.log('\n서버를 종료합니다...');
    process.exit(0);
});

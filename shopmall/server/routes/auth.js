import express from 'express';
import bcrypt from 'bcrypt';
import rateLimit from 'express-rate-limit';
import { dbGet, dbRun } from '../database/db.js';
import { generateToken, authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// 회원가입/로그인 요청 제한 (개발 환경에서는 완화)
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15분
    max: process.env.NODE_ENV === 'development' ? 100 : 5, // 개발: 100번, 프로덕션: 5번
    message: { error: '너무 많은 요청입니다. 15분 후에 다시 시도해주세요.' }
});

// 회원가입
router.post('/signup', authLimiter, async (req, res) => {
    try {
        const { name, email, password, userType } = req.body;

        // 입력 검증
        if (!name || !email || !password) {
            return res.status(400).json({ error: '모든 필드를 입력해주세요.' });
        }

        // 사용자 유형 검증
        if (!userType || !['buyer', 'seller'].includes(userType)) {
            return res.status(400).json({ error: '사용자 유형을 올바르게 선택해주세요.' });
        }

        if (password.length < 6) {
            return res.status(400).json({ error: '비밀번호는 최소 6자 이상이어야 합니다.' });
        }

        // 이메일 중복 확인
        const existingUser = await dbGet('SELECT id FROM users WHERE email = ?', [email]);
        if (existingUser) {
            return res.status(409).json({ error: '이미 존재하는 이메일입니다.' });
        }

        // 비밀번호 해시화
        const hashedPassword = await bcrypt.hash(password, 10);

        // 사용자 생성
        const result = await dbRun(
            'INSERT INTO users (name, email, password, user_type) VALUES (?, ?, ?, ?)',
            [name, email, hashedPassword, userType]
        );

        res.status(201).json({
            message: '회원가입이 완료되었습니다.',
            user: {
                id: result.id,
                name,
                email,
                userType
            }
        });

    } catch (error) {
        console.error('회원가입 오류:', error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

// 로그인
router.post('/login', authLimiter, async (req, res) => {
    try {
        const { email, password } = req.body;

        // 입력 검증
        if (!email || !password) {
            return res.status(400).json({ error: '이메일과 비밀번호를 입력해주세요.' });
        }

        // 사용자 확인
        const user = await dbGet('SELECT * FROM users WHERE email = ?', [email]);
        if (!user) {
            return res.status(401).json({ error: '이메일 또는 비밀번호가 잘못되었습니다.' });
        }

        // 비밀번호 확인
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({ error: '이메일 또는 비밀번호가 잘못되었습니다.' });
        }

        // JWT 토큰 생성
        const token = generateToken(user.id, user.email);

        res.json({
            message: '로그인 성공',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                userType: user.user_type
            }
        });

    } catch (error) {
        console.error('로그인 오류:', error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

// 사용자 정보 조회
router.get('/me', authenticateToken, async (req, res) => {
    try {
        const user = await dbGet(
            'SELECT id, name, email, user_type, created_at FROM users WHERE id = ?',
            [req.user.userId]
        );

        if (!user) {
            return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
        }

        res.json({ 
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                userType: user.user_type,
                created_at: user.created_at
            }
        });

    } catch (error) {
        console.error('사용자 정보 조회 오류:', error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

// 계정 삭제
router.delete('/delete', authenticateToken, async (req, res) => {
    try {
        const { password } = req.body;

        // 비밀번호 확인을 위해 사용자 정보 조회
        const user = await dbGet('SELECT * FROM users WHERE id = ?', [req.user.userId]);
        if (!user) {
            return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
        }

        // 비밀번호 확인 (보안을 위해)
        if (password) {
            const isValidPassword = await bcrypt.compare(password, user.password);
            if (!isValidPassword) {
                return res.status(401).json({ error: '비밀번호가 올바르지 않습니다.' });
            }
        }

        // 사용자 삭제 (CASCADE로 연관 데이터도 자동 삭제됨)
        const result = await dbRun('DELETE FROM users WHERE id = ?', [req.user.userId]);

        if (result.changes === 0) {
            return res.status(404).json({ error: '삭제할 사용자를 찾을 수 없습니다.' });
        }

        res.json({ 
            message: '계정이 성공적으로 삭제되었습니다.',
            deletedUser: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error('계정 삭제 오류:', error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

export default router; 
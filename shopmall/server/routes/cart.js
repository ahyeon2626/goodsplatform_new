import express from 'express';
import { dbAll, dbRun, dbGet } from '../database/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// 장바구니 조회
router.get('/', authenticateToken, async (req, res) => {
    try {
        const cartItems = await dbAll(
            'SELECT * FROM cart_items WHERE user_id = ? ORDER BY created_at DESC',
            [req.user.userId]
        );

        res.json({ cartItems });

    } catch (error) {
        console.error('장바구니 조회 오류:', error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

// 장바구니에 상품 추가
router.post('/add', authenticateToken, async (req, res) => {
    try {
        const { 
            productName, 
            productPrice, 
            productIcon, 
            productImageBase64 = null,
            productImageUrl = null,
            quantity = 1, 
            size = null, 
            color = null 
        } = req.body;

        if (!productName || !productPrice) {
            return res.status(400).json({ error: '상품명과 가격은 필수입니다.' });
        }

        // 동일한 상품이 이미 있는지 확인
        const existingItem = await dbGet(
            'SELECT * FROM cart_items WHERE user_id = ? AND product_name = ? AND size = ? AND color = ?',
            [req.user.userId, productName, size, color]
        );

        if (existingItem) {
            // 기존 아이템 수량 업데이트
            await dbRun(
                'UPDATE cart_items SET quantity = quantity + ? WHERE id = ?',
                [quantity, existingItem.id]
            );
            
            res.json({ message: '장바구니 상품 수량이 업데이트되었습니다.' });
        } else {
            // 새 아이템 추가 (이미지 정보 포함)
            const result = await dbRun(
                'INSERT INTO cart_items (user_id, product_name, product_price, product_icon, product_imageBase64, product_imageUrl, quantity, size, color) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [req.user.userId, productName, productPrice, productIcon, productImageBase64, productImageUrl, quantity, size, color]
            );

            res.status(201).json({ 
                message: '상품이 장바구니에 추가되었습니다.',
                itemId: result.id
            });
        }

    } catch (error) {
        console.error('장바구니 추가 오류:', error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

// 장바구니 상품 수량 변경
router.put('/update/:itemId', authenticateToken, async (req, res) => {
    try {
        const { itemId } = req.params;
        const { quantity } = req.body;

        if (!quantity || quantity < 1) {
            return res.status(400).json({ error: '올바른 수량을 입력해주세요.' });
        }

        // 해당 사용자의 상품인지 확인
        const item = await dbGet(
            'SELECT * FROM cart_items WHERE id = ? AND user_id = ?',
            [itemId, req.user.userId]
        );

        if (!item) {
            return res.status(404).json({ error: '장바구니 상품을 찾을 수 없습니다.' });
        }

        await dbRun(
            'UPDATE cart_items SET quantity = ? WHERE id = ?',
            [quantity, itemId]
        );

        res.json({ message: '수량이 업데이트되었습니다.' });

    } catch (error) {
        console.error('장바구니 업데이트 오류:', error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

// 장바구니에서 상품 제거
router.delete('/remove/:itemId', authenticateToken, async (req, res) => {
    try {
        const { itemId } = req.params;

        // 해당 사용자의 상품인지 확인
        const item = await dbGet(
            'SELECT * FROM cart_items WHERE id = ? AND user_id = ?',
            [itemId, req.user.userId]
        );

        if (!item) {
            return res.status(404).json({ error: '장바구니 상품을 찾을 수 없습니다.' });
        }

        await dbRun('DELETE FROM cart_items WHERE id = ?', [itemId]);

        res.json({ message: '상품이 장바구니에서 제거되었습니다.' });

    } catch (error) {
        console.error('장바구니 제거 오류:', error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

// 장바구니 비우기
router.delete('/clear', authenticateToken, async (req, res) => {
    try {
        await dbRun('DELETE FROM cart_items WHERE user_id = ?', [req.user.userId]);

        res.json({ message: '장바구니가 비워졌습니다.' });

    } catch (error) {
        console.error('장바구니 비우기 오류:', error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

export default router; 
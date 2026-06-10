import express from 'express';
import { dbAll, dbRun, dbGet } from '../database/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// 관심상품 조회
router.get('/', authenticateToken, async (req, res) => {
    try {
        const wishlistItems = await dbAll(
            'SELECT * FROM wishlist_items WHERE user_id = ? ORDER BY created_at DESC',
            [req.user.userId]
        );

        res.json({ wishlistItems });

    } catch (error) {
        console.error('관심상품 조회 오류:', error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

// 관심상품에 추가
router.post('/add', authenticateToken, async (req, res) => {
    try {
        const { 
            productName, 
            productPrice, 
            productIcon,
            productImageBase64 = null,
            productImageUrl = null
        } = req.body;

        if (!productName || !productPrice) {
            return res.status(400).json({ error: '상품명과 가격은 필수입니다.' });
        }

        // 이미 관심상품에 있는지 확인
        const existingItem = await dbGet(
            'SELECT * FROM wishlist_items WHERE user_id = ? AND product_name = ?',
            [req.user.userId, productName]
        );

        if (existingItem) {
            return res.status(409).json({ error: '이미 관심상품에 추가된 상품입니다.' });
        }

        const result = await dbRun(
            'INSERT INTO wishlist_items (user_id, product_name, product_price, product_icon, product_imageBase64, product_imageUrl) VALUES (?, ?, ?, ?, ?, ?)',
            [req.user.userId, productName, productPrice, productIcon, productImageBase64, productImageUrl]
        );

        res.status(201).json({ 
            message: '관심상품에 추가되었습니다.',
            itemId: result.id
        });

    } catch (error) {
        console.error('관심상품 추가 오류:', error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

// 관심상품에서 제거
router.delete('/remove/:itemId', authenticateToken, async (req, res) => {
    try {
        const { itemId } = req.params;

        // 해당 사용자의 상품인지 확인
        const item = await dbGet(
            'SELECT * FROM wishlist_items WHERE id = ? AND user_id = ?',
            [itemId, req.user.userId]
        );

        if (!item) {
            return res.status(404).json({ error: '관심상품을 찾을 수 없습니다.' });
        }

        await dbRun('DELETE FROM wishlist_items WHERE id = ?', [itemId]);

        res.json({ message: '관심상품에서 제거되었습니다.' });

    } catch (error) {
        console.error('관심상품 제거 오류:', error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

// 상품명으로 관심상품에서 제거 (토글 기능용)
router.delete('/remove-by-name', authenticateToken, async (req, res) => {
    try {
        const { productName } = req.body;

        if (!productName) {
            return res.status(400).json({ error: '상품명이 필요합니다.' });
        }

        const result = await dbRun(
            'DELETE FROM wishlist_items WHERE user_id = ? AND product_name = ?',
            [req.user.userId, productName]
        );

        if (result.changes === 0) {
            return res.status(404).json({ error: '관심상품을 찾을 수 없습니다.' });
        }

        res.json({ message: '관심상품에서 제거되었습니다.' });

    } catch (error) {
        console.error('관심상품 제거 오류:', error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

// 관심상품 모두 삭제
router.delete('/clear', authenticateToken, async (req, res) => {
    try {
        await dbRun('DELETE FROM wishlist_items WHERE user_id = ?', [req.user.userId]);

        res.json({ message: '모든 관심상품이 삭제되었습니다.' });

    } catch (error) {
        console.error('관심상품 모두 삭제 오류:', error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

export default router; 
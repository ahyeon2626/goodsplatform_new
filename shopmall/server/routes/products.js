import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { authenticateToken } from '../middleware/auth.js';
import { dbGet, dbRun, dbAll } from '../database/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Multer 설정 - 이미지 업로드
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '../uploads'));
    },
    filename: function (req, file, cb) {
        // 고유한 파일명 생성 (타임스탬프 + 랜덤 숫자)
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'product-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// 파일 필터 - 이미지만 허용
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('이미지 파일만 업로드 가능합니다.'), false);
    }
};

const upload = multer({ 
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB 제한
    }
});

// 이미지 업로드 API
router.post('/image', authenticateToken, upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: '이미지 파일이 없습니다.' });
        }

        const imageUrl = `/uploads/${req.file.filename}`;
        
        res.json({
            success: true,
            message: '이미지 업로드 성공',
            imageUrl: imageUrl,
            originalName: req.file.originalname,
            size: req.file.size
        });
    } catch (error) {
        console.error('이미지 업로드 오류:', error);
        res.status(500).json({ error: '이미지 업로드에 실패했습니다.' });
    }
});

// 상품 등록 API (다중 이미지 포함)
router.post('/add', authenticateToken, upload.any(), async (req, res) => {
    try {
        const { name, category, icon, price, originalPrice, badge, rating, description, features, imageCount } = req.body;
        
        // 필수 필드 검증
        if (!name || !category || !price) {
            return res.status(400).json({ error: '필수 정보가 누락되었습니다.' });
        }

        // 다중 이미지 처리
        let imageUrl = null;
        let imageBase64 = null;
        let additionalImages = [];
        
        if (req.files && req.files.length > 0) {
            // 첫 번째 이미지를 메인 이미지로 설정
            const mainImage = req.files[0];
            imageUrl = `/uploads/${mainImage.filename}`;
            
            // Mixed Content 문제 해결을 위해 Base64 인코딩
            try {
                const imageBuffer = fs.readFileSync(mainImage.path);
                const base64Image = imageBuffer.toString('base64');
                const mimeType = mainImage.mimetype;
                imageBase64 = `data:${mimeType};base64,${base64Image}`;
            } catch (error) {
                console.error('Base64 인코딩 오류:', error);
            }
            
            // 추가 이미지들 처리
            for (let i = 1; i < req.files.length; i++) {
                const file = req.files[i];
                const additionalImageUrl = `/uploads/${file.filename}`;
                
                try {
                    const imageBuffer = fs.readFileSync(file.path);
                    const base64Image = imageBuffer.toString('base64');
                    const mimeType = file.mimetype;
                    const additionalImageBase64 = `data:${mimeType};base64,${base64Image}`;
                    
                    additionalImages.push({
                        imageUrl: additionalImageUrl,
                        imageBase64: additionalImageBase64
                    });
                } catch (error) {
                    console.error('추가 이미지 Base64 인코딩 오류:', error);
                    additionalImages.push({
                        imageUrl: additionalImageUrl,
                        imageBase64: null
                    });
                }
            }
        }

        // 데이터베이스에 상품 저장
        const featuresJson = features ? JSON.stringify(features.split(',').map(f => f.trim()).filter(f => f)) : JSON.stringify([]);
        const additionalImagesJson = JSON.stringify(additionalImages);
        
        const result = await dbRun(
            `INSERT INTO products (
                name, category, icon, price, original_price, badge, rating, 
                description, features, image_url, image_base64, additional_images, created_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                name,
                category,
                icon || '📦',
                parseInt(price),
                parseInt(originalPrice) || parseInt(price),
                badge || 'NEW',
                rating || '⭐⭐⭐⭐⭐',
                description || `${name}에 대한 상품 정보입니다.`,
                featuresJson,
                imageUrl,
                imageBase64,
                additionalImagesJson,
                req.user.userId
            ]
        );

        // 저장된 상품 정보 다시 조회
        const savedProduct = await dbGet('SELECT * FROM products WHERE id = ?', [result.id]);
        
        // 프론트엔드 형태로 변환
        const productData = {
            id: savedProduct.id,
            name: savedProduct.name,
            category: savedProduct.category,
            icon: savedProduct.icon,
            price: savedProduct.price,
            originalPrice: savedProduct.original_price,
            badge: savedProduct.badge,
            rating: savedProduct.rating,
            reviews: savedProduct.reviews,
            description: savedProduct.description,
            features: JSON.parse(savedProduct.features || '[]'),
            imageUrl: savedProduct.image_url,
            imageBase64: savedProduct.image_base64,
            images: JSON.parse(savedProduct.additional_images || '[]'),
            shipping: savedProduct.shipping,
            delivery: savedProduct.delivery,
            createdBy: savedProduct.created_by,
            createdAt: savedProduct.created_at
        };

        res.json({
            success: true,
            message: '상품이 성공적으로 등록되었습니다.',
            product: productData
        });

    } catch (error) {
        console.error('상품 등록 오류:', error);
        res.status(500).json({ error: '상품 등록에 실패했습니다.' });
    }
});

// 상품 목록 조회 API
router.get('/list', async (req, res) => {
    try {
        const { category } = req.query;
        
        let sql = 'SELECT * FROM products';
        let params = [];
        
        if (category) {
            sql += ' WHERE category = ?';
            params.push(category);
        }
        
        sql += ' ORDER BY created_at DESC';
        
        const products = await dbAll(sql, params);
        
        // 프론트엔드 형태로 변환
        const formattedProducts = products.map(product => ({
            id: product.id,
            name: product.name,
            category: product.category,
            icon: product.icon,
            price: product.price,
            originalPrice: product.original_price,
            badge: product.badge,
            rating: product.rating,
            reviews: product.reviews,
            description: product.description,
            features: JSON.parse(product.features || '[]'),
            imageUrl: product.image_url,
            imageBase64: product.image_base64,
            images: JSON.parse(product.additional_images || '[]'),
            shipping: product.shipping,
            delivery: product.delivery,
            createdBy: product.created_by,
            createdAt: product.created_at
        }));
        
        res.json({
            success: true,
            products: formattedProducts,
            count: formattedProducts.length
        });
        
    } catch (error) {
        console.error('상품 목록 조회 오류:', error);
        res.status(500).json({ error: '상품 목록을 불러오는데 실패했습니다.' });
    }
});

// 카테고리별 상품 개수 조회 API
router.get('/categories', async (req, res) => {
    try {
        const categories = await dbAll(`
            SELECT category, COUNT(*) as count 
            FROM products 
            GROUP BY category 
            ORDER BY count DESC
        `);
        
        res.json({
            success: true,
            categories: categories
        });
        
    } catch (error) {
        console.error('카테고리 조회 오류:', error);
        res.status(500).json({ error: '카테고리 정보를 불러오는데 실패했습니다.' });
    }
});

// 상품 삭제 API
router.delete('/delete/:id', authenticateToken, async (req, res) => {
    try {
        const productId = req.params.id;
        
        // 상품 존재 여부 확인
        const product = await dbGet('SELECT * FROM products WHERE id = ?', [productId]);
        if (!product) {
            return res.status(404).json({ error: '상품을 찾을 수 없습니다.' });
        }
        
        // 상품 소유자 확인 (본인이 등록한 상품만 삭제 가능)
        if (product.created_by !== req.user.userId) {
            return res.status(403).json({ error: '본인이 등록한 상품만 삭제할 수 있습니다.' });
        }
        
        // 상품 삭제
        const result = await dbRun('DELETE FROM products WHERE id = ?', [productId]);
        
        if (result.changes === 0) {
            return res.status(404).json({ error: '삭제할 상품을 찾을 수 없습니다.' });
        }
        
        // 이미지 파일도 삭제 (있는 경우)
        if (product.image_url) {
            try {
                const imagePath = path.join(__dirname, '..', product.image_url);
                if (fs.existsSync(imagePath)) {
                    fs.unlinkSync(imagePath);
                }
            } catch (error) {
                console.error('이미지 파일 삭제 오류:', error);
                // 이미지 삭제 실패해도 상품 삭제는 성공으로 처리
            }
        }
        
        res.json({
            success: true,
            message: '상품이 성공적으로 삭제되었습니다.',
            deletedProduct: {
                id: product.id,
                name: product.name,
                category: product.category
            }
        });
        
    } catch (error) {
        console.error('상품 삭제 오류:', error);
        res.status(500).json({ error: '상품 삭제에 실패했습니다.' });
    }
});

export default router; 
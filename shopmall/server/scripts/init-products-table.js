import { dbRun } from '../database/db.js';

async function initProductsTable() {
    try {
        console.log('📦 products 테이블 초기화 중...');
        
        // products 테이블 생성
        await dbRun(`
            CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                category TEXT NOT NULL,
                icon TEXT DEFAULT '📦',
                price INTEGER NOT NULL,
                original_price INTEGER,
                badge TEXT DEFAULT 'NEW',
                rating TEXT DEFAULT '⭐⭐⭐⭐⭐',
                reviews TEXT DEFAULT '0.0 (0)',
                description TEXT,
                features TEXT,
                image_url TEXT,
                image_base64 TEXT,
                shipping TEXT DEFAULT '무료배송',
                delivery TEXT DEFAULT '1-2일 내 배송',
                created_by INTEGER,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
            )
        `);
        
        // 인덱스 생성
        await dbRun('CREATE INDEX IF NOT EXISTS idx_products_category ON products(category)');
        await dbRun('CREATE INDEX IF NOT EXISTS idx_products_created_by ON products(created_by)');
        await dbRun('CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at)');
        
        console.log('✅ products 테이블이 성공적으로 생성되었습니다.');
        
    } catch (error) {
        console.error('❌ products 테이블 생성 실패:', error);
    }
}

// 스크립트 직접 실행 시
if (import.meta.url === `file://${process.argv[1]}`) {
    initProductsTable();
}

export default initProductsTable; 
-- 상품 테이블 생성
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
    features TEXT, -- JSON 형태로 저장
    image_url TEXT,
    image_base64 TEXT, -- Mixed Content 문제 해결용
    shipping TEXT DEFAULT '무료배송',
    delivery TEXT DEFAULT '1-2일 내 배송',
    created_by INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

-- 인덱스 생성
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_created_by ON products(created_by);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at); 
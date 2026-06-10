import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 데이터베이스 디렉토리 생성
const dbDir = join(__dirname, '../database');
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = join(dbDir, 'shopmall.db');

// 기존 데이터베이스 파일 삭제 (초기화)
if (fs.existsSync(dbPath)) {
    fs.unlinkSync(dbPath);
    console.log('🗑️  기존 데이터베이스 파일을 삭제했습니다.');
}

const db = new sqlite3.Database(dbPath);

console.log('📊 데이터베이스 초기화를 시작합니다...');

// 사용자 테이블 생성
db.serialize(() => {
    // 사용자 테이블
    db.run(`
        CREATE TABLE users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            user_type TEXT DEFAULT 'buyer' CHECK(user_type IN ('buyer', 'seller')),
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) {
            console.error('❌ users 테이블 생성 실패:', err.message);
        } else {
            console.log('✅ users 테이블이 생성되었습니다.');
        }
    });

    // 장바구니 테이블
    db.run(`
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
        )
    `, (err) => {
        if (err) {
            console.error('❌ cart_items 테이블 생성 실패:', err.message);
        } else {
            console.log('✅ cart_items 테이블이 생성되었습니다.');
        }
    });

    // 관심상품 테이블
    db.run(`
        CREATE TABLE wishlist_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            product_name TEXT NOT NULL,
            product_price INTEGER NOT NULL,
            product_icon TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
            UNIQUE(user_id, product_name)
        )
    `, (err) => {
        if (err) {
            console.error('❌ wishlist_items 테이블 생성 실패:', err.message);
        } else {
            console.log('✅ wishlist_items 테이블이 생성되었습니다.');
        }
    });

    // 샘플 데이터 추가 (비동기 처리)
    (async () => {
        try {
            const bcrypt = await import('bcrypt');
            const hashedPassword = await bcrypt.hash('password123', 10);
            
            db.run(`
                INSERT INTO users (name, email, password, user_type) 
                VALUES (?, ?, ?, ?)
            `, ['테스트 사용자', 'test@example.com', hashedPassword, 'seller'], (err) => {
                if (err) {
                    console.error('❌ 샘플 사용자 추가 실패:', err.message);
                } else {
                    console.log('✅ 샘플 사용자가 추가되었습니다. (이메일: test@example.com, 비밀번호: password123)');
                }
            });
        } catch (error) {
            console.error('❌ 샘플 데이터 생성 오류:', error);
        }
    })();
});

db.close((err) => {
    if (err) {
        console.error('❌ 데이터베이스 연결 종료 실패:', err.message);
    } else {
        console.log('🎉 데이터베이스 초기화가 완료되었습니다!');
        console.log('📍 데이터베이스 위치:', dbPath);
    }
}); 
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// 데이터베이스 파일 경로
const DB_PATH = path.join(__dirname, 'jungbu_chemical.db');

// 데이터베이스 연결
const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        console.error('데이터베이스 연결 오류:', err.message);
    } else {
        console.log('✅ SQLite 데이터베이스에 연결되었습니다.');
    }
});

// 테이블 생성
const initializeDatabase = () => {
    return new Promise((resolve, reject) => {
        // 사용자 테이블 생성
        db.run(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                phone TEXT NOT NULL,
                company TEXT,
                password TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `, (err) => {
            if (err) {
                console.error('사용자 테이블 생성 오류:', err.message);
                reject(err);
                return;
            }
            console.log('✅ 사용자 테이블이 준비되었습니다.');
        });

        // 제품 테이블 생성
        db.run(`
            CREATE TABLE IF NOT EXISTS products (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                size TEXT NOT NULL,
                thickness TEXT NOT NULL,
                capacity TEXT NOT NULL,
                usage TEXT NOT NULL,
                price INTEGER NOT NULL,
                stock INTEGER NOT NULL DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `, (err) => {
            if (err) {
                console.error('제품 테이블 생성 오류:', err.message);
                reject(err);
                return;
            }
            console.log('✅ 제품 테이블이 준비되었습니다.');
        });

        // 주문 테이블 생성
        db.run(`
            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                items TEXT NOT NULL,
                total_amount INTEGER NOT NULL,
                shipping_address TEXT,
                status TEXT DEFAULT 'pending',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        `, (err) => {
            if (err) {
                console.error('주문 테이블 생성 오류:', err.message);
                reject(err);
                return;
            }
            console.log('✅ 주문 테이블이 준비되었습니다.');
        });

        // 초기 제품 데이터 삽입
        insertInitialProducts();
        
        resolve();
    });
};

// 초기 제품 데이터 삽입
const insertInitialProducts = () => {
    const products = [
        {
            id: 'small',
            name: '소형 검정비닐봉지',
            size: '20cm x 30cm',
            thickness: '0.03mm',
            capacity: '약 2-3kg',
            usage: '소형 쓰레기, 음식물 포장',
            price: 5000,
            stock: 1000
        },
        {
            id: 'medium',
            name: '중형 검정비닐봉지',
            size: '30cm x 40cm',
            thickness: '0.04mm',
            capacity: '약 5-7kg',
            usage: '일반 쓰레기, 의류 포장',
            price: 8000,
            stock: 800
        },
        {
            id: 'large',
            name: '대형 검정비닐봉지',
            size: '40cm x 50cm',
            thickness: '0.05mm',
            capacity: '약 10-15kg',
            usage: '대형 쓰레기, 이사 포장',
            price: 12000,
            stock: 600
        },
        {
            id: 'xlarge',
            name: '특대형 검정비닐봉지',
            size: '50cm x 70cm',
            thickness: '0.06mm',
            capacity: '약 20-25kg',
            usage: '산업용, 대용량 포장',
            price: 18000,
            stock: 400
        }
    ];

    const stmt = db.prepare(`
        INSERT OR IGNORE INTO products (id, name, size, thickness, capacity, usage, price, stock)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    products.forEach(product => {
        stmt.run([
            product.id,
            product.name,
            product.size,
            product.thickness,
            product.capacity,
            product.usage,
            product.price,
            product.stock
        ]);
    });

    stmt.finalize();
    console.log('✅ 초기 제품 데이터가 삽입되었습니다.');
};

// 데이터베이스 함수들
const dbFunctions = {
    // 사용자 관련 함수
    createUser: (userData) => {
        return new Promise((resolve, reject) => {
            const { name, email, phone, company, password } = userData;
            const stmt = db.prepare(`
                INSERT INTO users (name, email, phone, company, password)
                VALUES (?, ?, ?, ?, ?)
            `);
            
            stmt.run([name, email, phone, company || '', password], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve({ id: this.lastID, ...userData });
                }
            });
            
            stmt.finalize();
        });
    },

    getUserByEmail: (email) => {
        return new Promise((resolve, reject) => {
            db.get(
                'SELECT * FROM users WHERE email = ?',
                [email],
                (err, row) => {
                    if (err) {
                        reject(err);
                    } else {
                        resolve(row);
                    }
                }
            );
        });
    },

    getUserById: (id) => {
        return new Promise((resolve, reject) => {
            db.get(
                'SELECT * FROM users WHERE id = ?',
                [id],
                (err, row) => {
                    if (err) {
                        reject(err);
                    } else {
                        resolve(row);
                    }
                }
            );
        });
    },

    // 제품 관련 함수
    getAllProducts: () => {
        return new Promise((resolve, reject) => {
            db.all('SELECT * FROM products', (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    },

    getProductById: (id) => {
        return new Promise((resolve, reject) => {
            db.get(
                'SELECT * FROM products WHERE id = ?',
                [id],
                (err, row) => {
                    if (err) {
                        reject(err);
                    } else {
                        resolve(row);
                    }
                }
            );
        });
    },

    updateProductStock: (id, newStock) => {
        return new Promise((resolve, reject) => {
            db.run(
                'UPDATE products SET stock = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
                [newStock, id],
                function(err) {
                    if (err) {
                        reject(err);
                    } else {
                        resolve({ changes: this.changes });
                    }
                }
            );
        });
    },

    // 주문 관련 함수
    createOrder: (orderData) => {
        return new Promise((resolve, reject) => {
            const { userId, items, totalAmount, shippingAddress } = orderData;
            const stmt = db.prepare(`
                INSERT INTO orders (user_id, items, total_amount, shipping_address)
                VALUES (?, ?, ?, ?)
            `);
            
            stmt.run([userId, JSON.stringify(items), totalAmount, shippingAddress], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve({ id: this.lastID, ...orderData });
                }
            });
            
            stmt.finalize();
        });
    },

    getOrdersByUserId: (userId) => {
        return new Promise((resolve, reject) => {
            db.all(
                'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
                [userId],
                (err, rows) => {
                    if (err) {
                        reject(err);
                    } else {
                        // JSON 문자열을 객체로 변환
                        const orders = rows.map(order => ({
                            ...order,
                            items: JSON.parse(order.items)
                        }));
                        resolve(orders);
                    }
                }
            );
        });
    },

    getAllOrders: () => {
        return new Promise((resolve, reject) => {
            db.all(
                'SELECT * FROM orders ORDER BY created_at DESC',
                (err, rows) => {
                    if (err) {
                        reject(err);
                    } else {
                        const orders = rows.map(order => ({
                            ...order,
                            items: JSON.parse(order.items)
                        }));
                        resolve(orders);
                    }
                }
            );
        });
    },

    // 통계 함수
    getUserCount: () => {
        return new Promise((resolve, reject) => {
            db.get('SELECT COUNT(*) as count FROM users', (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row.count);
                }
            });
        });
    },

    getOrderCount: () => {
        return new Promise((resolve, reject) => {
            db.get('SELECT COUNT(*) as count FROM orders', (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row.count);
                }
            });
        });
    },

    getTotalRevenue: () => {
        return new Promise((resolve, reject) => {
            db.get('SELECT SUM(total_amount) as total FROM orders', (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row.total || 0);
                }
            });
        });
    }
};

module.exports = {
    db,
    initializeDatabase,
    dbFunctions
};

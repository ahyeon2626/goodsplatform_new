import { dbRun, dbGet } from '../database/db.js';

try {
    console.log('📊 데이터베이스에 additional_images 컬럼을 추가하는 중...');
    
    // 컬럼이 이미 있는지 확인
    try {
        await dbGet("SELECT additional_images FROM products LIMIT 1");
        console.log('✅ additional_images 컬럼이 이미 존재합니다.');
    } catch (error) {
        // 컬럼이 없으면 오류가 발생하므로 추가
        console.log('➕ additional_images 컬럼을 추가하는 중...');
        
        await dbRun("ALTER TABLE products ADD COLUMN additional_images TEXT DEFAULT '[]'");
        
        console.log('✅ additional_images 컬럼이 성공적으로 추가되었습니다.');
    }
    
    console.log('🎉 데이터베이스 마이그레이션이 완료되었습니다.');
    
} catch (error) {
    console.error('❌ 데이터베이스 오류:', error);
    process.exit(1);
} 
import { dbAll } from './database/db.js';

console.log('🔍 데이터베이스 사용자 목록 조회...');

try {
    const users = await dbAll('SELECT id, name, email, user_type, created_at FROM users ORDER BY id');
    
    if (users.length === 0) {
        console.log('❌ 사용자가 없습니다.');
    } else {
        console.log(`📊 총 ${users.length}명의 사용자가 있습니다:\n`);
        
        users.forEach((user, index) => {
            console.log(`${index + 1}. ID: ${user.id}`);
            console.log(`   이름: ${user.name}`);
            console.log(`   이메일: ${user.email}`);
            console.log(`   유형: ${user.user_type}`);
            console.log(`   생성일: ${user.created_at}`);
            console.log('');
        });
    }
    
    // 장바구니와 관심상품 정보도 확인
    const cartCount = await dbAll('SELECT user_id, COUNT(*) as count FROM cart_items GROUP BY user_id');
    const wishlistCount = await dbAll('SELECT user_id, COUNT(*) as count FROM wishlist_items GROUP BY user_id');
    
    console.log('🛒 장바구니 정보:');
    cartCount.forEach(item => {
        console.log(`   사용자 ID ${item.user_id}: ${item.count}개 상품`);
    });
    
    console.log('\n❤️ 관심상품 정보:');
    wishlistCount.forEach(item => {
        console.log(`   사용자 ID ${item.user_id}: ${item.count}개 상품`);
    });
    
} catch (error) {
    console.error('❌ 오류 발생:', error);
}

process.exit(0); 
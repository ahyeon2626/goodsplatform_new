/* ============================================
   common.js — 모든 페이지 공통 기능
   ▶ 헤더 상태 업데이트, 검색 등
============================================ */

/* ── 페이지 로드 시 공통 초기화 ── */
document.addEventListener('DOMContentLoaded', () => {
    updateAuthUI();
    updateCartCount();
});


/* ============================================
   로그인 상태에 따라 헤더 UI 변경
============================================ */
function updateAuthUI() {
    const token     = localStorage.getItem('access_token');
    const loginBtn  = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');

    if (!loginBtn) return;

    if (token) {
        loginBtn.textContent = '로그아웃';
        loginBtn.href = '#';
        loginBtn.onclick = (e) => { e.preventDefault(); logoutUser(); };
        if (registerBtn) registerBtn.style.display = 'none';
    }
}


/* ============================================
   장바구니 수량 배지 업데이트
============================================ */
async function updateCartCount() {
    const badge = document.getElementById('cartCount');
    if (!badge) return;

    const token = localStorage.getItem('access_token');
    if (!token) { badge.textContent = '0'; return; }

    try {
        const items = await fetchCart();
        const total = items.reduce((sum, item) => sum + (item.quantity || 1), 0);
        badge.textContent = total > 99 ? '99+' : total;
    } catch {
        badge.textContent = '0';
    }
}


/* ============================================
   검색 처리
============================================ */
function handleSearch() {
    const input = document.getElementById('searchInput');
    if (!input) return;
    const keyword = input.value.trim();
    if (!keyword) return;
    window.location.href = `pages/search.html?q=${encodeURIComponent(keyword)}`;
}


/* ============================================
   상품 카드 HTML 생성 (공통 — 재사용)
============================================ */
function createProductCard(product) {
    const originalPrice = product.original_price
        ? `<span class="product-original-price">${numberFormat(product.original_price)}원</span>`
        : '';
    const discountRate = product.discount_rate
        ? `<span class="product-discount">${product.discount_rate}%</span>`
        : '';
    const badge = product.badge
        ? `<span class="product-badge">${product.badge}</span>`
        : '';
    const image = product.image_url
        ? `<img src="${product.image_url}" alt="${product.name}" loading="lazy">`
        : `<div style="width:100%;height:100%;background:#eee;display:flex;align-items:center;justify-content:center;color:#aaa;font-size:12px;">이미지 준비 중</div>`;

    return `
        <div class="product-card" onclick="goToProduct('${product.id}')">
            <div class="product-img-wrap">
                ${badge}
                ${image}
                <button
                    class="wish-btn"
                    onclick="handleWish(event, '${product.id}', this)"
                    aria-label="위시리스트">♡</button>
            </div>
            <div class="product-region">${product.region || ''}</div>
            <div class="product-name">${product.name}</div>
            <div class="product-price-row">
                ${originalPrice}
                ${discountRate}
                <span class="product-price">${numberFormat(product.price)}원</span>
            </div>
        </div>
    `;
}

/* 상품 상세 페이지로 이동 */
function goToProduct(productId) {
    window.location.href = `pages/product-detail.html?id=${productId}`;
}

/* 위시리스트 토글 */
async function handleWish(event, productId, btn) {
    event.stopPropagation();
    const token = localStorage.getItem('access_token');
    if (!token) { window.location.href = 'pages/login.html'; return; }

    try {
        const added = await toggleWishlist(productId);
        btn.textContent = added ? '♥' : '♡';
        btn.classList.toggle('active', added);
    } catch (err) {
        console.error('위시리스트 오류:', err);
    }
}

/* 숫자 포맷 (천 단위 콤마) */
function numberFormat(n) {
    return Number(n).toLocaleString('ko-KR');
}

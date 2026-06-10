/* ============================================
   api.js — Supabase REST API 호출 함수 모음
   ▶ config.js 이후에 로드되어야 함
   ▶ 각 페이지의 JS 파일에서 이 함수들을 호출
============================================ */

/* ── 공통 헤더 ── */
function _getHeaders(withAuth = false) {
    const headers = {
        'apikey':       API_CONFIG.SUPABASE_ANON_KEY,
        'Content-Type': 'application/json',
    };
    if (withAuth) {
        const token = localStorage.getItem('access_token');
        if (token) headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
}

/* ── 기본 GET 요청 ── */
async function apiGet(endpoint, params = {}) {
    const url = new URL(API_CONFIG.SUPABASE_URL + endpoint);
    Object.entries(params).forEach(([k, v]) => url.searchParams.append(k, v));

    const res = await fetch(url.toString(), {
        method: 'GET',
        headers: _getHeaders(true),
    });

    if (!res.ok) throw new Error(`API 오류: ${res.status}`);
    return res.json();
}

/* ── 기본 POST 요청 ── */
async function apiPost(endpoint, body = {}) {
    const res = await fetch(API_CONFIG.SUPABASE_URL + endpoint, {
        method: 'POST',
        headers: { ..._getHeaders(true), 'Prefer': 'return=representation' },
        body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`API 오류: ${res.status}`);
    return res.json();
}

/* ── 기본 PATCH 요청 ── */
async function apiPatch(endpoint, params = {}, body = {}) {
    const url = new URL(API_CONFIG.SUPABASE_URL + endpoint);
    Object.entries(params).forEach(([k, v]) => url.searchParams.append(k, v));

    const res = await fetch(url.toString(), {
        method: 'PATCH',
        headers: { ..._getHeaders(true), 'Prefer': 'return=representation' },
        body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`API 오류: ${res.status}`);
    return res.json();
}

/* ── 기본 DELETE 요청 ── */
async function apiDelete(endpoint, params = {}) {
    const url = new URL(API_CONFIG.SUPABASE_URL + endpoint);
    Object.entries(params).forEach(([k, v]) => url.searchParams.append(k, v));

    const res = await fetch(url.toString(), {
        method: 'DELETE',
        headers: _getHeaders(true),
    });
    if (!res.ok) throw new Error(`API 오류: ${res.status}`);
    return res.ok;
}


/* ============================================
   상품 관련 API
============================================ */

/* 인기 상품 (조회수 or 판매량 내림차순, N개) */
async function fetchPopularProducts(limit = 6) {
    return apiGet(API_CONFIG.ENDPOINTS.PRODUCTS, {
        'is_hidden': 'eq.false',
        'order':     'view_count.desc',
        'limit':     limit,
        'select':    'id,name,price,original_price,discount_rate,image_url,region,badge',
    });
}

/* 특정 지역 상품 목록 */
async function fetchProductsByRegion(regionId, limit = API_CONFIG.PAGE_SIZE, offset = 0) {
    return apiGet(API_CONFIG.ENDPOINTS.PRODUCTS, {
        'region_id': `eq.${regionId}`,
        'is_hidden': 'eq.false',
        'order':     'created_at.desc',
        'limit':     limit,
        'offset':    offset,
    });
}

/* 특정 카테고리 상품 목록 */
async function fetchProductsByCategory(categoryId, limit = API_CONFIG.PAGE_SIZE, offset = 0) {
    return apiGet(API_CONFIG.ENDPOINTS.PRODUCTS, {
        'category_id': `eq.${categoryId}`,
        'is_hidden':   'eq.false',
        'order':       'created_at.desc',
        'limit':       limit,
        'offset':      offset,
    });
}

/* 상품 검색 */
async function searchProducts(keyword, limit = API_CONFIG.PAGE_SIZE) {
    return apiGet(API_CONFIG.ENDPOINTS.PRODUCTS, {
        'name':      `ilike.*${keyword}*`,
        'is_hidden': 'eq.false',
        'limit':     limit,
    });
}

/* 상품 상세 */
async function fetchProductDetail(productId) {
    const result = await apiGet(API_CONFIG.ENDPOINTS.PRODUCTS, {
        'id':     `eq.${productId}`,
        'limit':  1,
    });
    return result[0] || null;
}


/* ============================================
   지역 / 카테고리 API
============================================ */

async function fetchRegions() {
    return apiGet(API_CONFIG.ENDPOINTS.REGIONS, { 'order': 'sort_order.asc' });
}

async function fetchCategories() {
    return apiGet(API_CONFIG.ENDPOINTS.CATEGORIES, { 'order': 'sort_order.asc' });
}


/* ============================================
   배너 API
============================================ */

async function fetchBanners() {
    return apiGet(API_CONFIG.ENDPOINTS.BANNERS, {
        'is_active': 'eq.true',
        'order':     'sort_order.asc',
    });
}


/* ============================================
   장바구니 API
============================================ */

async function fetchCart() {
    return apiGet(API_CONFIG.ENDPOINTS.CART, {
        'select': '*,products(name,price,image_url)',
    });
}

async function addToCart(productId, quantity = 1) {
    return apiPost(API_CONFIG.ENDPOINTS.CART, { product_id: productId, quantity });
}

async function removeFromCart(cartItemId) {
    return apiDelete(API_CONFIG.ENDPOINTS.CART, { 'id': `eq.${cartItemId}` });
}


/* ============================================
   위시리스트 API
============================================ */

async function fetchWishlist() {
    return apiGet(API_CONFIG.ENDPOINTS.WISHLIST, {
        'select': '*,products(name,price,image_url)',
    });
}

async function toggleWishlist(productId) {
    const existing = await apiGet(API_CONFIG.ENDPOINTS.WISHLIST, {
        'product_id': `eq.${productId}`, 'limit': 1,
    });
    if (existing.length > 0) {
        await apiDelete(API_CONFIG.ENDPOINTS.WISHLIST, { 'product_id': `eq.${productId}` });
        return false;
    } else {
        await apiPost(API_CONFIG.ENDPOINTS.WISHLIST, { product_id: productId });
        return true;
    }
}


/* ============================================
   인증 API (Supabase Auth)
============================================ */

async function loginUser(email, password) {
    const res = await fetch(`${API_CONFIG.SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: {
            'apikey':       API_CONFIG.SUPABASE_ANON_KEY,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error('로그인 실패');
    const data = await res.json();
    localStorage.setItem('access_token', data.access_token);
    localStorage.setItem('user_email', email);
    return data;
}

async function registerUser(email, password) {
    const res = await fetch(`${API_CONFIG.SUPABASE_URL}/auth/v1/signup`, {
        method: 'POST',
        headers: {
            'apikey':       API_CONFIG.SUPABASE_ANON_KEY,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error('회원가입 실패');
    return res.json();
}

function logoutUser() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_email');
    window.location.href = '/index.html';
}

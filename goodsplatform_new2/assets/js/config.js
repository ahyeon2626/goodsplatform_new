/* ============================================
   config.js — API 연결 설정
   ▶ 여기에 Supabase(또는 다른 백엔드) 정보를 입력하세요
   ▶ 이 파일은 다른 모든 JS 파일보다 먼저 로드됩니다
============================================ */

const API_CONFIG = {

    /* ------------------------------------------
       Supabase 설정
       1. https://supabase.com 에서 프로젝트 생성
       2. Project Settings > API 에서 아래 값 복사
    ------------------------------------------ */
    SUPABASE_URL:    'https://YOUR_PROJECT_ID.supabase.co',   // ← 프로젝트 URL
    SUPABASE_ANON_KEY: 'YOUR_ANON_PUBLIC_KEY',                 // ← anon/public 키

    /* ------------------------------------------
       API 엔드포인트 경로 (Supabase REST API 기준)
       테이블명이 바뀌면 여기만 수정
    ------------------------------------------ */
    ENDPOINTS: {
        PRODUCTS:    '/rest/v1/products',
        USERS:       '/rest/v1/users',
        ORDERS:      '/rest/v1/orders',
        CART:        '/rest/v1/cart_items',
        WISHLIST:    '/rest/v1/wishlist',
        REGIONS:     '/rest/v1/regions',
        CATEGORIES:  '/rest/v1/categories',
        BANNERS:     '/rest/v1/banners',
        EVENTS:      '/rest/v1/events',
    },

    /* ------------------------------------------
       페이지당 기본 상품 수
    ------------------------------------------ */
    PAGE_SIZE: 12,
};

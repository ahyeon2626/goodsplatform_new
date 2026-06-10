/* ============================================
   home.js — index.html 전용 스크립트
   ▶ 배너 슬라이더, 인기 상품, 지역 목록 로드
============================================ */

/* ── 배너 슬라이더 상태 ── */
let currentSlide  = 0;
let totalSlides   = 0;
let bannerTimer   = null;

/* ── 지역 목록 (DB 미연결 시 기본값) ── */
const DEFAULT_REGIONS = [
    { id: 1,  name: '서울',  emoji: '🏙️',  slug: 'seoul'   },
    { id: 2,  name: '부산',  emoji: '🌊',  slug: 'busan'   },
    { id: 3,  name: '제주',  emoji: '🍊',  slug: 'jeju'    },
    { id: 4,  name: '경주',  emoji: '🏛️',  slug: 'gyeongju'},
    { id: 5,  name: '전주',  emoji: '🍜',  slug: 'jeonju'  },
    { id: 6,  name: '강릉',  emoji: '🌲',  slug: 'gangneung'},
    { id: 7,  name: '인천',  emoji: '✈️',  slug: 'incheon' },
    { id: 8,  name: '대구',  emoji: '🍎',  slug: 'daegu'   },
    { id: 9,  name: '광주',  emoji: '🎨',  slug: 'gwangju' },
    { id: 10, name: '수원',  emoji: '🏰',  slug: 'suwon'   },
];

/* ── 상품 더미 데이터 (DB 연결 전 미리보기용) ── */
const DUMMY_PRODUCTS = [
    { id: 1,  name: '서울 남산타워 키링',   price: 12000, original_price: 15000, discount_rate: 20, image_url: null, region: '서울',  badge: 'BEST' },
    { id: 2,  name: '부산 해운대 엽서 세트', price: 8000,  original_price: null,  discount_rate: null, image_url: null, region: '부산',  badge: 'NEW'  },
    { id: 3,  name: '제주 감귤 파우치',     price: 18000, original_price: 22000, discount_rate: 18, image_url: null, region: '제주',  badge: null   },
    { id: 4,  name: '경주 첨성대 텀블러',   price: 25000, original_price: null,  discount_rate: null, image_url: null, region: '경주',  badge: null   },
    { id: 5,  name: '전주 한옥 마을 머그',  price: 16000, original_price: 20000, discount_rate: 20, image_url: null, region: '전주',  badge: 'HOT'  },
    { id: 6,  name: '강릉 커피 향 캔들',    price: 22000, original_price: null,  discount_rate: null, image_url: null, region: '강릉',  badge: 'NEW'  },
];


/* ============================================
   페이지 초기화
============================================ */
document.addEventListener('DOMContentLoaded', () => {
    initBanner();
    loadPopularProducts();
    loadRegions();
});


/* ============================================
   배너 슬라이더
============================================ */
function initBanner() {
    const track = document.getElementById('bannerTrack');
    if (!track) return;

    const slides = track.querySelectorAll('.banner-slide');
    totalSlides  = slides.length;

    buildDots();
    startAutoPlay();
}

function buildDots() {
    const container = document.getElementById('bannerDots');
    if (!container) return;
    container.innerHTML = '';
    for (let i = 0; i < totalSlides; i++) {
        const dot = document.createElement('span');
        dot.className = 'dot' + (i === 0 ? ' active' : '');
        dot.onclick = () => goToBanner(i);
        container.appendChild(dot);
    }
}

function goToBanner(index) {
    currentSlide = (index + totalSlides) % totalSlides;
    document.getElementById('bannerTrack').style.transform = `translateX(-${currentSlide * 100}%)`;
    document.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === currentSlide));
    resetAutoPlay();
}

function moveBanner(dir) {
    goToBanner(currentSlide + dir);
}

function startAutoPlay() {
    bannerTimer = setInterval(() => moveBanner(1), 5000);
}

function resetAutoPlay() {
    clearInterval(bannerTimer);
    startAutoPlay();
}


/* ============================================
   인기 상품 로드
============================================ */
async function loadPopularProducts() {
    const container = document.getElementById('popularProducts');
    if (!container) return;

    try {
        const products = await fetchPopularProducts(6);
        renderProducts(container, products);
    } catch {
        // DB 미연결 시 더미 데이터로 대체
        renderProducts(container, DUMMY_PRODUCTS);
    }
}

function renderProducts(container, products) {
    if (!products || products.length === 0) {
        container.innerHTML = '<p style="color:#999;grid-column:1/-1;text-align:center;padding:40px 0">등록된 상품이 없습니다</p>';
        return;
    }
    container.innerHTML = products.map(createProductCard).join('');
}


/* ============================================
   지역 목록 로드
============================================ */
async function loadRegions() {
    const container = document.getElementById('regionGrid');
    if (!container) return;

    let regions;
    try {
        regions = await fetchRegions();
        if (!regions || regions.length === 0) throw new Error('empty');
    } catch {
        regions = DEFAULT_REGIONS;
    }

    container.innerHTML = regions.map(r => `
        <a class="region-card" href="pages/regional.html?region=${r.slug || r.id}">
            <span class="region-emoji">${r.emoji || '📦'}</span>
            <span class="region-name">${r.name}</span>
            ${r.product_count ? `<span class="region-count">${r.product_count}개</span>` : ''}
        </a>
    `).join('');
}

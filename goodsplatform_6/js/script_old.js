// 전역 변수
let selectedRegion = null;
let tooltip = null;
let highlightedRegion = null; // 현재 하이라이트된 지역 추적

// 페이지 로드 시 실행
document.addEventListener('DOMContentLoaded', function() {
    initializeMap();
    initializeSearch();
    initializeTooltip();
    initializeSidebar();
});

// 지도 초기화 함수
async function initializeMap() {
    try {
        // 도 단위 GeoJSON 로드
        const response = await fetch('./util/TL_SCCO_CTPRVN (1).json');
        const geoData = await response.json();
        
        // 지도 컨테이너 설정 (전체화면)
        const container = d3.select('#korea-map');
        
        // 기존 SVG 제거 (중복 방지)
        container.selectAll('svg').remove();
        
        // 컨테이너의 실제 크기 가져오기
        const containerNode = container.node();
        const containerRect = containerNode.getBoundingClientRect();
        const width = containerRect.width;
        const height = containerRect.height;
        
        const svg = container.append('svg')
            .attr('width', '100%')
            .attr('height', '100%')
            .attr('viewBox', `0 0 ${width} ${height}`)
            .attr('preserveAspectRatio', 'xMidYMid meet');
        
        // 투영법 설정 (한국 지도에 적합한 설정)
        const projection = d3.geoMercator()
            .fitSize([width, height], geoData);
        
        const path = d3.geoPath().projection(projection);
        
        // 지역별 경계 그리기
        svg.selectAll('path')
            .data(geoData.features)
            .enter()
            .append('path')
            .attr('d', path)
            .attr('class', 'region')
            .attr('data-region', d => d.properties.CTP_KOR_NM || d.properties.name || d.properties.NAME_KOR || d.properties.adm_nm || 'Unknown')
            .attr('data-code', d => d.properties.CTPRVN_CD || d.properties.code || d.properties.id || '')
            .on('mouseover', handleRegionMouseOver)
            .on('mouseout', handleRegionMouseOut)
            .on('click', handleRegionClick);
        
        // 디버깅: 로드된 지역명들을 콘솔에 출력
        console.log('로드된 지역명들:');
        geoData.features.forEach((feature, index) => {
            console.log(`Feature ${index} properties:`, feature.properties);
            // 다양한 속성명 시도
            const regionName = feature.properties.CTP_KOR_NM || 
                              feature.properties.name || 
                              feature.properties.NAME_KOR || 
                              feature.properties.adm_nm ||
                              `Unknown_${index}`;
            console.log(`- ${regionName}`);
        });
        

        
        console.log('지도가 성공적으로 로드되었습니다.');
        
    } catch (error) {
        console.error('지도 로드 중 오류 발생:', error);
        showMapErrorMessage();
    }
}

// 지역 마우스 오버 이벤트
function handleRegionMouseOver(event, d) {
    const region = d3.select(this);
    region.style('fill', '#4ecdc4');
    
    // 툴팁 표시
    const regionName = d.properties.CTP_KOR_NM || d.properties.name || d.properties.NAME_KOR || d.properties.adm_nm || 'Unknown';
    const regionData = getRegionData(regionName);
    
    showTooltip(event, {
        name: regionName,
        products: regionData.products,
        count: regionData.count
    });
}

// 지역 마우스 아웃 이벤트
function handleRegionMouseOut(event, d) {
    const region = d3.select(this);
    
    const regionName = d.properties.CTP_KOR_NM || d.properties.name || d.properties.NAME_KOR || d.properties.adm_nm || 'Unknown';
    if (selectedRegion !== regionName) {
        region.style('fill', '#a8d5e2');
    }
    
    hideTooltip();
}

// 지역 클릭 이벤트
function handleRegionClick(event, d) {
    const regionName = d.properties.CTP_KOR_NM || d.properties.name || d.properties.NAME_KOR || d.properties.adm_nm || 'Unknown';
    const ctprvnCode = d.properties.CTPRVN_CD || d.properties.code || d.properties.id || '';
    
    // 이전 하이라이트 제거
    clearRegionHighlight();
    
    // 클릭한 지역을 하이라이트
    const clickedRegion = d3.select(this);
    clickedRegion.style('fill', '#45b7d1');
    highlightedRegion = clickedRegion; // 현재 하이라이트된 지역 저장
    
    selectedRegion = regionName;
    
    // 지역 상세 정보 표시
    showRegionDetails(regionName);
    
    console.log(`${regionName} 지역이 선택되었습니다.`);
}

// 지역 하이라이트 제거 함수
function clearRegionHighlight() {
    if (highlightedRegion) {
        highlightedRegion.style('fill', '#a8d5e2');
        highlightedRegion = null;
    }
}

// 지역별 데이터 반환 (실제로는 API에서 가져와야 함)
function getRegionData(regionName) {
    // 제주도 이름 매핑 처리
    let mappedRegionName = regionName;
    if (regionName === '제주도' || regionName === '제주시' || regionName === '제주특별자치도') {
        mappedRegionName = '제주특별자치도';
    }
    
    const regionDataMap = {
        '강원도': {
            products: [
                { name: '감자', price: '15,000원', description: '강원도 고랭지에서 자란 신선한 감자' },
                { name: '옥수수', price: '12,000원', description: '달콤하고 쫄깃한 강원도 찰옥수수' },
                { name: '산채', price: '25,000원', description: '깨끗한 산에서 자란 자연산 산채나물' }
            ],
            count: 124
        },
        '경기도': {
            products: [
                { name: '쌀', price: '45,000원', description: '경기도 이천에서 생산된 프리미엄 쌀' },
                { name: '인삼', price: '120,000원', description: '6년근 고품질 경기도 인삼' },
                { name: '배', price: '35,000원', description: '달콤하고 아삭한 경기도 배' }
            ],
            count: 156
        },
        '경상남도': {
            products: [
                { name: '한우', price: '180,000원', description: '경남 한우 1등급 프리미엄 세트' },
                { name: '딸기', price: '28,000원', description: '달콤한 경남 설향 딸기' },
                { name: '차류', price: '22,000원', description: '하동 녹차와 전통차 세트' }
            ],
            count: 89
        },
        '경상북도': {
            products: [
                { name: '사과', price: '32,000원', description: '경북 안동 사과, 당도 높은 프리미엄' },
                { name: '한약재', price: '85,000원', description: '경북 영주 한약재 건강 세트' },
                { name: '전통주', price: '45,000원', description: '안동소주와 경북 전통주 모음' }
            ],
            count: 98
        },
        '전라남도': {
            products: [
                { name: '김', price: '18,000원', description: '완도 청정 바다에서 자란 프리미엄 김' },
                { name: '녹차', price: '38,000원', description: '보성 녹차밭에서 직접 따온 고급 녹차' },
                { name: '유자', price: '25,000원', description: '고흥 유자로 만든 유자청과 유자차' }
            ],
            count: 134
        },
        '전라북도': {
            products: [
                { name: '한지', price: '42,000원', description: '전주 한지로 만든 전통 공예품' },
                { name: '전통 장류', price: '35,000원', description: '전북 전통 방식으로 만든 된장, 고추장' },
                { name: '막걸리', price: '28,000원', description: '전주 전통 막걸리 프리미엄 세트' }
            ],
            count: 76
        },
        '충청남도': {
            products: [
                { name: '호두', price: '48,000원', description: '천안 호두과자와 생호두 선물세트' },
                { name: '밤', price: '22,000원', description: '공주 알밤으로 만든 다양한 밤 제품' },
                { name: '인삼', price: '95,000원', description: '금산 6년근 고려인삼 프리미엄' }
            ],
            count: 87
        },
        '충청북도': {
            products: [
                { name: '대추', price: '38,000원', description: '보은 대추로 만든 건강 간식 세트' },
                { name: '도자기', price: '65,000원', description: '이천 도자기 전통 찻잔 세트' },
                { name: '약초', price: '52,000원', description: '충북 산간지역 자연산 약초 모음' }
            ],
            count: 65
        },
        '제주특별자치도': {
            products: [
                { name: '감귤', price: '32,000원', description: '제주 청정지역에서 자란 달콤한 감귤' },
                { name: '한라봉', price: '45,000원', description: '제주 대표 과일 한라봉 프리미엄' },
                { name: '흑돼지', price: '85,000원', description: '제주 흑돼지 구이용 프리미엄 세트' }
            ],
            count: 142
        },
        '서울특별시': {
            products: [
                { name: '전통공예', price: '78,000원', description: '서울 전통공예 명인이 만든 수공예품' },
                { name: '한복', price: '320,000원', description: '서울 한복 전문점 맞춤 한복' },
                { name: '궁중음식', price: '125,000원', description: '조선왕조 궁중음식 체험 세트' }
            ],
            count: 78
        },
        '부산광역시': {
            products: [
                { name: '수산물', price: '55,000원', description: '부산 자갈치 시장 신선한 수산물 세트' },
                { name: '젓갈', price: '32,000원', description: '부산 전통 젓갈 모음 선물세트' },
                { name: '해산물', price: '68,000원', description: '부산 연안에서 잡은 싱싱한 해산물' }
            ],
            count: 95
        },
        '대구광역시': {
            products: [
                { name: '약령시', price: '95,000원', description: '대구 약령시 전통 한약재 건강세트' },
                { name: '한방차', price: '42,000원', description: '대구 한의원 추천 건강 한방차' },
                { name: '전통약재', price: '78,000원', description: '대구 약령시 엄선 전통약재 모음' }
            ],
            count: 54
        },
        '인천광역시': {
            products: [
                { name: '소금', price: '25,000원', description: '인천 염전에서 생산한 천일염' },
                { name: '젓갈', price: '35,000원', description: '인천 연안 특산 젓갈 선물세트' },
                { name: '해산물', price: '58,000원', description: '인천 앞바다 싱싱한 해산물 모음' }
            ],
            count: 67
        },
        '광주광역시': {
            products: [
                { name: '전통차', price: '38,000원', description: '광주 전통차 명인이 만든 건강차' },
                { name: '한지공예', price: '52,000원', description: '광주 한지공예 전통 문구 세트' },
                { name: '도자기', price: '75,000원', description: '광주 도예가 작품 찻잔 세트' }
            ],
            count: 43
        },
        '대전광역시': {
            products: [
                { name: '과학기술상품', price: '85,000원', description: '대전 과학기술 혁신 제품 모음' },
                { name: '전통주', price: '48,000원', description: '대전 지역 전통주 프리미엄 세트' },
                { name: '인삼', price: '92,000원', description: '대전 근교 고품질 인삼 건강세트' }
            ],
            count: 38
        },
        '울산광역시': {
            products: [
                { name: '고래고기', price: '125,000원', description: '울산 전통 고래고기 특산품' },
                { name: '해산물', price: '65,000원', description: '울산 동해안 신선한 해산물 세트' },
                { name: '전통주', price: '42,000원', description: '울산 지역 전통주와 막걸리' }
            ],
            count: 29
        },
        '세종특별자치시': {
            products: [
                { name: '쌀', price: '38,000원', description: '세종 친환경 농법으로 재배한 프리미엄 쌀' },
                { name: '전통주', price: '35,000원', description: '세종 지역 전통주 신상품 모음' },
                { name: '농산물', price: '45,000원', description: '세종 농가 직송 신선한 농산물 세트' }
            ],
            count: 21
        }
    };
    
    return regionDataMap[mappedRegionName] || {
        products: ['특산품'],
        count: 0
    };
}

// 툴팁 초기화
function initializeTooltip() {
    tooltip = d3.select('body')
        .append('div')
        .attr('class', 'tooltip')
        .style('opacity', 0);
}

// 툴팁 표시
function showTooltip(event, data) {
    const [x, y] = d3.pointer(event, document.body);
    
    tooltip
        .style('opacity', 1)
        .html(`
            <strong>${data.name}</strong><br>
            주요 특산품: ${data.products.join(', ')}<br>
            상품 수: ${data.count}개
        `)
        .style('left', (x + 10) + 'px')
        .style('top', (y - 10) + 'px');
}

// 툴팁 숨기기
function hideTooltip() {
    tooltip.style('opacity', 0);
}

// 지역 상세 정보 표시
function showRegionDetails(regionName) {
    const regionData = getRegionData(regionName);
    const sidebar = document.getElementById('regionSidebar');
    
    // 이미 열려있는 사이드바라면 애니메이션 효과를 위해 잠시 닫았다가 다시 열기
    if (sidebar.classList.contains('active')) {
        sidebar.classList.remove('active');
        
        // 300ms 후에 다시 열기 (CSS transition 시간과 맞춤)
        setTimeout(() => {
            updateSidebarContent(regionName, regionData);
            sidebar.classList.add('active');
        }, 300);
    } else {
        // 처음 열리는 경우 바로 업데이트하고 열기
        updateSidebarContent(regionName, regionData);
        sidebar.classList.add('active');
    }
}

// 사이드바 내용 업데이트 함수
function updateSidebarContent(regionName, regionData) {
    // 사이드바 제목 업데이트
    document.getElementById('sidebarTitle').textContent = `${regionName} 인기 굿즈`;
    
    // 상품 목록 생성
    const productsContainer = document.getElementById('sidebarProducts');
    productsContainer.innerHTML = '';
    
    // 각 상품을 카드 형태로 표시
    regionData.products.forEach((product, index) => {
        const productItem = document.createElement('div');
        productItem.className = 'product-item';
        
        // 상품별 아이콘 매핑
        const productIcons = {
            '한라봉': '🍊',
            '흑돼지': '🐷',
            '녹차': '🍵',
            '김치': '🥬',
            '불고기': '🥩',
            '인삼': '🌿',
            '사과': '🍎',
                </div>
            </div>
        `;
    }).join('');
        
    productsContainer.innerHTML = productList;
}

// 상품 버튼 이벤트 리스너 추가 함수
function addProductEventListeners() {
    // 상세보기 버튼 이벤트
    document.querySelectorAll('.btn-detail').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const productName = btn.getAttribute('data-product');
            showProductDetail(productName);
        });
    });
    
    // 장바구니 버튼 이벤트
    document.querySelectorAll('.btn-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const productName = btn.getAttribute('data-product');
            addToCart(productName);
        });
    });
}

// 상품 상세보기 함수 - 페이지 이동
function showProductDetail(productName) {
    // 현재 선택된 지역 정보 가져오기
    const regionName = selectedRegion || '지역명';
    
    // 상품 정보 가져오기
    const regionData = getRegionData(regionName);
    const product = regionData.products.find(p => p.name === productName);
    
    if (product) {
        // URL 파라미터로 상품 정보 전달
        const params = new URLSearchParams({
            product: product.name,
            region: regionName,
            price: product.price,
            description: product.description
        });
        
        // 상품 상세 페이지로 이동
        window.location.href = `page/product-detail.html?${params.toString()}`;
    } else {
        console.error('상품 정보를 찾을 수 없습니다:', productName);
    }
}

// 장바구니 추가 함수 (디자인 단계 - 겉껍데기)
function addToCart(productName) {
    // 장바구니 추가 애니메이션 효과
    const notification = document.createElement('div');
    notification.className = 'cart-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">🛒</span>
            <span class="notification-text">${productName}이(가) 장바구니에 추가되었습니다!</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // 3초 후 알림 제거
    setTimeout(() => {
        if (document.body.contains(notification)) {
            document.body.removeChild(notification);
        }
    }, 3000);
    
    // 장바구니 개수 업데이트 (임시)
    updateCartCount();
    
    console.log(`${productName} 장바구니에 추가됨`);
}

// 장바구니 개수 업데이트 함수 (디자인 단계)
function updateCartCount() {
    // 헤더의 장바구니 링크에 개수 표시 (임시)
    const cartLink = document.querySelector('a[href="page/cart.html"]');
    if (cartLink) {
        const currentText = cartLink.textContent;
        if (!currentText.includes('(')) {
            cartLink.textContent = currentText + ' (1)';
        } else {
            const count = parseInt(currentText.match(/\((\d+)\)/)[1]) + 1;
            cartLink.textContent = currentText.replace(/\(\d+\)/, `(${count})`);
        }
    }
}

// 사이드바 초기화 함수
function initializeSidebar() {
    const closeSidebarBtn = document.getElementById('closeSidebar');
    const sidebar = document.getElementById('regionSidebar');
    
    // 닫기 버튼 이벤트
    closeSidebarBtn.addEventListener('click', () => {
        sidebar.classList.remove('active');
        clearRegionHighlight(); // 사이드바 닫을 때 하이라이트 제거
    });
    
    // 사이드바 외부 클릭 시 닫기 및 하이라이트 제거
    document.addEventListener('click', (event) => {
        // 지도 영역 클릭 시
        if (event.target.closest('.fullscreen-map') && !event.target.closest('.region')) {
            // 바탕(지도 배경) 클릭 시 사이드바 닫고 하이라이트 제거
            if (sidebar.classList.contains('active')) {
                sidebar.classList.remove('active');
            }
            clearRegionHighlight();
        }
        // 사이드바 외부 클릭 시 (지도 영역 제외)
        else if (sidebar.classList.contains('active') && 
                 !sidebar.contains(event.target) && 
                 !event.target.closest('.region') &&
                 !event.target.closest('.fullscreen-map')) {
            sidebar.classList.remove('active');
            clearRegionHighlight();
        }
    });
}

// 검색 오버레이 숨기기
function hideSearchOverlay() {
    const overlay = document.querySelector('.search-overlay');
    if (overlay) {
        overlay.classList.add('hidden');
    }
}

// 검색 오버레이 보이기
function showSearchOverlay() {
    const overlay = document.querySelector('.search-overlay');
    if (overlay) {
        overlay.classList.remove('hidden');
    }
}

// 검색 기능 초기화
function initializeSearch() {
    const searchInput = document.querySelector('.search-input');
    const searchBtn = document.querySelector('.search-btn');
    
    // 요소가 존재하는지 확인
    if (!searchInput || !searchBtn) {
        console.log('검색 요소를 찾을 수 없습니다.');
        return;
    }
    
    // 검색 버튼 클릭 이벤트
    searchBtn.addEventListener('click', handleSearch);
    
    // 엔터키 이벤트
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });
    
    // 지도 클릭 시 검색 오버레이 숨기기
    document.addEventListener('click', function(e) {
        if (e.target.closest('.fullscreen-map')) {
            hideSearchOverlay();
        }
    });
    
    // 실시간 검색 제안 (선택사항)
    searchInput.addEventListener('input', function(e) {
        const query = e.target.value.toLowerCase();
        if (query.length > 1) {
            showSearchSuggestions(query);
        } else {
            hideSearchSuggestions();
        }
    });
}

// 검색 처리
function handleSearch() {
    const searchInput = document.querySelector('.search-input');
    const query = searchInput.value.trim();
    
    if (query) {
        console.log(`검색어: ${query}`);
        
        // 검색 오버레이 숨기기
        hideSearchOverlay();
        
        // 지역명으로 검색한 경우 해당 지역 하이라이트
        const regions = [
            '강원도', '경기도', '경상남도', '경상북도', '전라남도', '전라북도', '충청남도', '충청북도',
            '제주특별자치도', '서울특별시', '부산광역시', '대구광역시', '인천광역시', 
            '광주광역시', '대전광역시', '울산광역시', '세종특별자치시'
        ];
        const foundRegion = regions.find(region => 
            region.includes(query) || query.includes(region.replace('도', '').replace('특별시', '').replace('광역시', '').replace('특별자치도', '').replace('특별자치시', ''))
        );
        
        if (foundRegion) {
            highlightRegion(foundRegion);
        } else {
            // 실제로는 상품 검색 API 호출
            alert(`"${query}" 검색 결과를 찾고 있습니다...`);
        }
    }
}

// 지역 하이라이트
function highlightRegion(regionName) {
    d3.selectAll('.region').style('fill', '#a8d5e2');
    
    d3.selectAll('.region')
        .filter(function() {
            return d3.select(this).attr('data-region') === regionName;
        })
        .style('fill', '#45b7d1');
    
    selectedRegion = regionName;
}

// 검색 제안 표시 (간단한 구현)
function showSearchSuggestions(query) {
    const suggestions = [
        '강원도', '경기도', '경상남도', '경상북도', 
        '전라남도', '전라북도', '충청남도', '충청북도',
        '제주특별자치도', '서울특별시', '부산광역시', '대구광역시', 
        '인천광역시', '광주광역시', '대전광역시', '울산광역시', '세종특별자치시',
        '특산품', '공예품', '전통주', '김', '인삼', '사과', '감귤', '한라봉', '흑돼지'
    ].filter(item => item.toLowerCase().includes(query));
    
    // 실제로는 검색 제안 UI를 구현해야 함
    if (suggestions.length > 0) {
        console.log('검색 제안:', suggestions);
    }
}

// 검색 제안 숨기기
function hideSearchSuggestions() {
    // 검색 제안 UI 숨기기
}

// 지도 오류 메시지 표시
function showMapErrorMessage() {
    const container = document.getElementById('korea-map');
    container.innerHTML = `
        <div style="
            display: flex; 
            align-items: center; 
            justify-content: center; 
            height: 100%; 
            color: #666;
            font-size: 16px;
            text-align: center;
        ">
            <div>
                <p>🗺️</p>
                <p>지도를 불러오는 중 문제가 발생했습니다.</p>
                <p>잠시 후 다시 시도해주세요.</p>
            </div>
        </div>
    `;
}

// 카테고리 카드 클릭 이벤트
document.addEventListener('DOMContentLoaded', function() {
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', function() {
            const categoryName = this.querySelector('h4').textContent;
            console.log(`${categoryName} 카테고리가 선택되었습니다.`);
            // 실제로는 해당 카테고리 페이지로 이동
        });
    });
});

// 지역 카드 클릭 이벤트
document.addEventListener('DOMContentLoaded', function() {
    const regionCards = document.querySelectorAll('.region-card');
    regionCards.forEach(card => {
        card.addEventListener('click', function() {
            const regionName = this.querySelector('h4').textContent;
            console.log(`${regionName} 지역 카드가 클릭되었습니다.`);
            
            // 지도에서 해당 지역 하이라이트
            highlightRegion(regionName);
            
            // 해당 지역으로 스크롤
            document.getElementById('korea-map').scrollIntoView({
                behavior: 'smooth'
            });
        });
    });
});

// 스무스 스크롤 효과
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// 반응형 지도 크기 조정
window.addEventListener('resize', function() {
    // 화면 크기 변경 시 지도 크기 재조정
    const container = document.getElementById('korea-map');
    if (container && container.querySelector('svg')) {
        // 실제로는 지도 크기를 동적으로 조정하는 로직 구현
        console.log('화면 크기 변경: 지도 크기 재조정');
    }
});

// 로딩 애니메이션 (선택사항)
function showLoading() {
    const container = document.getElementById('korea-map');
    container.innerHTML = `
        <div style="
            display: flex; 
            align-items: center; 
            justify-content: center; 
            height: 100%; 
            color: #667eea;
        ">
            <div style="text-align: center;">
                <div style="
                    width: 40px; 
                    height: 40px; 
                    border: 4px solid #f3f3f3;
                    border-top: 4px solid #667eea;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                    margin: 0 auto 10px;
                "></div>
                <p>지도를 불러오는 중...</p>
            </div>
        </div>
    `;
}

// CSS 애니메이션 추가
const style = document.createElement('style');
style.textContent = `
    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
    
    .district {
        cursor: pointer;
    }
    
    .district:hover {
        fill: rgba(76, 205, 196, 0.6) !important;
        stroke-width: 2px !important;
    }
`;
document.head.appendChild(style);

// 윈도우 리사이즈 이벤트 핸들러
window.addEventListener('resize', function() {
    // 지도가 이미 로드되었다면 다시 초기화
    const mapContainer = document.getElementById('korea-map');
    if (mapContainer && mapContainer.querySelector('svg')) {
        // 기존 SVG 제거
        mapContainer.innerHTML = '';
        // 지도 다시 초기화
        initializeMap();
    }
}); 
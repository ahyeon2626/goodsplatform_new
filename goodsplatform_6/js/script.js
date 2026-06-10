// 전역 변수
let selectedRegion = null;
let cartCount = 0;

// 지도 초기화
function initMap() {
    const width = 800;
    const height = 600;
    
    const container = document.getElementById('korea-map');
    const containerWidth = container.offsetWidth;
    const svgWidth = Math.min(containerWidth * 0.8, 800);
    const svgHeight = (svgWidth / 800) * 600;
    
    const svg = d3.select("#korea-map")
        .append("svg")
        .attr("width", svgWidth)
        .attr("height", svgHeight)
        .attr("viewBox", `0 0 ${width} ${height}`)
        .style("display", "block")
        .style("margin", "0 auto");

    const projection = d3.geoMercator()
        .center([127.5, 36.5])
        .scale(6000)
        .translate([width/2, height/2]);

    const path = d3.geoPath().projection(projection);

    d3.json("util/TL_SCCO_CTPRVN (1).json").then(function(korea) {
        const regions = korea.features;
        
        svg.selectAll(".region")
            .data(regions)
            .enter()
            .append("path")
            .attr("class", "region")
            .attr("d", path)

            .style("fill", "#a8d5e2")
            .style("stroke", "#ffffff")
            .style("stroke-width", 1)
            .on("click", handleRegionClick)
            .on("mouseover", function(event, d) {
                d3.select(this).style("fill", "#7fb3d3");
            })
            .on("mouseout", function(event, d) {
                if (d3.select(this).style("fill") !== "rgb(69, 183, 209)") {
                    d3.select(this).style("fill", "#a8d5e2");
                }
            });
    });
}

function handleRegionClick(event, d) {
    const regionName = d.properties.CTP_KOR_NM;
    
    d3.selectAll('.region').style('fill', '#a8d5e2');
    d3.select(this).style('fill', '#45b7d1');
    selectedRegion = regionName;
    showRegionDetails(regionName);
}

function showRegionDetails(regionName) {
    const sidebar = document.getElementById('region-sidebar');
    const regionTitle = document.getElementById('region-title');
    const productsContainer = document.getElementById('products-container');
    
    // 이미 사이드바가 열려있다면 먼저 닫기
    if (sidebar.classList.contains('active')) {
        sidebar.classList.remove('active');
        
        // 닫히는 애니메이션이 완료된 후 새 내용으로 다시 열기
        setTimeout(() => {
            updateSidebarContent(regionName, regionTitle, productsContainer);
            sidebar.classList.add('active');
        }, 400); // CSS transition 시간과 맞춤
    } else {
        // 처음 열 때는 바로 내용 업데이트 후 열기
        updateSidebarContent(regionName, regionTitle, productsContainer);
        sidebar.classList.add('active');
    }
}

function updateSidebarContent(regionName, regionTitle, productsContainer) {
    regionTitle.textContent = `${regionName} 특산품`;
    const regionData = getRegionData(regionName);
    
    if (!regionData || !regionData.products || regionData.products.length === 0) {
        productsContainer.innerHTML = '<div class="no-selection">해당 지역의 상품 정보가 없습니다.</div>';
    } else {
        const productList = regionData.products.map(product => {
            const icon = getProductIcon(product.name);
            return `
                <div class="product-card">
                    <div class="product-content">
                        <div class="product-image-container">
                            <div class="product-image-placeholder">${icon}</div>
                        </div>
                        <div class="product-info">
                            <div class="product-header">
                                <h4 class="product-name">${product.name}</h4>
                                <span class="product-region">${regionName}</span>
                            </div>
                            <div class="product-price-container">
                                <div class="product-price">${product.price}</div>
                            </div>
                            <div class="product-description">${product.description}</div>
                            <div class="product-actions">
                                <button class="btn-detail" onclick="showProductDetail('${product.name}')">상세보기</button>
                                <button class="btn-cart" onclick="addToCart('${product.name}')">장바구니</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
        productsContainer.innerHTML = productList;
    }
}

function getProductIcon(productName) {
    const icons = {
        '한라봉': '🍊', '흑돼지': '🐷', '녹차': '🍵', '감자': '🥔',
        '옥수수': '🌽', '산채': '🌿', '쌀': '🌾', '인삼': '🌿',
        '사과': '🍎', '배': '🍐', '한우': '🐄', '딸기': '🍓',
        '차류': '🍵', '한약재': '🌿', '전통주': '🍶', '김': '🌊',
        '유자': '🍋', '한지': '📜', '장류': '🫙', '호두': '🥜',
        '밤': '🌰'
    };
    return icons[productName] || '🎁';
}

function getRegionData(regionName) {
    const data = {
        '서울특별시': {
            products: [
                { name: '한과', price: '25,000원', description: '전통 방식으로 만든 서울 한과' },
                { name: '김치', price: '18,000원', description: '서울식 맛깔스러운 포기김치' }
            ]
        },
        '부산광역시': {
            products: [
                { name: '멸치', price: '35,000원', description: '부산 앞바다에서 잡은 신선한 멸치' },
                { name: '김', price: '15,000원', description: '부산 연안에서 자란 고품질 김' }
            ]
        },
        '대구광역시': {
            products: [
                { name: '사과', price: '40,000원', description: '대구 청송의 달콤한 사과' },
                { name: '한약재', price: '60,000원', description: '대구 약령시의 전통 한약재' }
            ]
        },
        '인천광역시': {
            products: [
                { name: '소금', price: '12,000원', description: '인천 앞바다의 천일염' },
                { name: '배', price: '35,000원', description: '인천 지역의 달콤한 배' }
            ]
        },
        '광주광역시': {
            products: [
                { name: '차류', price: '30,000원', description: '광주 무등산 차' },
                { name: '한지', price: '25,000원', description: '전통 방식의 광주 한지' }
            ]
        },
        '대전광역시': {
            products: [
                { name: '인삼', price: '80,000원', description: '대전 지역의 고품질 인삼' },
                { name: '장류', price: '22,000원', description: '전통 방식의 된장과 고추장' }
            ]
        },
        '울산광역시': {
            products: [
                { name: '미역', price: '20,000원', description: '울산 앞바다의 신선한 미역' },
                { name: '굴', price: '28,000원', description: '울산 연안의 싱싱한 굴' }
            ]
        },
        '세종특별자치시': {
            products: [
                { name: '쌀', price: '32,000원', description: '세종시 평야의 고품질 쌀' },
                { name: '배추', price: '15,000원', description: '세종시의 신선한 배추' }
            ]
        },
        '경기도': {
            products: [
                { name: '쌀', price: '30,000원', description: '경기도 평야에서 자란 고품질 쌀' },
                { name: '인삼', price: '80,000원', description: '개성인삼의 전통을 이어받은 고려인삼' },
                { name: '딸기', price: '25,000원', description: '경기도의 달콤한 딸기' }
            ]
        },
        '강원도': {
            products: [
                { name: '감자', price: '15,000원', description: '강원도 고랭지에서 자란 신선한 감자' },
                { name: '옥수수', price: '12,000원', description: '달콤하고 쫄깃한 강원도 옥수수' },
                { name: '산채', price: '20,000원', description: '깨끗한 산에서 자란 각종 나물' }
            ]
        },
        '충청북도': {
            products: [
                { name: '대추', price: '35,000원', description: '충북 보은의 달콤한 대추' },
                { name: '호두', price: '45,000원', description: '충북 영동의 고품질 호두' }
            ]
        },
        '충청남도': {
            products: [
                { name: '배', price: '40,000원', description: '충남 천안의 달콤한 배' },
                { name: '쌀', price: '28,000원', description: '충남 평야의 고품질 쌀' }
            ]
        },
        '전라북도': {
            products: [
                { name: '한우', price: '120,000원', description: '전북 한우의 최고급 품질' },
                { name: '전통주', price: '35,000원', description: '전북 전통 막걸리' }
            ]
        },
        '전라남도': {
            products: [
                { name: '유자', price: '30,000원', description: '전남 고흥의 향긋한 유자' },
                { name: '김', price: '18,000원', description: '전남 완도의 고품질 김' },
                { name: '녹차', price: '40,000원', description: '전남 보성의 프리미엄 녹차' }
            ]
        },
        '경상북도': {
            products: [
                { name: '사과', price: '45,000원', description: '경북 청송의 달콤한 사과' },
                { name: '한약재', price: '70,000원', description: '경북 영주의 전통 한약재' }
            ]
        },
        '경상남도': {
            products: [
                { name: '밤', price: '25,000원', description: '경남 하동의 고품질 밤' },
                { name: '차류', price: '35,000원', description: '경남 하동의 전통 차' }
            ]
        },
        '제주특별자치도': {
            products: [
                { name: '한라봉', price: '45,000원', description: '제주도의 대표 감귤류, 달콤하고 향긋한 맛' },
                { name: '흑돼지', price: '35,000원', description: '제주 청정지역에서 자란 프리미엄 흑돼지' },
                { name: '녹차', price: '25,000원', description: '제주 청정 자연에서 자란 고품질 녹차' }
            ]
        }
    };
    return data[regionName] || { products: [] };
}

function showProductDetail(productName) {
    const regionName = selectedRegion || '지역명';
    const regionData = getRegionData(regionName);
    const product = regionData.products.find(p => p.name === productName);
    
    if (product) {
        const params = new URLSearchParams({
            product: product.name,
            region: regionName,
            price: product.price,
            description: product.description
        });
        window.location.href = `page/product-detail.html?${params.toString()}`;
    }
}

function addToCart(productName) {
    cartCount++;
    showCartNotification(productName);
}

function showCartNotification(productName) {
    const notification = document.createElement('div');
    notification.className = 'cart-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">🛒</span>
            <span class="notification-text">${productName}이(가) 장바구니에 추가되었습니다!</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (document.body.contains(notification)) {
            document.body.removeChild(notification);
        }
    }, 3000);
}

function closeSidebar() {
    const sidebar = document.getElementById('region-sidebar');
    sidebar.classList.remove('active');
    d3.selectAll('.region').style('fill', '#a8d5e2');
    selectedRegion = null;
}

document.addEventListener('DOMContentLoaded', function() {
    initMap();
    
    const closeBtn = document.getElementById('close-sidebar');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeSidebar);
    }
    
    document.addEventListener('click', function(event) {
        const sidebar = document.getElementById('region-sidebar');
        const mapContainer = document.getElementById('korea-map');
        
        if (sidebar && sidebar.classList.contains('active') && 
            !sidebar.contains(event.target) && 
            !mapContainer.contains(event.target)) {
            closeSidebar();
        }
    });
});

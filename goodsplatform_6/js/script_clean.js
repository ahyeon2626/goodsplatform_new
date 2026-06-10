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
        .center([128, 36])
        .scale(5000)
        .translate([width/2, height/2]);

    const path = d3.geoPath().projection(projection);

    d3.json("data/korea-topo.json").then(function(korea) {
        const regions = topojson.feature(korea, korea.objects.korea).features;
        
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
    const regionName = d.properties.NAME_1;
    d3.selectAll('.region').style('fill', '#a8d5e2');
    d3.select(this).style('fill', '#45b7d1');
    selectedRegion = regionName;
    showRegionDetails(regionName);
}

function showRegionDetails(regionName) {
    const sidebar = document.getElementById('region-sidebar');
    const regionTitle = document.getElementById('region-title');
    const productsContainer = document.getElementById('products-container');
    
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
    
    sidebar.classList.add('active');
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
        '제주특별자치도': {
            products: [
                { name: '한라봉', price: '45,000원', description: '제주도의 대표 감귤류, 달콤하고 향긋한 맛' },
                { name: '흑돼지', price: '35,000원', description: '제주 청정지역에서 자란 프리미엄 흑돼지' },
                { name: '녹차', price: '25,000원', description: '제주 청정 자연에서 자란 고품질 녹차' }
            ]
        },
        '강원도': {
            products: [
                { name: '감자', price: '15,000원', description: '강원도 고랭지에서 자란 신선한 감자' },
                { name: '옥수수', price: '12,000원', description: '달콤하고 쫄깃한 강원도 옥수수' },
                { name: '산채', price: '20,000원', description: '깨끗한 산에서 자란 각종 나물' }
            ]
        },
        '경기도': {
            products: [
                { name: '쌀', price: '30,000원', description: '경기도 평야에서 자란 고품질 쌀' },
                { name: '인삼', price: '80,000원', description: '개성인삼의 전통을 이어받은 고려인삼' }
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

// 전역 변수
let selectedRegion = null;
let tooltip = null;
let sigGeoData = null; // 시군구 GeoJSON 데이터
let currentDetailLayer = null; // 현재 표시된 시군구 레이어

// 페이지 로드 시 실행
document.addEventListener('DOMContentLoaded', function() {
    initializeMap();
    initializeSearch();
    initializeTooltip();
});

// 지도 초기화 함수
async function initializeMap() {
    try {
        // 도 단위 GeoJSON 로드
        const response = await fetch('./TL_SCCO_CTPRVN (1).json');
        const geoData = await response.json();
        
        // 시군구 단위 GeoJSON 로드
        const sigResponse = await fetch('./TL_SCCO_SIG (1).json');
        sigGeoData = await sigResponse.json();
        
        // 지도 컨테이너 설정
        const container = d3.select('#korea-map');
        const containerRect = container.node().getBoundingClientRect();
        const width = containerRect.width || 1000;
        const height = containerRect.height || 850;
        
        // SVG 생성
        const svg = container
            .append('svg')
            .attr('class', 'korea-map')
            .attr('width', width)
            .attr('height', height)
            .style('background', 'white');
        
        // 지도 투영법 설정 (한반도에 최적화)
        const scale = Math.min(width, height) * 8.0; // 스케일을 크게 늘려서 지도를 크게 표시
        const projection = d3.geoMercator()
            .center([127.8, 36.2])  // 중심점을 약간 동쪽으로 이동
            .scale(scale)  // 동적 스케일
            .translate([width / 2, height / 2]);
        
        const path = d3.geoPath().projection(projection);
        
        // 지역별 경계 그리기
        svg.selectAll('path')
            .data(geoData.features)
            .enter()
            .append('path')
            .attr('d', path)
            .attr('class', 'region')
            .attr('data-region', d => d.properties.CTP_KOR_NM)
            .attr('data-code', d => d.properties.CTPRVN_CD)
            .on('mouseover', handleRegionMouseOver)
            .on('mouseout', handleRegionMouseOut)
            .on('click', handleRegionClick);
        
        // 지역명 라벨 추가
        svg.selectAll('text')
            .data(geoData.features)
            .enter()
            .append('text')
            .attr('class', 'region-label')
            .attr('x', d => path.centroid(d)[0])
            .attr('y', d => path.centroid(d)[1])
            .text(d => d.properties.CTP_KOR_NM)
            .style('font-size', '10px')
            .style('text-anchor', 'middle');
        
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
    const regionName = d.properties.CTP_KOR_NM;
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
    
    if (selectedRegion !== d.properties.CTP_KOR_NM) {
        region.style('fill', '#e8f4f8');
    }
    
    hideTooltip();
}

// 지역 클릭 이벤트
function handleRegionClick(event, d) {
    const regionName = d.properties.CTP_KOR_NM;
    const ctprvnCode = d.properties.CTPRVN_CD;
    
    // 이전 선택 지역 스타일 제거
    d3.selectAll('.region').style('fill', '#e8f4f8');
    
    // 새로운 선택 지역 스타일 적용
    d3.select(this).style('fill', '#45b7d1');
    selectedRegion = regionName;
    
    // 지역 상세 정보 표시
    showRegionDetails(regionName);
    
    // 오른쪽 상세 지도에 시군구 표시
    showDetailMap(ctprvnCode, regionName);
    
    console.log(`${regionName} 지역이 선택되었습니다.`);
}

// 지역별 데이터 반환 (실제로는 API에서 가져와야 함)
function getRegionData(regionName) {
    const regionDataMap = {
        '강원도': {
            products: ['감자', '옥수수', '산채'],
            count: 124
        },
        '경기도': {
            products: ['쌀', '인삼', '배'],
            count: 156
        },
        '경상남도': {
            products: ['한우', '딸기', '차류'],
            count: 89
        },
        '경상북도': {
            products: ['사과', '한약재', '전통주'],
            count: 98
        },
        '전라남도': {
            products: ['김', '녹차', '유자'],
            count: 134
        },
        '전라북도': {
            products: ['한지', '전통 장류', '막걸리'],
            count: 76
        },
        '충청남도': {
            products: ['호두', '밤', '인삼'],
            count: 87
        },
        '충청북도': {
            products: ['대추', '도자기', '약초'],
            count: 65
        }
    };
    
    return regionDataMap[regionName] || {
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
    
    // 여기서 실제로는 해당 지역의 상품 목록 페이지로 이동하거나
    // 모달을 띄워서 상세 정보를 보여줄 수 있습니다.
    alert(`${regionName} 지역\n주요 특산품: ${regionData.products.join(', ')}\n총 ${regionData.count}개 상품`);
}

// 검색 기능 초기화
function initializeSearch() {
    const searchInput = document.querySelector('.search-input');
    const searchBtn = document.querySelector('.search-btn');
    
    // 검색 버튼 클릭 이벤트
    searchBtn.addEventListener('click', handleSearch);
    
    // 엔터키 이벤트
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleSearch();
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
        
        // 지역명으로 검색한 경우 해당 지역 하이라이트
        const regions = ['강원도', '경기도', '경상남도', '경상북도', '전라남도', '전라북도', '충청남도', '충청북도'];
        const foundRegion = regions.find(region => 
            region.includes(query) || query.includes(region.replace('도', ''))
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
    d3.selectAll('.region').style('fill', '#e8f4f8');
    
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
        '특산품', '공예품', '전통주', '김', '인삼', '사과'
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

// 시군구 상세 지도 표시 함수
function showDistrictDetails(ctprvnCode, regionName) {
    if (!sigGeoData) {
        console.log('시군구 데이터가 아직 로드되지 않았습니다.');
        return;
    }
    
    // 기존 시군구 레이어 제거
    hideDistrictDetails();
    
    // 해당 도의 시군구 데이터 필터링
    const districtFeatures = sigGeoData.features.filter(feature => {
        // SIG_CD의 앞 2자리가 CTPRVN_CD와 일치하는지 확인
        const sigCode = feature.properties.SIG_CD;
        return sigCode && sigCode.substring(0, 2) === ctprvnCode;
    });
    
    if (districtFeatures.length === 0) {
        console.log(`${regionName}의 시군구 데이터를 찾을 수 없습니다.`);
        return;
    }
    
    // SVG 컨테이너 가져오기
    const svg = d3.select('#korea-map svg');
    const projection = d3.geoMercator()
        .center([127.8, 36.2])
        .scale(scale)
        .translate([width / 2, height / 2]);
    const path = d3.geoPath().projection(projection);
    
    // 시군구 레이어 그룹 생성
    currentDetailLayer = svg.append('g')
        .attr('class', 'district-layer');
    
    // 시군구 경계 그리기
    currentDetailLayer.selectAll('path')
        .data(districtFeatures)
        .enter()
        .append('path')
        .attr('d', path)
        .attr('class', 'district')
        .style('fill', 'rgba(255, 255, 255, 0.8)')
        .style('stroke', '#2c3e50')
        .style('stroke-width', '1px')
        .style('opacity', 0)
        .transition()
        .duration(300)
        .style('opacity', 1);
    
    // 시군구명 라벨 추가
    currentDetailLayer.selectAll('text')
        .data(districtFeatures)
        .enter()
        .append('text')
        .attr('class', 'district-label')
        .attr('x', d => path.centroid(d)[0])
        .attr('y', d => path.centroid(d)[1])
        .text(d => d.properties.SIG_KOR_NM)
        .style('font-size', '8px')
        .style('text-anchor', 'middle')
        .style('fill', '#2c3e50')
        .style('font-weight', 'bold')
        .style('opacity', 0)
        .transition()
        .duration(300)
        .delay(150)
        .style('opacity', 1);
    
    console.log(`${regionName}의 시군구 ${districtFeatures.length}개가 표시되었습니다.`);
}

// 오른쪽 상세 지도에 시군구 표시 함수
function showDetailMap(ctprvnCode, regionName) {
    if (!sigGeoData) {
        console.log('시군구 데이터가 아직 로드되지 않았습니다.');
        return;
    }
    
    // 해당 도의 시군구 데이터 필터링
    const districtFeatures = sigGeoData.features.filter(feature => {
        const sigCode = feature.properties.SIG_CD;
        return sigCode && sigCode.substring(0, 2) === ctprvnCode;
    });
    
    if (districtFeatures.length === 0) {
        console.log(`${regionName}의 시군구 데이터를 찾을 수 없습니다.`);
        return;
    }
    
    // 상세 지도 컨테이너 가져오기
    const detailContainer = d3.select('#detail-map');
    
    // 기존 내용 제거
    detailContainer.selectAll('*').remove();
    
    // 컨테이너에 active 클래스 추가
    detailContainer.classed('active', true);
    
    // 제목 업데이트
    d3.select('#detail-map-title').text(`${regionName} 상세 지도`);
    
    // SVG 생성
    const svg = detailContainer.append('svg')
        .attr('width', '100%')
        .attr('height', '100%');
    
    // 경계 박스 계산
    const bounds = d3.geoBounds({
        type: 'FeatureCollection',
        features: districtFeatures
    });
    
    const containerRect = detailContainer.node().getBoundingClientRect();
    const width = containerRect.width;
    const height = containerRect.height;
    
    // 프로젝션 설정 (선택된 지역에 맞게 조정)
    const projection = d3.geoMercator()
        .fitSize([width - 40, height - 40], {
            type: 'FeatureCollection',
            features: districtFeatures
        });
    
    const path = d3.geoPath().projection(projection);
    
    // 시군구 경계 그리기
    svg.selectAll('path')
        .data(districtFeatures)
        .enter()
        .append('path')
        .attr('d', path)
        .attr('class', 'detail-district')
        .style('fill', '#e3f2fd')
        .style('stroke', '#1976d2')
        .style('stroke-width', '1.5px')
        .style('opacity', 0)
        .on('mouseover', function(event, d) {
            d3.select(this)
                .style('fill', '#bbdefb')
                .style('stroke-width', '2px');
            
            // 시군구 이름 툴팁 표시
            showTooltip(event, {
                name: d.properties.SIG_KOR_NM,
                products: ['시군구 상세 정보'],
                count: 0
            });
        })
        .on('mouseout', function(event, d) {
            d3.select(this)
                .style('fill', '#e3f2fd')
                .style('stroke-width', '1.5px');
            hideTooltip();
        })
        .transition()
        .duration(500)
        .style('opacity', 1);
    
    // 시군구명 라벨 추가
    svg.selectAll('text')
        .data(districtFeatures)
        .enter()
        .append('text')
        .attr('class', 'detail-district-label')
        .attr('x', d => path.centroid(d)[0])
        .attr('y', d => path.centroid(d)[1])
        .text(d => d.properties.SIG_KOR_NM)
        .style('font-size', '11px')
        .style('text-anchor', 'middle')
        .style('fill', '#1565c0')
        .style('font-weight', 'bold')
        .style('pointer-events', 'none')
        .style('opacity', 0)
        .transition()
        .duration(500)
        .delay(200)
        .style('opacity', 1);
    
    console.log(`${regionName}의 시군구 ${districtFeatures.length}개가 상세 지도에 표시되었습니다.`);
}

// 시군구 상세 지도 숨기기 함수
function hideDistrictDetails() {
    if (currentDetailLayer) {
        currentDetailLayer
            .transition()
            .duration(200)
            .style('opacity', 0)
            .remove();
        currentDetailLayer = null;
    }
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
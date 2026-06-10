// 한반도 GeoJSON 지도 렌더링

// 각 도별 시/군 데이터
const regionCities = {
    '경기도': ['수원시', '성남시', '고양시', '용인시', '부천시', '안산시', '안양시', '남양주시', '화성시', '평택시', '의정부시', '시흥시', '파주시', '광명시', '김포시', '군포시', '이천시', '양주시', '오산시', '구리시', '안성시', '포천시', '의왕시', '하남시', '여주시', '양평군', '동두천시', '과천시', '가평군', '연천군'],
    '강원특별자치도': ['춘천시', '원주시', '강릉시', '동해시', '태백시', '속초시', '삼척시', '홍천군', '횡성군', '영월군', '평창군', '정선군', '철원군', '화천군', '양구군', '인제군', '고성군', '양양군'],
    '충청북도': ['청주시', '충주시', '제천시', '보은군', '옥천군', '영동군', '증평군', '진천군', '괴산군', '음성군', '단양군'],
    '충청남도': ['천안시', '공주시', '보령시', '아산시', '서산시', '논산시', '계룡시', '당진시', '금산군', '부여군', '서천군', '청양군', '홍성군', '예산군', '태안군'],
    '전북특별자치도': ['전주시', '군산시', '익산시', '정읍시', '남원시', '김제시', '완주군', '진안군', '무주군', '장수군', '임실군', '순창군', '고창군', '부안군'],
    '전라남도': ['목포시', '여수시', '순천시', '나주시', '광양시', '담양군', '곡성군', '구례군', '고흥군', '보성군', '화순군', '장흥군', '강진군', '해남군', '영암군', '무안군', '함평군', '영광군', '장성군', '완도군', '진도군', '신안군'],
    '경상북도': ['포항시', '경주시', '김천시', '안동시', '구미시', '영주시', '영천시', '상주시', '문경시', '경산시', '군위군', '의성군', '청송군', '영양군', '영덕군', '청도군', '고령군', '성주군', '칠곡군', '예천군', '봉화군', '울진군', '울릉군'],
    '경상남도': ['창원시', '진주시', '통영시', '사천시', '김해시', '밀양시', '거제시', '양산시', '의령군', '함안군', '창녕군', '고성군', '남해군', '하동군', '산청군', '함양군', '거창군', '합천군'],
    '제주특별자치도': ['제주시', '서귀포시']
};

// 지역별 정보 매핑
const regionMapping = {
    '경기도': {
        file: '경기.geojson',
        name: '경기도',
        color: '#3498db',
        url: 'regions/경기.html'
    },
    '서울특별시': {
        file: '서울.geojson',
        name: '서울특별시',
        color: '#e74c3c',
        url: '#'
    },
    '부산광역시': {
        file: '부산.geojson',
        name: '부산광역시',
        color: '#f39c12',
        url: '#'
    },
    '인천광역시': {
        file: '인천.geojson',
        name: '인천광역시',
        color: '#9b59b6',
        url: '#'
    },
    '대구광역시': {
        file: '대구.geojson',
        name: '대구광역시',
        color: '#1abc9c',
        url: '#'
    },
    '광주광역시': {
        file: '광주.geojson',
        name: '광주광역시',
        color: '#e67e22',
        url: '#'
    },
    '대전광역시': {
        file: '대전.geojson',
        name: '대전광역시',
        color: '#34495e',
        url: '#'
    },
    '울산광역시': {
        file: '울산.geojson',
        name: '울산광역시',
        color: '#95a5a6',
        url: '#'
    },
    '세종특별자치시': {
        file: '세종.geojson',
        name: '세종특별자치시',
        color: '#f1c40f',
        url: '#'
    },
    '강원특별자치도': {
        file: '강원특별자치도.geojson',
        name: '강원특별자치도',
        color: '#27ae60',
        url: '#'
    },
    '충청북도': {
        file: '충북.geojson',
        name: '충청북도',
        color: '#16a085',
        url: '#'
    },
    '충청남도': {
        file: '충남.geojson',
        name: '충청남도',
        color: '#2980b9',
        url: '#'
    },
    '전북특별자치도': {
        file: '전북특별자치도.geojson',
        name: '전북특별자치도',
        color: '#8e44ad',
        url: '#'
    },
    '전라남도': {
        file: '전남.geojson',
        name: '전라남도',
        color: '#d35400',
        url: '#'
    },
    '경상북도': {
        file: '경북.geojson',
        name: '경상북도',
        color: '#c0392b',
        url: '#'
    },
    '경상남도': {
        file: '경남.geojson',
        name: '경상남도',
        color: '#7f8c8d',
        url: '#'
    },
    '제주특별자치도': {
        file: '제주.geojson',
        name: '제주특별자치도',
        color: '#e91e63',
        url: '#'
    }
};

class KoreaMap {
    constructor(containerSelector) {
        this.container = document.querySelector(containerSelector);
        this.svg = null;
        this.width = 800;
        this.height = 1000;
        this.regions = [];
        
        this.init();
    }
    
    init() {
        this.createSVG();
        this.loadRegionData();
    }
    
    createSVG() {
        this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        this.svg.setAttribute('width', '100%');
        this.svg.setAttribute('height', '100%');
        this.svg.setAttribute('viewBox', `0 0 ${this.width} ${this.height}`);
        this.svg.classList.add('korea-map-svg');
        
        // 스타일 추가
        const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
        style.textContent = `
            .region-path {
                stroke: #fff;
                stroke-width: 1;
                cursor: pointer;
                transition: all 0.3s ease;
            }
            .region-path:hover {
                stroke-width: 2;
                filter: brightness(1.1);
                transform-origin: center;
            }
            .region-label {
                font-family: 'Noto Sans KR', sans-serif;
                font-size: 12px;
                font-weight: 500;
                text-anchor: middle;
                pointer-events: none;
                fill: #2c3e50;
            }
        `;
        this.svg.appendChild(style);
        
        this.container.appendChild(this.svg);
    }
    
    async loadRegionData() {
        try {
            const loadPromises = Object.entries(regionMapping).map(async ([regionName, regionInfo]) => {
                try {
                    const response = await fetch(`data/${regionInfo.file}`);
                    if (!response.ok) {
                        console.warn(`Failed to load ${regionInfo.file}`);
                        return null;
                    }
                    const geoData = await response.json();
                    return {
                        name: regionName,
                        data: geoData,
                        info: regionInfo
                    };
                } catch (error) {
                    console.warn(`Error loading ${regionInfo.file}:`, error);
                    return null;
                }
            });
            
            const results = await Promise.all(loadPromises);
            this.regions = results.filter(region => region !== null);
            
            if (this.regions.length > 0) {
                this.renderMap();
            } else {
                this.renderFallbackMap();
            }
        } catch (error) {
            console.error('Error loading region data:', error);
            this.renderFallbackMap();
        }
    }
    
    renderMap() {
        // 모든 지역의 좌표를 수집하여 경계 계산
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        
        this.regions.forEach(region => {
            if (region.data.features) {
                region.data.features.forEach(feature => {
                    if (feature.geometry.type === 'Polygon') {
                        this.processCoordinates(feature.geometry.coordinates[0], coords => {
                            minX = Math.min(minX, coords[0]);
                            maxX = Math.max(maxX, coords[0]);
                            minY = Math.min(minY, coords[1]);
                            maxY = Math.max(maxY, coords[1]);
                        });
                    } else if (feature.geometry.type === 'MultiPolygon') {
                        feature.geometry.coordinates.forEach(polygon => {
                            this.processCoordinates(polygon[0], coords => {
                                minX = Math.min(minX, coords[0]);
                                maxX = Math.max(maxX, coords[0]);
                                minY = Math.min(minY, coords[1]);
                                maxY = Math.max(maxY, coords[1]);
                            });
                        });
                    }
                });
            }
        });
        
        // 투영 함수 생성
        const scaleX = this.width / (maxX - minX);
        const scaleY = this.height / (maxY - minY);
        const scale = Math.min(scaleX, scaleY) * 0.9; // 여백을 위해 0.9 곱함
        
        const centerX = (minX + maxX) / 2;
        const centerY = (minY + maxY) / 2;
        const offsetX = this.width / 2 - centerX * scale;
        const offsetY = this.height / 2 - centerY * scale;
        
        const project = (coords) => [
            coords[0] * scale + offsetX,
            this.height - (coords[1] * scale + offsetY) // Y축 뒤집기
        ];
        
        // 지역별 경로 생성
        this.regions.forEach(region => {
            this.renderRegion(region, project);
        });
    }
    
    processCoordinates(coordinates, callback) {
        coordinates.forEach(coord => {
            if (Array.isArray(coord) && coord.length === 2 && 
                typeof coord[0] === 'number' && typeof coord[1] === 'number') {
                callback(coord);
            }
        });
    }
    
    renderRegion(region, project) {
        const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        group.classList.add('region-group');
        group.setAttribute('data-region', region.name);
        
        let labelX = 0, labelY = 0, pathCount = 0;
        
        if (region.data.features) {
            region.data.features.forEach(feature => {
                if (feature.geometry.type === 'Polygon') {
                    const path = this.createPath(feature.geometry.coordinates, project, region.info);
                    if (path) {
                        group.appendChild(path);
                        const centroid = this.calculateCentroid(feature.geometry.coordinates[0], project);
                        labelX += centroid[0];
                        labelY += centroid[1];
                        pathCount++;
                    }
                } else if (feature.geometry.type === 'MultiPolygon') {
                    feature.geometry.coordinates.forEach(polygon => {
                        const path = this.createPath([polygon], project, region.info);
                        if (path) {
                            group.appendChild(path);
                            const centroid = this.calculateCentroid(polygon[0], project);
                            labelX += centroid[0];
                            labelY += centroid[1];
                            pathCount++;
                        }
                    });
                }
            });
        }
        
        // 지역 라벨 추가
        if (pathCount > 0) {
            const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            label.classList.add('region-label');
            label.setAttribute('x', labelX / pathCount);
            label.setAttribute('y', labelY / pathCount);
            label.textContent = region.info.name;
            group.appendChild(label);
        }
        
        // 이벤트 리스너 추가
        group.addEventListener('click', () => {
            if (region.info.url && region.info.url !== '#') {
                window.location.href = region.info.url;
            } else {
                this.showRegionInfo(region);
            }
        });
        
        group.addEventListener('mouseenter', (event) => {
            // 호버된 요소를 맨 앞으로 가져오기
            this.bringToFront(group);
            // 호버 효과 적용
            group.style.filter = 'brightness(1.2) saturate(1.3)';
            group.style.transform = 'translateY(-2px)';
            group.style.transition = 'all 0.3s ease';
            
            // 시/군/구 목록 표시
            this.showCitiesOverlay(region.info.name, event);
        });
        
        group.addEventListener('mouseleave', () => {
            // 호버 효과 제거
            group.style.filter = '';
            group.style.transform = '';
            
            // 시/군/구 목록 숨기기
            this.hideCitiesOverlay();
        });
        
        this.svg.appendChild(group);
    }
    
    createPath(coordinates, project, regionInfo) {
        if (!coordinates || coordinates.length === 0) return null;
        
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        let pathData = '';
        
        coordinates.forEach((ring, ringIndex) => {
            if (ring && ring.length > 0) {
                ring.forEach((coord, coordIndex) => {
                    if (Array.isArray(coord) && coord.length >= 2) {
                        const projected = project(coord);
                        if (coordIndex === 0) {
                            pathData += `M ${projected[0]} ${projected[1]} `;
                        } else {
                            pathData += `L ${projected[0]} ${projected[1]} `;
                        }
                    }
                });
                if (ring.length > 0) {
                    pathData += 'Z ';
                }
            }
        });
        
        if (pathData) {
            path.setAttribute('d', pathData);
            path.setAttribute('fill', regionInfo.color);
            path.setAttribute('fill-opacity', '0.8');
            path.classList.add('region-path');
            return path;
        }
        
        return null;
    }
    
    calculateCentroid(coordinates, project) {
        if (!coordinates || coordinates.length === 0) return [0, 0];
        
        let x = 0, y = 0, count = 0;
        coordinates.forEach(coord => {
            if (Array.isArray(coord) && coord.length >= 2) {
                const projected = project(coord);
                x += projected[0];
                y += projected[1];
                count++;
            }
        });
        
        return count > 0 ? [x / count, y / count] : [0, 0];
    }
    
    showTooltip(region, event) {
        let tooltip = document.querySelector('.map-tooltip');
        if (!tooltip) {
            tooltip = document.createElement('div');
            tooltip.className = 'map-tooltip';
            document.body.appendChild(tooltip);
        }
        
        tooltip.innerHTML = `
            <strong>${region.info.name}</strong><br>
            <small>클릭하여 상품 보기</small>
        `;
        
        tooltip.style.display = 'block';
        tooltip.style.position = 'fixed';
        tooltip.style.background = 'rgba(0, 0, 0, 0.8)';
        tooltip.style.color = 'white';
        tooltip.style.padding = '8px 12px';
        tooltip.style.borderRadius = '4px';
        tooltip.style.fontSize = '12px';
        tooltip.style.zIndex = '1000';
        tooltip.style.pointerEvents = 'none';
        
        const updatePosition = (e) => {
            tooltip.style.left = (e.clientX + 10) + 'px';
            tooltip.style.top = (e.clientY - 30) + 'px';
        };
        
        updatePosition(event);
        
        const regionGroup = event.currentTarget;
        regionGroup.addEventListener('mousemove', updatePosition);
    }
    
    hideTooltip() {
        const tooltip = document.querySelector('.map-tooltip');
        if (tooltip) {
            tooltip.style.display = 'none';
        }
    }
    
    bringToFront(element) {
        // SVG에서 요소를 맨 뒤로 이동시켜 맨 앞에 렌더링되도록 함
        if (element.parentNode) {
            element.parentNode.appendChild(element);
        }
    }
    
    showCitiesOverlay(regionName, event) {
        const cities = regionCities[regionName];
        
        if (!cities || cities.length === 0) {
            return;
        }
        
        // 기존 오버레이 제거
        this.hideCitiesOverlay();
        
        // 오버레이 컨테이너 생성
        const overlay = document.createElement('div');
        overlay.className = 'cities-overlay';
        overlay.style.cssText = `
            position: absolute;
            top: 20px;
            right: 20px;
            background: rgba(255, 255, 255, 0.95);
            border-radius: 12px;
            padding: 20px;
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
            max-width: 250px;
            max-height: 400px;
            overflow-y: auto;
            z-index: 1000;
            animation: slideInFromRight 0.3s ease;
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.8);
        `;
        
        // 제목
        const title = document.createElement('h3');
        title.textContent = regionName;
        title.style.cssText = `
            margin: 0 0 15px 0;
            font-size: 18px;
            color: #2c3e50;
            font-weight: 700;
            text-align: center;
            border-bottom: 2px solid #3498db;
            padding-bottom: 8px;
        `;
        
        // 시/군/구 목록
        const citiesList = document.createElement('div');
        citiesList.style.cssText = `
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
        `;
        
        cities.forEach(city => {
            const cityTag = document.createElement('span');
            cityTag.textContent = city;
            cityTag.style.cssText = `
                display: inline-block;
                padding: 4px 8px;
                background: linear-gradient(135deg, #3498db, #2980b9);
                color: white;
                border-radius: 12px;
                font-size: 11px;
                font-weight: 500;
                cursor: pointer;
                transition: all 0.2s ease;
                border: 1px solid rgba(255, 255, 255, 0.3);
            `;
            
            cityTag.addEventListener('mouseenter', () => {
                cityTag.style.transform = 'scale(1.05)';
                cityTag.style.background = 'linear-gradient(135deg, #2980b9, #1f5f8b)';
                cityTag.style.boxShadow = '0 2px 8px rgba(52, 152, 219, 0.4)';
            });
            
            cityTag.addEventListener('mouseleave', () => {
                cityTag.style.transform = 'scale(1)';
                cityTag.style.background = 'linear-gradient(135deg, #3498db, #2980b9)';
                cityTag.style.boxShadow = 'none';
            });
            
            cityTag.addEventListener('click', () => {
                alert(`${city} 상품 페이지\n준비 중입니다!`);
            });
            
            citiesList.appendChild(cityTag);
        });
        
        // 오버레이 구성
        overlay.appendChild(title);
        overlay.appendChild(citiesList);
        
        // 애니메이션 CSS 추가 (한 번만)
        if (!document.querySelector('#cities-overlay-styles')) {
            const style = document.createElement('style');
            style.id = 'cities-overlay-styles';
            style.textContent = `
                @keyframes slideInFromRight {
                    from { 
                        opacity: 0;
                        transform: translateX(20px);
                    }
                    to { 
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
                .cities-overlay {
                    scrollbar-width: thin;
                    scrollbar-color: #3498db #f1f1f1;
                }
                .cities-overlay::-webkit-scrollbar {
                    width: 6px;
                }
                .cities-overlay::-webkit-scrollbar-track {
                    background: #f1f1f1;
                    border-radius: 3px;
                }
                .cities-overlay::-webkit-scrollbar-thumb {
                    background: #3498db;
                    border-radius: 3px;
                }
            `;
            document.head.appendChild(style);
        }
        
        // 지도 컨테이너에 추가
        this.container.style.position = 'relative';
        this.container.appendChild(overlay);
    }
    
    hideCitiesOverlay() {
        const overlay = document.querySelector('.cities-overlay');
        if (overlay) {
            overlay.style.animation = 'slideInFromRight 0.2s ease reverse';
            setTimeout(() => {
                if (overlay.parentNode) {
                    overlay.remove();
                }
            }, 200);
        }
    }
    
    showRegionInfo(region) {
        const regionName = region.info.name;
        const cities = regionCities[regionName];
        
        if (!cities || cities.length === 0) {
            alert(`${regionName}\n현재 준비 중인 지역입니다.`);
            return;
        }
        
        alert(`${regionName}\n호버하면 지역 목록을 확인할 수 있습니다.`);
    }
    
    // 더 이상 사용하지 않는 모달 방식 - 호버 오버레이로 대체됨
    
    renderFallbackMap() {
        // GeoJSON 로드에 실패한 경우 기본 한반도 모양 표시
        console.log('Rendering fallback map...');
        
        const fallbackRegions = [
            { name: '경기도', x: 400, y: 300, width: 120, height: 100, color: '#3498db', url: 'regions/경기.html' },
            { name: '서울특별시', x: 420, y: 280, width: 50, height: 50, color: '#e74c3c', url: '#' },
            { name: '인천광역시', x: 350, y: 290, width: 45, height: 45, color: '#9b59b6', url: '#' },
            { name: '강원특별자치도', x: 500, y: 200, width: 150, height: 200, color: '#27ae60', url: '#' },
            { name: '충청북도', x: 350, y: 400, width: 100, height: 80, color: '#16a085', url: '#' },
            { name: '충청남도', x: 250, y: 420, width: 120, height: 100, color: '#2980b9', url: '#' },
            { name: '대전광역시', x: 320, y: 450, width: 40, height: 40, color: '#34495e', url: '#' },
            { name: '세종특별자치시', x: 310, y: 410, width: 35, height: 35, color: '#f1c40f', url: '#' },
            { name: '전북특별자치도', x: 250, y: 550, width: 120, height: 80, color: '#8e44ad', url: '#' },
            { name: '전라남도', x: 200, y: 650, width: 150, height: 120, color: '#d35400', url: '#' },
            { name: '광주광역시', x: 220, y: 680, width: 40, height: 40, color: '#e67e22', url: '#' },
            { name: '경상북도', x: 450, y: 450, width: 150, height: 180, color: '#c0392b', url: '#' },
            { name: '대구광역시', x: 480, y: 520, width: 40, height: 40, color: '#1abc9c', url: '#' },
            { name: '경상남도', x: 400, y: 650, width: 140, height: 100, color: '#7f8c8d', url: '#' },
            { name: '울산광역시', x: 550, y: 600, width: 40, height: 40, color: '#95a5a6', url: '#' },
            { name: '부산광역시', x: 520, y: 720, width: 40, height: 40, color: '#f39c12', url: '#' },
            { name: '제주특별자치도', x: 150, y: 850, width: 80, height: 60, color: '#e91e63', url: '#' }
        ];
        
        fallbackRegions.forEach(region => {
            const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            rect.setAttribute('x', region.x);
            rect.setAttribute('y', region.y);
            rect.setAttribute('width', region.width);
            rect.setAttribute('height', region.height);
            rect.setAttribute('fill', region.color);
            rect.setAttribute('fill-opacity', '0.8');
            rect.setAttribute('stroke', '#fff');
            rect.setAttribute('stroke-width', '2');
            rect.setAttribute('rx', '5');
            rect.classList.add('region-path');
            
            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', region.x + region.width / 2);
            text.setAttribute('y', region.y + region.height / 2 + 5);
            text.setAttribute('text-anchor', 'middle');
            text.setAttribute('fill', '#fff');
            text.setAttribute('font-size', '12');
            text.setAttribute('font-weight', '500');
            text.textContent = region.name;
            
            rect.addEventListener('click', () => {
                if (region.url && region.url !== '#') {
                    window.location.href = region.url;
                } else {
                    this.showRegionInfo({ info: { name: region.name } });
                }
            });
            
            rect.addEventListener('mouseenter', (event) => {
                // 호버된 요소를 맨 앞으로 가져오기
                this.bringToFront(rect);
                this.bringToFront(text);
                
                // 호버 효과 적용
                rect.style.filter = 'brightness(1.2) saturate(1.3)';
                rect.style.transform = 'translateY(-2px) scale(1.02)';
                rect.style.transition = 'all 0.3s ease';
                
                // 시/군/구 목록 표시
                this.showCitiesOverlay(region.name, event);
            });
            
            rect.addEventListener('mouseleave', () => {
                // 호버 효과 제거
                rect.style.filter = '';
                rect.style.transform = '';
                
                // 시/군/구 목록 숨기기
                this.hideCitiesOverlay();
            });
            
            text.addEventListener('mouseenter', (event) => {
                // 호버된 요소를 맨 앞으로 가져오기
                this.bringToFront(rect);
                this.bringToFront(text);
                
                // 호버 효과 적용
                rect.style.filter = 'brightness(1.2) saturate(1.3)';
                rect.style.transform = 'translateY(-2px) scale(1.02)';
                rect.style.transition = 'all 0.3s ease';
                
                // 시/군/구 목록 표시
                this.showCitiesOverlay(region.name, event);
            });
            
            text.addEventListener('mouseleave', () => {
                // 호버 효과 제거
                rect.style.filter = '';
                rect.style.transform = '';
                
                // 시/군/구 목록 숨기기
                this.hideCitiesOverlay();
            });
            
            this.svg.appendChild(rect);
            this.svg.appendChild(text);
        });
    }
}

// DOM 로드 완료 시 지도 초기화
document.addEventListener('DOMContentLoaded', function() {
    const mapContainer = document.querySelector('.korea-map-container');
    if (mapContainer) {
        new KoreaMap('.korea-map-container');
    }
}); 
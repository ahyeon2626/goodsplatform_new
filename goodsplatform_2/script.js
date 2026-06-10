// 지역별 정보 데이터
const regionData = {
    '함경도': {
        name: '함경도',
        description: '한반도 동북부 지역으로 자연의 아름다움과 전통 문화가 깃든 곳입니다.',
        specialties: ['산삼', '송이버섯', '명태', '전통 공예품'],
        color: '#e74c3c'
    },
    '평안도': {
        name: '평안도',
        description: '한반도 서북부 지역으로 풍부한 역사와 문화유산을 가진 곳입니다.',
        specialties: ['인삼', '은행', '배', '전통 직물'],
        color: '#f39c12'
    },
    '황해도': {
        name: '황해도',
        description: '서해안에 위치한 지역으로 해산물과 농산물이 풍부한 곳입니다.',
        specialties: ['조개젓', '새우젓', '쌀', '전통 도자기'],
        color: '#f1c40f'
    },
    '강원도': {
        name: '강원도',
        description: '산과 바다가 어우러진 청정 자연 지역으로 다양한 특산품이 유명합니다.',
        specialties: ['감자', '옥수수', '산나물', '황태'],
        color: '#27ae60'
    },
    '경기도': {
        name: '경기도',
        description: '수도권 중심지로 전통과 현대가 조화롭게 어우러진 곳입니다.',
        specialties: ['쌀', '인삼', '배', '전통 한과'],
        color: '#3498db'
    },
    '충청도': {
        name: '충청도',
        description: '한반도 중부 지역으로 곡창지대이며 다양한 농산물이 풍부합니다.',
        specialties: ['대추', '밤', '감', '전통주'],
        color: '#9b59b6'
    },
    '경상도': {
        name: '경상도',
        description: '한반도 동남부 지역으로 해산물과 전통 문화가 발달한 곳입니다.',
        specialties: ['멸치', '미역', '사과', '한우'],
        color: '#e67e22'
    },
    '전라도': {
        name: '전라도',
        description: '한반도 서남부 지역으로 맛의 고장이며 다양한 음식 문화가 발달한 곳입니다.',
        specialties: ['김치', '젓갈', '배', '전통차'],
        color: '#1abc9c'
    },
    '제주도': {
        name: '제주도',
        description: '아름다운 섬으로 독특한 자연환경과 문화를 가진 특별한 곳입니다.',
        specialties: ['감귤', '흑돼지', '해녀', '전통 공예품'],
        color: '#34495e'
    }
};

// DOM 요소들
let currentSelectedRegion = null;
const regionNameElement = document.getElementById('region-name');
const regionDescriptionElement = document.getElementById('region-description');
const regionButtonElement = document.getElementById('region-button');

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', function() {
    initializeMap();
    setupNavigation();
    addScrollEffects();
});

// 지도 초기화
function initializeMap() {
    const regions = document.querySelectorAll('.region');
    
    regions.forEach(region => {
        region.addEventListener('click', handleRegionClick);
        region.addEventListener('mouseenter', handleRegionHover);
        region.addEventListener('mouseleave', handleRegionLeave);
    });
}

// 지역 클릭 핸들러
function handleRegionClick(event) {
    const regionName = event.target.getAttribute('data-region');
    const regionInfo = regionData[regionName];
    
    if (!regionInfo) return;
    
    // 이전 선택 해제
    if (currentSelectedRegion) {
        currentSelectedRegion.classList.remove('active');
    }
    
    // 새로운 선택
    event.target.classList.add('active');
    currentSelectedRegion = event.target;
    
    // 정보 업데이트
    updateRegionInfo(regionInfo);
    
    // 애니메이션 효과
    animateRegionSelection(event.target);
}

// 지역 호버 핸들러
function handleRegionHover(event) {
    if (!event.target.classList.contains('active')) {
        const regionName = event.target.getAttribute('data-region');
        showTooltip(event, regionName);
    }
}

// 지역 호버 해제 핸들러
function handleRegionLeave(event) {
    hideTooltip();
}

// 지역 정보 업데이트
function updateRegionInfo(regionInfo) {
    regionNameElement.textContent = regionInfo.name;
    regionDescriptionElement.innerHTML = `
        ${regionInfo.description}<br><br>
        <strong>주요 특산품:</strong> ${regionInfo.specialties.join(', ')}
    `;
    
    regionButtonElement.style.display = 'block';
    regionButtonElement.onclick = () => navigateToRegion(regionInfo.name);
    
    // 애니메이션 효과
    const regionInfoContainer = document.querySelector('.region-info');
    regionInfoContainer.style.transform = 'scale(0.95)';
    regionInfoContainer.style.opacity = '0.7';
    
    setTimeout(() => {
        regionInfoContainer.style.transform = 'scale(1)';
        regionInfoContainer.style.opacity = '1';
    }, 150);
}

// 지역 선택 애니메이션
function animateRegionSelection(element) {
    // 펄스 효과
    element.style.transformOrigin = 'center';
    element.style.animation = 'none';
    
    setTimeout(() => {
        element.style.animation = 'pulse 2s infinite';
    }, 100);
    
    // 선택된 지역으로 스크롤
    element.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
    });
}

// 툴팁 표시
function showTooltip(event, regionName) {
    let tooltip = document.getElementById('region-tooltip');
    
    if (!tooltip) {
        tooltip = document.createElement('div');
        tooltip.id = 'region-tooltip';
        tooltip.style.cssText = `
            position: absolute;
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 8px 12px;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 500;
            z-index: 1000;
            pointer-events: none;
            opacity: 0;
            transition: opacity 0.3s ease;
            white-space: nowrap;
        `;
        document.body.appendChild(tooltip);
    }
    
    tooltip.textContent = regionName;
    tooltip.style.left = event.pageX + 10 + 'px';
    tooltip.style.top = event.pageY - 10 + 'px';
    tooltip.style.opacity = '1';
}

// 툴팁 숨기기
function hideTooltip() {
    const tooltip = document.getElementById('region-tooltip');
    if (tooltip) {
        tooltip.style.opacity = '0';
    }
}

// 지역 페이지로 이동
function navigateToRegion(regionName) {
    // 각 지역별 굿즈 페이지로 이동
    const regionPage = `regions/${regionName.replace('도', '')}.html`;
    
    // 페이지 전환 효과
    document.body.style.opacity = '0.8';
    
    setTimeout(() => {
        window.location.href = regionPage;
    }, 300);
}

// 내비게이션 설정
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav a');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            if (href.startsWith('#')) {
                e.preventDefault();
                const targetSection = document.querySelector(href === '#home' ? '.hero' : href);
                
                if (targetSection) {
                    targetSection.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });
}

// 스크롤 효과 추가
function addScrollEffects() {
    let lastScrollTop = 0;
    const header = document.querySelector('.header');
    
    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // 헤더 스크롤 효과
        if (scrollTop > lastScrollTop && scrollTop > 100) {
            header.style.transform = 'translateY(-100%)';
        } else {
            header.style.transform = 'translateY(0)';
        }
        
        lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
        
        // 요소들 페이드인 효과
        animateOnScroll();
    });
}

// 스크롤 시 애니메이션
function animateOnScroll() {
    const elements = document.querySelectorAll('.feature-card, .hero, .map-section');
    
    elements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;
        const elementVisible = 150;
        
        if (elementTop < window.innerHeight - elementVisible) {
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }
    });
}

// 키보드 네비게이션 지원
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && currentSelectedRegion) {
        // ESC 키로 선택 해제
        currentSelectedRegion.classList.remove('active');
        currentSelectedRegion = null;
        
        regionNameElement.textContent = '지역을 선택해주세요';
        regionDescriptionElement.textContent = '한반도 지도에서 원하는 지역을 클릭해보세요.';
        regionButtonElement.style.display = 'none';
    }
});

// 초기 페이드인 효과
window.addEventListener('load', function() {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
    
    // 초기 애니메이션 설정
    const animatedElements = document.querySelectorAll('.feature-card, .hero, .map-section');
    animatedElements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    });
    
    // 약간의 지연 후 애니메이션 실행
    setTimeout(animateOnScroll, 200);
}); 
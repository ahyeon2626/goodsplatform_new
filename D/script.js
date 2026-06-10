// DOM 요소들
const tooltip = document.getElementById('tooltip');
const regionPoints = document.querySelectorAll('.region-point');
const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
const nav = document.querySelector('.nav');
const userMenu = document.querySelector('.user-menu');

// 지역별 정보 데이터
const regionData = {
    '서울': {
        title: '서울특별시',
        description: '전통과 현대가 어우러진 특별한 굿즈'
    },
    '강원도': {
        title: '강원도',
        description: '청정 자연의 수제 공예품과 특산물'
    },
    '충청도': {
        title: '충청도',
        description: '넉넉한 인심이 담긴 전통 굿즈'
    },
    '경상도': {
        title: '경상도',
        description: '역사와 문화가 살아있는 특별한 상품'
    },
    '전라도': {
        title: '전라도',
        description: '풍요로운 맛과 멋이 담긴 굿즈'
    },
    '제주도': {
        title: '제주도',
        description: '청정 섬의 자연이 만든 특산품'
    }
};

// 지역 포인트 호버 이벤트
regionPoints.forEach(point => {
    point.addEventListener('mouseenter', (e) => {
        const region = e.target.getAttribute('data-region');
        const data = regionData[region];
        
        if (data) {
            tooltip.querySelector('.tooltip-title').textContent = data.title;
            tooltip.querySelector('.tooltip-desc').textContent = data.description;
            
            // 툴팁 위치 설정
            const rect = e.target.getBoundingClientRect();
            const mapContainer = document.querySelector('.map-container');
            const mapRect = mapContainer.getBoundingClientRect();
            
            tooltip.style.left = `${rect.left - mapRect.left + rect.width/2 - 75}px`;
            tooltip.style.top = `${rect.top - mapRect.top - 60}px`;
            
            tooltip.classList.add('show');
        }
    });
    
    point.addEventListener('mouseleave', () => {
        tooltip.classList.remove('show');
    });
    
    // 클릭 이벤트 (지역별 상품 페이지로 이동)
    point.addEventListener('click', (e) => {
        const region = e.target.getAttribute('data-region');
        console.log(`${region} 상품 페이지로 이동`);
        // 실제 구현 시에는 해당 지역 상품 페이지로 라우팅
    });
});

// 모바일 메뉴 토글
let isMenuOpen = false;

mobileMenuToggle.addEventListener('click', () => {
    isMenuOpen = !isMenuOpen;
    
    if (isMenuOpen) {
        nav.style.display = 'block';
        userMenu.style.display = 'block';
        nav.style.position = 'absolute';
        nav.style.top = '100%';
        nav.style.left = '0';
        nav.style.right = '0';
        nav.style.background = 'white';
        nav.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
        nav.style.padding = '1rem';
        
        userMenu.style.position = 'absolute';
        userMenu.style.top = '150%';
        userMenu.style.left = '0';
        userMenu.style.right = '0';
        userMenu.style.background = 'white';
        userMenu.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
        userMenu.style.padding = '1rem';
        userMenu.style.justifyContent = 'center';
        
        // 햄버거 메뉴 애니메이션
        const spans = mobileMenuToggle.querySelectorAll('span');
        spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(7px, -6px)';
    } else {
        nav.style.display = 'none';
        userMenu.style.display = 'none';
        
        // 햄버거 메뉴 원상복구
        const spans = mobileMenuToggle.querySelectorAll('span');
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
    }
});

// 스크롤 애니메이션
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('fade-in-up');
        }
    });
}, observerOptions);

// 애니메이션을 적용할 요소들 관찰
document.addEventListener('DOMContentLoaded', () => {
    const animateElements = document.querySelectorAll('.feature-card, .region-card, .section-title');
    animateElements.forEach(el => observer.observe(el));
});

// 헤더 스크롤 효과
let lastScrollTop = 0;
const header = document.querySelector('.header');

window.addEventListener('scroll', () => {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    // 스크롤 다운 시 헤더 투명도 증가
    if (scrollTop > 100) {
        header.style.background = 'rgba(255, 255, 255, 0.98)';
        header.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    } else {
        header.style.background = 'rgba(255, 255, 255, 0.95)';
        header.style.boxShadow = 'none';
    }
    
    lastScrollTop = scrollTop;
});

// 부드러운 스크롤
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// 버튼 클릭 이벤트
document.addEventListener('DOMContentLoaded', () => {
    // 지역별 굿즈 둘러보기 버튼
    const exploreBtn = document.querySelector('.btn-primary');
    if (exploreBtn) {
        exploreBtn.addEventListener('click', () => {
            console.log('지역별 굿즈 페이지로 이동');
            // 실제 구현 시에는 상품 목록 페이지로 라우팅
        });
    }
    
    // 베스트 상품 보기 버튼
    const bestBtn = document.querySelector('.btn-secondary');
    if (bestBtn) {
        bestBtn.addEventListener('click', () => {
            console.log('베스트 상품 페이지로 이동');
            // 실제 구현 시에는 베스트 상품 페이지로 라우팅
        });
    }
    
    // 지역 카드 클릭 이벤트
    const regionCards = document.querySelectorAll('.region-card');
    regionCards.forEach(card => {
        card.addEventListener('click', () => {
            const regionName = card.querySelector('h4').textContent;
            console.log(`${regionName} 상품 페이지로 이동`);
            // 실제 구현 시에는 해당 지역 상품 페이지로 라우팅
        });
        
        // 호버 효과 강화
        card.addEventListener('mouseenter', () => {
            card.style.cursor = 'pointer';
        });
    });
});

// 로딩 애니메이션
window.addEventListener('load', () => {
    // 페이지 로딩 완료 후 애니메이션 시작
    const heroElements = document.querySelectorAll('.hero-title, .hero-description, .hero-buttons');
    heroElements.forEach((el, index) => {
        setTimeout(() => {
            el.classList.add('fade-in-up');
        }, index * 200);
    });
    
    // 한국 지도 애니메이션
    const koreaMap = document.querySelector('.korea-map');
    if (koreaMap) {
        setTimeout(() => {
            koreaMap.style.opacity = '0';
            koreaMap.style.transform = 'scale(0.8)';
            koreaMap.style.transition = 'all 0.8s ease';
            
            setTimeout(() => {
                koreaMap.style.opacity = '1';
                koreaMap.style.transform = 'scale(1)';
            }, 100);
        }, 500);
    }
});

// 윈도우 리사이즈 이벤트
window.addEventListener('resize', () => {
    // 모바일 메뉴가 열려있을 때 데스크톱으로 전환되면 메뉴 숨기기
    if (window.innerWidth > 768 && isMenuOpen) {
        nav.style.display = 'flex';
        userMenu.style.display = 'flex';
        nav.style.position = 'static';
        userMenu.style.position = 'static';
        nav.style.background = 'none';
        userMenu.style.background = 'none';
        nav.style.boxShadow = 'none';
        userMenu.style.boxShadow = 'none';
        nav.style.padding = '0';
        userMenu.style.padding = '0';
        
        isMenuOpen = false;
        
        // 햄버거 메뉴 원상복구
        const spans = mobileMenuToggle.querySelectorAll('span');
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
    }
});

// 마우스 커서 효과 (한국 지도)
const mapContainer = document.querySelector('.map-container');
if (mapContainer) {
    mapContainer.addEventListener('mousemove', (e) => {
        const rect = mapContainer.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        
        // 지도에 미묘한 3D 효과
        const koreaMap = document.querySelector('.korea-map');
        const rotateX = (y - 50) * 0.1;
        const rotateY = (x - 50) * 0.1;
        
        koreaMap.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });
    
    mapContainer.addEventListener('mouseleave', () => {
        const koreaMap = document.querySelector('.korea-map');
        koreaMap.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    });
}

// 스크롤 진행률 표시 (선택사항)
const createScrollProgress = () => {
    const progressBar = document.createElement('div');
    progressBar.style.position = 'fixed';
    progressBar.style.top = '0';
    progressBar.style.left = '0';
    progressBar.style.width = '0%';
    progressBar.style.height = '3px';
    progressBar.style.background = 'linear-gradient(90deg, #2563eb, #fbbf24)';
    progressBar.style.zIndex = '9999';
    progressBar.style.transition = 'width 0.1s ease';
    
    document.body.appendChild(progressBar);
    
    window.addEventListener('scroll', () => {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        progressBar.style.width = scrolled + '%';
    });
};

// 스크롤 진행률 바 생성
document.addEventListener('DOMContentLoaded', createScrollProgress); 
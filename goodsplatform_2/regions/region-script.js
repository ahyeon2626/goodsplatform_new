// 지역별 굿즈 페이지 JavaScript

// 장바구니 아이템 관리
let cartItems = [];

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', function() {
    initializeRegionPage();
    setupProductInteractions();
    addScrollEffects();
});

// 지역 페이지 초기화
function initializeRegionPage() {
    // 장바구니 버튼 이벤트 리스너 설정
    const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');
    addToCartButtons.forEach(button => {
        button.addEventListener('click', handleAddToCart);
    });
    
    // 상품 카드 호버 효과
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(card => {
        card.addEventListener('mouseenter', handleProductHover);
        card.addEventListener('mouseleave', handleProductLeave);
    });
    
    // 부드러운 스크롤 내비게이션
    setupSmoothScrolling();
}

// 상품 상호작용 설정
function setupProductInteractions() {
    const products = document.querySelectorAll('.product-card');
    
    products.forEach(product => {
        // 상품 클릭 시 상세 정보 표시
        product.addEventListener('click', function(e) {
            if (!e.target.classList.contains('add-to-cart-btn')) {
                showProductModal(product);
            }
        });
    });
}

// 장바구니 추가 처리
function handleAddToCart(event) {
    event.preventDefault();
    event.stopPropagation();
    
    const productCard = event.target.closest('.product-card');
    const productName = productCard.querySelector('.product-name').textContent;
    const productPrice = productCard.querySelector('.product-price').textContent;
    const productImage = productCard.querySelector('.product-placeholder').textContent;
    
    const product = {
        id: Date.now(),
        name: productName,
        price: productPrice,
        image: productImage,
        quantity: 1
    };
    
    // 장바구니에 추가
    addToCart(product);
    
    // 버튼 애니메이션
    animateAddToCart(event.target);
    
    // 알림 표시
    showCartNotification(productName);
}

// 장바구니에 상품 추가
function addToCart(product) {
    const existingItem = cartItems.find(item => item.name === product.name);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cartItems.push(product);
    }
    
    // 로컬 스토리지에 저장
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
    
    // 장바구니 카운트 업데이트
    updateCartCount();
}

// 장바구니 카운트 업데이트
function updateCartCount() {
    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountElement = document.querySelector('.cart-count');
    
    if (cartCountElement) {
        cartCountElement.textContent = totalItems;
        cartCountElement.style.display = totalItems > 0 ? 'inline' : 'none';
    }
}

// 장바구니 추가 버튼 애니메이션
function animateAddToCart(button) {
    const originalText = button.textContent;
    button.textContent = '추가됨!';
    button.style.background = 'linear-gradient(45deg, #27ae60, #2ecc71)';
    button.disabled = true;
    
    setTimeout(() => {
        button.textContent = originalText;
        button.style.background = 'linear-gradient(45deg, #3498db, #2980b9)';
        button.disabled = false;
    }, 1500);
}

// 장바구니 알림 표시
function showCartNotification(productName) {
    // 기존 알림 제거
    const existingNotification = document.querySelector('.cart-notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // 새 알림 생성
    const notification = document.createElement('div');
    notification.className = 'cart-notification';
    notification.innerHTML = `
        <strong>${productName}</strong>이(가) 장바구니에 추가되었습니다!
    `;
    
    document.body.appendChild(notification);
    
    // 애니메이션 표시
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    // 3초 후 자동 숨김
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// 상품 호버 효과
function handleProductHover(event) {
    const card = event.currentTarget;
    const image = card.querySelector('.product-image');
    
    // 이미지 확대 효과
    image.style.transform = 'scale(1.05)';
    
    // 그림자 효과 강화
    card.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.2)';
}

// 상품 호버 해제
function handleProductLeave(event) {
    const card = event.currentTarget;
    const image = card.querySelector('.product-image');
    
    // 원래 상태로 복원
    image.style.transform = 'scale(1)';
    card.style.boxShadow = '0 5px 15px rgba(0, 0, 0, 0.1)';
}

// 상품 모달 표시
function showProductModal(productCard) {
    const productName = productCard.querySelector('.product-name').textContent;
    const productDescription = productCard.querySelector('.product-description').textContent;
    const productPrice = productCard.querySelector('.product-price').textContent;
    const productImage = productCard.querySelector('.product-placeholder').textContent;
    
    // 모달 HTML 생성
    const modalHTML = `
        <div class="product-modal-overlay">
            <div class="product-modal">
                <div class="modal-header">
                    <h3>${productName}</h3>
                    <button class="close-modal">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="modal-image">
                        <div class="modal-product-placeholder">${productImage}</div>
                    </div>
                    <div class="modal-info">
                        <p class="modal-description">${productDescription}</p>
                        <div class="modal-price">${productPrice}</div>
                        <div class="modal-actions">
                            <button class="modal-add-to-cart">장바구니 담기</button>
                            <button class="modal-buy-now">바로 구매</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // 모달 추가
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // 모달 이벤트 리스너
    const modal = document.querySelector('.product-modal-overlay');
    const closeBtn = modal.querySelector('.close-modal');
    const addToCartBtn = modal.querySelector('.modal-add-to-cart');
    
    closeBtn.addEventListener('click', closeProductModal);
    modal.addEventListener('click', function(e) {
        if (e.target === modal) closeProductModal();
    });
    
    addToCartBtn.addEventListener('click', function() {
        const product = {
            id: Date.now(),
            name: productName,
            price: productPrice,
            image: productImage,
            quantity: 1
        };
        addToCart(product);
        showCartNotification(productName);
        closeProductModal();
    });
    
    // 모달 표시 애니메이션
    setTimeout(() => {
        modal.style.opacity = '1';
        modal.querySelector('.product-modal').style.transform = 'translateY(0)';
    }, 10);
}

// 상품 모달 닫기
function closeProductModal() {
    const modal = document.querySelector('.product-modal-overlay');
    if (modal) {
        modal.style.opacity = '0';
        modal.querySelector('.product-modal').style.transform = 'translateY(-50px)';
        setTimeout(() => {
            modal.remove();
        }, 300);
    }
}

// 부드러운 스크롤 설정
function setupSmoothScrolling() {
    const navLinks = document.querySelectorAll('nav a[href^="#"]');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// 스크롤 효과 추가
function addScrollEffects() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // 관찰할 요소들
    const elementsToObserve = document.querySelectorAll('.product-card, .region-info-section');
    elementsToObserve.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(element);
    });
}

// 페이지 로드 완료 시 초기화
window.addEventListener('load', function() {
    // 로컬 스토리지에서 장바구니 아이템 로드
    const savedCartItems = localStorage.getItem('cartItems');
    if (savedCartItems) {
        cartItems = JSON.parse(savedCartItems);
        updateCartCount();
    }
    
    // 페이지 페이드인 효과
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});

// 키보드 네비게이션 지원
document.addEventListener('keydown', function(e) {
    // ESC 키로 모달 닫기
    if (e.key === 'Escape') {
        const modal = document.querySelector('.product-modal-overlay');
        if (modal) {
            closeProductModal();
        }
    }
});

// 모달 스타일을 동적으로 추가
const modalStyles = `
<style>
.product-modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.8);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 2000;
    opacity: 0;
    transition: opacity 0.3s ease;
}

.product-modal {
    background: white;
    border-radius: 15px;
    max-width: 600px;
    width: 90%;
    max-height: 80vh;
    overflow-y: auto;
    transform: translateY(-50px);
    transition: transform 0.3s ease;
}

.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem;
    border-bottom: 1px solid #eee;
}

.modal-header h3 {
    margin: 0;
    color: #2c3e50;
}

.close-modal {
    background: none;
    border: none;
    font-size: 2rem;
    color: #7f8c8d;
    cursor: pointer;
    transition: color 0.3s ease;
}

.close-modal:hover {
    color: #e74c3c;
}

.modal-body {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
    padding: 1.5rem;
}

.modal-image {
    display: flex;
    justify-content: center;
    align-items: center;
    background: linear-gradient(135deg, #e8f4f8, #d1ecf1);
    border-radius: 10px;
    min-height: 200px;
}

.modal-product-placeholder {
    font-size: 5rem;
    opacity: 0.8;
}

.modal-description {
    color: #7f8c8d;
    line-height: 1.6;
    margin-bottom: 1rem;
}

.modal-price {
    font-size: 1.5rem;
    font-weight: 700;
    color: #e74c3c;
    margin-bottom: 1.5rem;
}

.modal-actions {
    display: flex;
    gap: 1rem;
}

.modal-add-to-cart,
.modal-buy-now {
    flex: 1;
    padding: 12px;
    border: none;
    border-radius: 8px;
    font-size: 1rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.3s ease;
}

.modal-add-to-cart {
    background: linear-gradient(45deg, #3498db, #2980b9);
    color: white;
}

.modal-buy-now {
    background: linear-gradient(45deg, #e74c3c, #c0392b);
    color: white;
}

.modal-add-to-cart:hover,
.modal-buy-now:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

@media (max-width: 768px) {
    .modal-body {
        grid-template-columns: 1fr;
    }
    
    .product-modal {
        margin: 1rem;
        width: calc(100% - 2rem);
    }
}
</style>
`;

// 스타일을 head에 추가
document.head.insertAdjacentHTML('beforeend', modalStyles); 
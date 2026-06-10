// 전역 변수
let currentUser = null;
let cart = [];

// 페이지 로드 시 실행
document.addEventListener('DOMContentLoaded', function() {
    // 로컬 스토리지에서 사용자 정보 확인
    checkUserLogin();
    
    // 장바구니 정보 로드
    loadCart();
    
    // 폼 이벤트 리스너 등록
    setupFormListeners();
});

// 사용자 로그인 상태 확인
function checkUserLogin() {
    const userData = localStorage.getItem('currentUser');
    const token = localStorage.getItem('authToken');
    
    if (userData && token) {
        currentUser = JSON.parse(userData);
        updateNavigation();
    } else {
        // 토큰이 없으면 로그인 상태 해제
        currentUser = null;
        localStorage.removeItem('currentUser');
        localStorage.removeItem('authToken');
    }
}

// 네비게이션 업데이트 (로그인 상태에 따라)
function updateNavigation() {
    const nav = document.querySelector('.nav ul');
    if (currentUser && nav) {
        // 로그인된 상태
        nav.innerHTML = `
            <li><a href="index.html">홈</a></li>
            <li><a href="products.html">제품</a></li>
            <li><a href="#" onclick="showCart()">장바구니 (${cart.length})</a></li>
            <li><a href="#" onclick="logout()">로그아웃</a></li>
            <li style="color: #3498db;">환영합니다, ${currentUser.name}님!</li>
        `;
    }
}

// 폼 이벤트 리스너 설정
function setupFormListeners() {
    // 로그인 폼
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // 회원가입 폼
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
}

// 로그인 처리
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    try {
        // 서버에 로그인 요청
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const result = await response.json();
        
        if (result.success) {
            // 로그인 성공
            currentUser = result.user;
            localStorage.setItem('currentUser', JSON.stringify(result.user));
            localStorage.setItem('authToken', result.token);
            
            showAlert('loginAlert', result.message, 'success');
            
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        } else {
            // 로그인 실패
            showAlert('loginAlert', result.message, 'error');
        }
    } catch (error) {
        console.error('로그인 오류:', error);
        showAlert('loginAlert', '서버 오류가 발생했습니다. 다시 시도해주세요.', 'error');
    }
}

// 회원가입 처리
async function handleRegister(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const userData = {
        name: formData.get('fullName'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        company: formData.get('company'),
        password: formData.get('password')
    };
    
    const confirmPassword = formData.get('confirmPassword');
    const agreeTerms = formData.get('agreeTerms');
    
    // 유효성 검사
    if (userData.password !== confirmPassword) {
        showAlert('registerAlert', '비밀번호가 일치하지 않습니다.', 'error');
        return;
    }
    
    if (!agreeTerms) {
        showAlert('registerAlert', '이용약관에 동의해주세요.', 'error');
        return;
    }
    
    try {
        // 서버에 회원가입 요청
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showAlert('registerAlert', result.message + ' 로그인 페이지로 이동합니다.', 'success');
            
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        } else {
            showAlert('registerAlert', result.message, 'error');
        }
    } catch (error) {
        console.error('회원가입 오류:', error);
        showAlert('registerAlert', '서버 오류가 발생했습니다. 다시 시도해주세요.', 'error');
    }
}

// 로그아웃
function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
    cart = [];
    localStorage.removeItem('cart');
    window.location.href = 'index.html';
}

// 비밀번호 찾기 (임시 기능)
function forgotPassword() {
    alert('비밀번호 찾기 기능은 준비 중입니다.\n고객센터(02-1234-5678)로 문의해주세요.');
}

// 장바구니에 상품 추가
function addToCart(productId, productName, price) {
    if (!currentUser) {
        alert('로그인이 필요한 서비스입니다.');
        window.location.href = 'login.html';
        return;
    }
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: productId,
            name: productName,
            price: price,
            quantity: 1
        });
    }
    
    saveCart();
    updateNavigation();
    alert(`${productName}이(가) 장바구니에 추가되었습니다.`);
}

// 바로 구매
function buyNow(productId) {
    if (!currentUser) {
        alert('로그인이 필요한 서비스입니다.');
        window.location.href = 'login.html';
        return;
    }
    
    alert('주문 기능은 준비 중입니다.\n고객센터(02-1234-5678)로 문의해주세요.');
}

// 장바구니 보기
function showCart() {
    if (cart.length === 0) {
        alert('장바구니가 비어있습니다.');
        return;
    }
    
    let cartContent = '🛒 장바구니 내용:\n\n';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        cartContent += `${item.name}\n수량: ${item.quantity}개\n가격: ₩${itemTotal.toLocaleString()}\n\n`;
        total += itemTotal;
    });
    
    cartContent += `총 금액: ₩${total.toLocaleString()}`;
    
    if (confirm(cartContent + '\n\n주문하시겠습니까?')) {
        alert('주문 기능은 준비 중입니다.\n고객센터(02-1234-5678)로 문의해주세요.');
    }
}

// 장바구니 저장
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// 장바구니 로드
function loadCart() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
}

// 알림 메시지 표시
function showAlert(elementId, message, type) {
    const alertElement = document.getElementById(elementId);
    if (alertElement) {
        alertElement.textContent = message;
        alertElement.className = `alert alert-${type}`;
        alertElement.style.display = 'block';
        
        // 3초 후 자동 숨김
        setTimeout(() => {
            alertElement.style.display = 'none';
        }, 3000);
    }
}

// 제품 상세 정보 (추후 확장 가능)
const products = {
    small: {
        id: 'small',
        name: '소형 검정비닐봉지',
        size: '20cm x 30cm',
        thickness: '0.03mm',
        capacity: '약 2-3kg',
        usage: '소형 쓰레기, 음식물 포장',
        price: 5000
    },
    medium: {
        id: 'medium',
        name: '중형 검정비닐봉지',
        size: '30cm x 40cm',
        thickness: '0.04mm',
        capacity: '약 5-7kg',
        usage: '일반 쓰레기, 의류 포장',
        price: 8000
    },
    large: {
        id: 'large',
        name: '대형 검정비닐봉지',
        size: '40cm x 50cm',
        thickness: '0.05mm',
        capacity: '약 10-15kg',
        usage: '대형 쓰레기, 이사 포장',
        price: 12000
    },
    xlarge: {
        id: 'xlarge',
        name: '특대형 검정비닐봉지',
        size: '50cm x 70cm',
        thickness: '0.06mm',
        capacity: '약 20-25kg',
        usage: '산업용, 대용량 포장',
        price: 18000
    }
};

// 모바일 메뉴 토글 (반응형 대응)
function toggleMobileMenu() {
    const nav = document.querySelector('.nav');
    nav.classList.toggle('mobile-active');
}

// 스크롤 시 헤더 효과
window.addEventListener('scroll', function() {
    const header = document.querySelector('.header');
    if (window.scrollY > 100) {
        header.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
        header.style.backdropFilter = 'blur(10px)';
    } else {
        header.style.backgroundColor = '#ffffff';
        header.style.backdropFilter = 'none';
    }
});

// 폼 유효성 검사 강화
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePhone(phone) {
    const re = /^01[0-9]-\d{4}-\d{4}$/;
    return re.test(phone);
}

// 실시간 폼 유효성 검사
document.addEventListener('input', function(e) {
    if (e.target.type === 'email') {
        const isValid = validateEmail(e.target.value);
        e.target.style.borderColor = isValid ? '#27ae60' : '#e74c3c';
    }
    
    if (e.target.name === 'phone') {
        const isValid = validatePhone(e.target.value);
        e.target.style.borderColor = isValid ? '#27ae60' : '#e74c3c';
    }
    
    if (e.target.name === 'confirmPassword') {
        const password = document.getElementById('password').value;
        const isValid = e.target.value === password;
        e.target.style.borderColor = isValid ? '#27ae60' : '#e74c3c';
    }
});

// 이용약관 보기
function showTerms() {
    const termsContent = `
<h3>이용약관</h3>

<h4>제1조 (목적)</h4>
<p>이 약관은 (주)중부화학(이하 "회사")이 제공하는 비닐봉지 온라인 판매 서비스의 이용조건 및 절차, 회사와 이용자의 권리, 의무, 책임사항과 기타 필요한 사항을 규정함을 목적으로 합니다.</p>

<h4>제2조 (정의)</h4>
<p>1. "서비스"라 함은 회사가 제공하는 비닐봉지 온라인 판매 및 관련 서비스를 의미합니다.</p>
<p>2. "이용자"라 함은 이 약관에 따라 회사가 제공하는 서비스를 받는 회원 및 비회원을 말합니다.</p>
<p>3. "회원"이라 함은 회사에 개인정보를 제공하여 회원등록을 한 자로서, 회사의 정보를 지속적으로 제공받으며, 회사가 제공하는 서비스를 계속적으로 이용할 수 있는 자를 말합니다.</p>

<h4>제3조 (약관의 효력 및 변경)</h4>
<p>1. 이 약관은 서비스 화면에 게시하거나 기타의 방법으로 이용자에게 공지함으로써 효력을 발생합니다.</p>
<p>2. 회사는 필요하다고 인정되는 경우 이 약관을 변경할 수 있으며, 변경된 약관은 제1항과 같은 방법으로 공지 또는 통지함으로써 효력을 발생합니다.</p>

<h4>제4조 (서비스의 제공 및 변경)</h4>
<p>1. 회사는 다음과 같은 업무를 수행합니다.</p>
<p>- 비닐봉지 판매 서비스</p>
<p>- 주문 및 배송 서비스</p>
<p>- 고객상담 서비스</p>
<p>- 기타 회사가 정하는 업무</p>

<h4>제5조 (서비스의 중단)</h4>
<p>1. 회사는 컴퓨터 등 정보통신설비의 보수점검, 교체 및 고장, 통신의 두절 등의 사유가 발생한 경우에는 서비스의 제공을 일시적으로 중단할 수 있습니다.</p>
<p>2. 제1항에 의한 서비스 중단의 경우에는 회사는 제8조에 정한 방법으로 이용자에게 통지합니다.</p>

<h4>제6조 (회원가입)</h4>
<p>1. 이용자는 회사가 정한 가입 양식에 따라 회원정보를 기입한 후 이 약관에 동의한다는 의사표시를 함으로서 회원가입을 신청합니다.</p>
<p>2. 회사는 제1항과 같이 회원으로 가입할 것을 신청한 이용자 중 다음 각호에 해당하지 않는 한 회원으로 등록합니다.</p>

<h4>제7조 (개인정보보호)</h4>
<p>회사는 이용자의 개인정보를 보호하기 위해 개인정보처리방침을 수립하고 이를 준수합니다.</p>
    `;
    
    showModal('이용약관', termsContent);
}

// 개인정보처리방침 보기
function showPrivacyPolicy() {
    const privacyContent = `
<h3>개인정보처리방침</h3>

<h4>제1조 (개인정보의 처리목적)</h4>
<p>(주)중부화학은 다음의 목적을 위하여 개인정보를 처리합니다. 처리하고 있는 개인정보는 다음의 목적 이외의 용도로는 이용되지 않으며, 이용 목적이 변경되는 경우에는 개인정보보호법 제18조에 따라 별도의 동의를 받는 등 필요한 조치를 이행할 예정입니다.</p>
<p>1. 회원가입 및 관리: 회원 가입의사 확인, 회원제 서비스 제공에 따른 본인 식별·인증, 회원자격 유지·관리, 서비스 부정이용 방지 목적</p>
<p>2. 재화 또는 서비스 제공: 물품배송, 서비스 제공, 계약서·청구서 발송, 콘텐츠 제공, 맞춤서비스 제공, 본인인증, 연령인증, 요금결제·정산 목적</p>
<p>3. 고충처리: 민원인의 신원 확인, 민원사항 확인, 사실조사를 위한 연락·통지, 처리결과 통보 목적</p>

<h4>제2조 (개인정보의 처리 및 보유기간)</h4>
<p>① 회사는 법령에 따른 개인정보 보유·이용기간 또는 정보주체로부터 개인정보를 수집시에 동의받은 개인정보 보유·이용기간 내에서 개인정보를 처리·보유합니다.</p>
<p>② 각각의 개인정보 처리 및 보유 기간은 다음과 같습니다.</p>
<p>1. 회원가입 및 관리: 회원탈퇴시까지</p>
<p>2. 재화 또는 서비스 제공: 재화·서비스 공급완료 및 요금결제·정산 완료시까지</p>

<h4>제3조 (처리하는 개인정보의 항목)</h4>
<p>① 회사는 다음의 개인정보 항목을 처리하고 있습니다.</p>
<p>1. 필수항목: 이름, 이메일, 전화번호, 비밀번호</p>
<p>2. 선택항목: 회사명</p>

<h4>제4조 (개인정보의 제3자 제공)</h4>
<p>① 회사는 정보주체의 개인정보를 제1조(개인정보의 처리목적)에서 명시한 범위 내에서만 처리하며, 정보주체의 동의, 법률의 특별한 규정 등 개인정보보호법 제17조 및 제18조에 해당하는 경우에만 개인정보를 제3자에게 제공합니다.</p>

<h4>제5조 (개인정보처리의 위탁)</h4>
<p>① 회사는 원활한 개인정보 업무처리를 위하여 다음과 같이 개인정보 처리업무를 위탁하고 있습니다.</p>
<p>1. 배송업무: 위탁받는 자(수탁자), 위탁하는 업무의 내용, 위탁기간</p>

<h4>제6조 (정보주체의 권리·의무 및 행사방법)</h4>
<p>① 정보주체는 회사에 대해 언제든지 다음 각 호의 개인정보 보호 관련 권리를 행사할 수 있습니다.</p>
<p>1. 개인정보 처리현황 통지요구</p>
<p>2. 오류 등이 있을 경우 정정·삭제 요구</p>
<p>3. 처리정지 요구</p>

<h4>제7조 (개인정보의 안전성 확보조치)</h4>
<p>회사는 개인정보의 안전성 확보를 위해 다음과 같은 조치를 취하고 있습니다.</p>
<p>1. 관리적 조치: 내부관리계획 수립·시행, 정기적 직원 교육 등</p>
<p>2. 기술적 조치: 개인정보처리시스템 등의 접근권한 관리, 접근통제시스템 설치, 고유식별정보 등의 암호화, 보안프로그램 설치</p>
<p>3. 물리적 조치: 전산실, 자료보관실 등의 접근통제</p>

<h4>제8조 (개인정보보호책임자)</h4>
<p>① 회사는 개인정보 처리에 관한 업무를 총괄해서 책임지고, 개인정보 처리와 관련한 정보주체의 불만처리 및 피해구제 등을 위하여 아래와 같이 개인정보보호책임자를 지정하고 있습니다.</p>
<p>▶ 개인정보보호책임자</p>
<p>성명: 홍길동</p>
<p>직책: 대표이사</p>
<p>연락처: 02-1234-5678, info@jungbu-chemical.co.kr</p>
    `;
    
    showModal('개인정보처리방침', privacyContent);
}

// 모달 창 표시
function showModal(title, content) {
    // 기존 모달이 있으면 제거
    const existingModal = document.getElementById('termsModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // 모달 HTML 생성
    const modalHTML = `
        <div id="termsModal" style="
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        ">
            <div style="
                background: white;
                padding: 2rem;
                border-radius: 10px;
                max-width: 600px;
                max-height: 80vh;
                overflow-y: auto;
                margin: 20px;
                position: relative;
            ">
                <button onclick="closeModal()" style="
                    position: absolute;
                    top: 15px;
                    right: 20px;
                    background: none;
                    border: none;
                    font-size: 24px;
                    cursor: pointer;
                    color: #666;
                ">×</button>
                <div style="margin-right: 30px;">
                    <h2 style="color: #2c3e50; margin-bottom: 1rem;">${title}</h2>
                    <div style="line-height: 1.6; color: #333;">
                        ${content}
                    </div>
                </div>
                <div style="text-align: center; margin-top: 2rem;">
                    <button onclick="closeModal()" class="btn btn-primary">확인</button>
                </div>
            </div>
        </div>
    `;
    
    // 모달을 body에 추가
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // ESC 키로 모달 닫기
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeModal();
        }
    });
}

// 모달 창 닫기
function closeModal() {
    const modal = document.getElementById('termsModal');
    if (modal) {
        modal.remove();
    }
}

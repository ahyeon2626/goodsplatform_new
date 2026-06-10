// API 클라이언트 모듈 - localStorage를 데이터베이스 API로 대체

// API 서버 URL 설정 (단순화)
const API_BASE_URL = 'http://203.247.33.184:3001/api';

// 토큰 관리
const TokenManager = {
    getToken: () => localStorage.getItem('auth_token'),
    setToken: (token) => localStorage.setItem('auth_token', token),
    removeToken: () => localStorage.removeItem('auth_token'),
    hasToken: () => !!localStorage.getItem('auth_token')
};

// API 호출 헬퍼
const apiCall = async (endpoint, options = {}) => {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = TokenManager.getToken();
    
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options.headers
        },
        ...options
    };

    try {
        const response = await fetch(url, config);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || '요청 실패');
        }

        return data;
    } catch (error) {
        console.error('API 호출 오류:', error);
        throw error;
    }
};

// 인증 API
const AuthAPI = {
    // 회원가입
    signup: async (userData) => {
        const response = await apiCall('/auth/signup', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
        return response;
    },

    // 로그인
    login: async (credentials) => {
        const response = await apiCall('/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials)
        });
        
        if (response.token) {
            TokenManager.setToken(response.token);
        }
        
        return response;
    },

    // 로그아웃
    logout: () => {
        TokenManager.removeToken();
        return Promise.resolve();
    },

    // 현재 사용자 정보
    getCurrentUser: async () => {
        const response = await apiCall('/auth/me');
        console.log('getCurrentUser API 응답:', response);
        return response;
    },

    // 로그인 상태 확인
    isLoggedIn: () => TokenManager.hasToken(),

    // 계정 삭제
    deleteAccount: async (password) => {
        const response = await apiCall('/auth/delete', {
            method: 'DELETE',
            body: JSON.stringify({ password })
        });
        
        // 계정 삭제 성공 시 토큰 제거
        TokenManager.removeToken();
        
        return response;
    }
};

// 장바구니 API
const CartAPI = {
    // 장바구니 조회
    get: async () => {
        const response = await apiCall('/cart');
        return response.cartItems || [];
    },

    // 장바구니에 상품 추가
    add: async (productData) => {
        const response = await apiCall('/cart/add', {
            method: 'POST',
            body: JSON.stringify({
                productName: productData.name,
                productPrice: productData.price,
                productIcon: productData.icon,
                productImageBase64: productData.imageBase64,
                productImageUrl: productData.imageUrl,
                quantity: productData.quantity || 1,
                size: productData.size || null,
                color: productData.color || null
            })
        });
        return response;
    },

    // 장바구니 상품 수량 변경
    updateQuantity: async (itemId, quantity) => {
        const response = await apiCall(`/cart/update/${itemId}`, {
            method: 'PUT',
            body: JSON.stringify({ quantity })
        });
        return response;
    },

    // 장바구니에서 상품 제거
    remove: async (itemId) => {
        const response = await apiCall(`/cart/remove/${itemId}`, {
            method: 'DELETE'
        });
        return response;
    },

    // 장바구니 비우기
    clear: async () => {
        const response = await apiCall('/cart/clear', {
            method: 'DELETE'
        });
        return response;
    }
};

// 관심상품 API
const WishlistAPI = {
    // 관심상품 조회
    get: async () => {
        const response = await apiCall('/wishlist');
        return response.wishlistItems || [];
    },

    // 관심상품에 추가
    add: async (productData) => {
        const response = await apiCall('/wishlist/add', {
            method: 'POST',
            body: JSON.stringify({
                productName: productData.name,
                productPrice: productData.price,
                productIcon: productData.icon,
                productImageBase64: productData.imageBase64,
                productImageUrl: productData.imageUrl
            })
        });
        return response;
    },

    // 관심상품에서 제거 (ID로)
    remove: async (itemId) => {
        const response = await apiCall(`/wishlist/remove/${itemId}`, {
            method: 'DELETE'
        });
        return response;
    },

    // 관심상품에서 제거 (상품명으로)
    removeByName: async (productName) => {
        const response = await apiCall('/wishlist/remove-by-name', {
            method: 'DELETE',
            body: JSON.stringify({ productName })
        });
        return response;
    },

    // 관심상품 모두 삭제
    clear: async () => {
        const response = await apiCall('/wishlist/clear', {
            method: 'DELETE'
        });
        return response;
    }
};

// 상품 API
const ProductsAPI = {
    // 상품 목록 조회
    getList: async (category = null) => {
        const url = category ? `/products/list?category=${encodeURIComponent(category)}` : '/products/list';
        const response = await apiCall(url);
        return response.products || [];
    },

    // 카테고리별 상품 개수 조회
    getCategories: async () => {
        const response = await apiCall('/products/categories');
        return response.categories || [];
    },

    // 상품 등록
    add: async (formData) => {
        const token = TokenManager.getToken();
        
        if (!token) {
            throw new Error('로그인이 필요합니다.');
        }
        
        const response = await fetch(`${API_BASE_URL}/products/add`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData // FormData 전송
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || '상품 등록에 실패했습니다.');
        }

        return result;
    },

    // 상품 삭제
    delete: async (productId) => {
        const response = await apiCall(`/products/delete/${productId}`, {
            method: 'DELETE'
        });
        return response;
    }
};

// 사용자 데이터 관리 (기존 localStorage 로직을 API로 대체)
class UserDataManager {
    constructor() {
        this.currentUser = null;
        this.cartItems = [];
        this.wishlistItems = [];
    }

    // 초기화 (로그인 시 호출)
    async initialize() {
        if (!AuthAPI.isLoggedIn()) {
            return false;
        }

        try {
            const userResponse = await AuthAPI.getCurrentUser();
            
            // 사용자 정보가 제대로 로드되었는지 확인
            if (!userResponse || !userResponse.user || !userResponse.user.name) {
                console.error('사용자 정보가 올바르지 않습니다:', userResponse);
                AuthAPI.logout();
                return false;
            }
            
            this.currentUser = userResponse.user;
            await this.loadUserData();
            return true;
        } catch (error) {
            console.error('사용자 데이터 초기화 실패:', error);
            AuthAPI.logout();
            return false;
        }
    }

    // 사용자 데이터 로드
    async loadUserData() {
        try {
            const [cartItems, wishlistItems] = await Promise.all([
                CartAPI.get(),
                WishlistAPI.get()
            ]);
            
            this.cartItems = cartItems;
            this.wishlistItems = wishlistItems;
        } catch (error) {
            console.error('사용자 데이터 로드 실패:', error);
            throw error;
        }
    }

    // 회원가입
    async signup(userData) {
        try {
            const response = await AuthAPI.signup(userData);
            return response;
        } catch (error) {
            throw error;
        }
    }

    // 로그인
    async login(credentials) {
        try {
            const response = await AuthAPI.login(credentials);
            this.currentUser = response.user;
            await this.loadUserData();
            return response;
        } catch (error) {
            throw error;
        }
    }

    // 로그아웃
    async logout() {
        AuthAPI.logout();
        this.currentUser = null;
        this.cartItems = [];
        this.wishlistItems = [];
    }

    // 현재 사용자 정보
    getCurrentUser() {
        return this.currentUser;
    }

    // 로그인 상태 확인
    isLoggedIn() {
        return AuthAPI.isLoggedIn() && this.currentUser;
    }

    // 장바구니 관련 메서드
    async addToCart(productData) {
        try {
            await CartAPI.add(productData);
            await this.loadUserData(); // 최신 데이터 다시 로드
        } catch (error) {
            throw error;
        }
    }

    async updateCartQuantity(itemId, quantity) {
        try {
            await CartAPI.updateQuantity(itemId, quantity);
            await this.loadUserData();
        } catch (error) {
            throw error;
        }
    }

    async removeFromCart(itemId) {
        try {
            await CartAPI.remove(itemId);
            await this.loadUserData();
        } catch (error) {
            throw error;
        }
    }

    async clearCart() {
        try {
            await CartAPI.clear();
            await this.loadUserData();
        } catch (error) {
            throw error;
        }
    }

    // 관심상품 관련 메서드
    async addToWishlist(productData) {
        try {
            await WishlistAPI.add(productData);
            await this.loadUserData();
        } catch (error) {
            throw error;
        }
    }

    async removeFromWishlist(itemId) {
        try {
            await WishlistAPI.remove(itemId);
            await this.loadUserData();
        } catch (error) {
            throw error;
        }
    }

    async toggleWishlist(productData) {
        try {
            const existingItem = this.wishlistItems.find(item => item.product_name === productData.name);
            
            if (existingItem) {
                await this.removeFromWishlist(existingItem.id);
                return false; // 제거됨
            } else {
                await this.addToWishlist(productData);
                return true; // 추가됨
            }
        } catch (error) {
            throw error;
        }
    }

    async clearWishlist() {
        try {
            await WishlistAPI.clear();
            await this.loadUserData();
        } catch (error) {
            throw error;
        }
    }

    // 계정 삭제
    async deleteAccount(password) {
        try {
            const response = await AuthAPI.deleteAccount(password);
            
            // 로컬 데이터 초기화
            this.currentUser = null;
            this.cartItems = [];
            this.wishlistItems = [];
            
            return response;
        } catch (error) {
            throw error;
        }
    }
}

// 전역 사용자 데이터 매니저 인스턴스
const userDataManager = new UserDataManager();

// 페이지 로드 시 자동 초기화
document.addEventListener('DOMContentLoaded', async () => {
    await userDataManager.initialize();
});

// 내보내기 (CommonJS 스타일 - HTML에서 사용)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        AuthAPI,
        CartAPI,
        WishlistAPI,
        ProductsAPI,
        UserDataManager,
        userDataManager
    };
}

// 전역 객체로도 사용 가능 (HTML에서 직접 사용)
window.ShopMallAPI = {
    AuthAPI,
    CartAPI,
    WishlistAPI,
    ProductsAPI,
    UserDataManager,
    userDataManager
}; 
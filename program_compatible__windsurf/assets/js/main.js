/**
 * 문화 콘텐츠 큐레이션 메인 JavaScript
 */

// API 기본 경로
const API_BASE = '/php/api/';

// 유틸리티 함수
const utils = {
    // API 호출
    async apiCall(endpoint, data = {}, method = 'POST') {
        try {
            const response = await fetch(API_BASE + endpoint, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });
            
            return await response.json();
        } catch (error) {
            console.error('API 호출 실패:', error);
            return {
                success: false,
                error: '서버 연결에 실패했습니다'
            };
        }
    },
    
    // 로딩 표시
    showLoading(element) {
        element.innerHTML = '<div class="loading">처리 중입니다...</div>';
    },
    
    // 에러 표시
    showError(element, message) {
        element.innerHTML = `<div class="error-message">${message}</div>`;
    },
    
    // 성공 메시지
    showSuccess(message) {
        alert(message);
    },
    
    // 로컬 스토리지 저장
    saveToStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (e) {
            console.error('저장 실패:', e);
            return false;
        }
    },
    
    // 로컬 스토리지 조회
    getFromStorage(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error('조회 실패:', e);
            return null;
        }
    }
};

// 영화 검색 관련
const movieSearch = {
    // 장르별 검색
    async searchByGenre(genre, limit = 20) {
        return await utils.apiCall('search_movies.php', {
            genre: genre,
            limit: limit
        });
    },
    
    // 키워드 검색
    async searchByKeyword(keyword, limit = 20) {
        return await utils.apiCall('search_movies.php', {
            keyword: keyword,
            limit: limit
        });
    }
};

// 추천 시스템 관련
const recommendation = {
    // 추천 받기
    async getRecommendations(userId, contentType = 'all', topN = 10) {
        return await utils.apiCall('get_recommendations.php', {
            user_id: userId,
            content_type: contentType,
            top_n: topN
        });
    },
    
    // 콘텐츠 평가
    async rateContent(userId, contentId, rating) {
        return await utils.apiCall('rate_content.php', {
            user_id: userId,
            content_id: contentId,
            rating: rating
        });
    }
};

// 취향 분석 관련
const analysis = {
    // 취향 프로파일 조회
    async getProfile(userId) {
        return await utils.apiCall('get_profile.php', {
            user_id: userId
        });
    },
    
    // 취향 리포트 생성
    async generateReport(userId) {
        return await utils.apiCall('generate_report.php', {
            user_id: userId
        });
    }
};

// 차트 생성 (간단한 막대 그래프)
const charts = {
    renderGenreChart(data, containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        let html = '<div class="chart-container">';
        
        data.forEach(item => {
            html += `
                <div class="chart-item">
                    <div class="chart-label">${item.name}</div>
                    <div class="chart-bar-wrapper">
                        <div class="chart-bar" style="width: ${item.percentage}%">
                            <span class="chart-value">${item.percentage}%</span>
                        </div>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
    },
    
    renderWordCloud(data, containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        let html = '<div class="wordcloud">';
        
        data.forEach(word => {
            const fontSize = Math.max(0.8, word.weight / 50);
            html += `
                <span class="word" style="font-size: ${fontSize}rem; opacity: ${word.weight / 100}">
                    ${word.text}
                </span>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
    }
};

// 전역 함수로 노출
window.utils = utils;
window.movieSearch = movieSearch;
window.recommendation = recommendation;
window.analysis = analysis;
window.charts = charts;

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', function() {
    console.log('Culture Curator 초기화 완료');
    
    // 세션 사용자 ID 확인 (임시)
    if (!utils.getFromStorage('temp_user_id')) {
        const tempUserId = Math.floor(Math.random() * 10000);
        utils.saveToStorage('temp_user_id', tempUserId);
    }
});

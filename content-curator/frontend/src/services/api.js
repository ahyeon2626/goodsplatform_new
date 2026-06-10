import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const contentAPI = {
  // 콘텐츠 목록 조회
  getContents: (type = null, limit = 50) => {
    const params = {};
    if (type) params.type = type;
    if (limit) params.limit = limit;
    return api.get('/contents', { params });
  },
  
  // 특정 콘텐츠 조회
  getContent: (id) => api.get(`/contents/${id}`),
};

export const userAPI = {
  // 사용자 생성
  createUser: (username) => api.post('/users', { username }),
  
  // 평가 추가
  addRating: (userId, contentId, rating = 5.0) =>
    api.post(`/users/${userId}/ratings`, { content_id: contentId, rating }),
  
  // 사용자 평가 목록
  getUserRatings: (userId) => api.get(`/users/${userId}/ratings`),
  
  // 사용자 프로파일
  getUserProfile: (userId) => api.get(`/users/${userId}/profile`),
  
  // 추천 받기
  getRecommendations: (userId, type = null, limit = 10) => {
    const params = {};
    if (type) params.type = type;
    if (limit) params.limit = limit;
    return api.get(`/users/${userId}/recommendations`, { params });
  },
};

export default api;

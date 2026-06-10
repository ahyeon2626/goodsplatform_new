import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, Film, BookOpen, Theater, TrendingUp, Heart, Star } from 'lucide-react';
import { userAPI } from '../services/api';

function HomePage({ onLogin, userId }) {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleStart = async (e) => {
    e.preventDefault();
    if (!username.trim()) return;

    setLoading(true);
    try {
      const response = await userAPI.createUser(username);
      const { user_id } = response.data;
      
      onLogin(user_id, username);
      navigate('/select');
    } catch (error) {
      console.error('Error creating user:', error);
      alert('사용자 생성 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  if (userId) {
    navigate('/select');
    return null;
  }

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* 배경 장식 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse-slow"></div>
        <div className="absolute bottom-20 right-10 w-72 h-72 bg-secondary-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="max-w-4xl w-full relative z-10">
        {/* 메인 헤더 */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-flex items-center justify-center mb-6">
            <div className="relative">
              <Sparkles className="w-20 h-20 text-primary-500 animate-bounce-slow" />
              <div className="absolute inset-0 bg-primary-500 opacity-30 blur-2xl"></div>
            </div>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-display font-bold mb-6 leading-tight">
            <span className="block text-gradient-rainbow">Momentfolio</span>
            <span className="block text-3xl md:text-4xl text-gray-700 mt-2 font-semibold">
              당신의 문화 취향을 발견하세요
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-600 mb-4 leading-relaxed max-w-2xl mx-auto">
            영화, 도서, 뮤지컬을 선택하면<br />
            <span className="text-primary-600 font-semibold">AI가 분석한 맞춤 추천</span>과 함께<br />
            당신만의 문화 포트폴리오를 만들어드립니다
          </p>
          
          <div className="flex items-center justify-center space-x-8 text-sm text-gray-500 mt-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-primary-500" />
              <span>취향 분석</span>
            </div>
            <div className="flex items-center space-x-2">
              <Heart className="w-4 h-4 text-primary-500" />
              <span>맞춤 추천</span>
            </div>
            <div className="flex items-center space-x-2">
              <Star className="w-4 h-4 text-primary-500" />
              <span>설명 가능한 AI</span>
            </div>
          </div>
        </div>

        {/* 입력 폼 */}
        <div className="card-gradient max-w-md mx-auto mb-12 animate-slide-up">
          <form onSubmit={handleStart} className="space-y-6">
            <div>
              <label htmlFor="username" className="block text-left text-sm font-semibold text-gray-700 mb-3">
                닉네임을 입력하고 시작하세요
              </label>
              <div className="relative">
                <input
                  type="text"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="예: 영화마니아"
                  className="w-full px-5 py-4 border-2 border-primary-200 rounded-xl 
                           focus:border-primary-500 focus:ring-4 focus:ring-primary-100 
                           focus:outline-none transition-all duration-300 text-lg
                           placeholder:text-gray-400"
                  required
                />
              </div>
            </div>
            
            <button
              type="submit"
              disabled={loading || !username.trim()}
              className="w-full btn btn-primary py-5 text-lg font-bold flex items-center justify-center space-x-3 
                       disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              <span>{loading ? '시작하는 중...' : '🎨 취향 분석 시작하기'}</span>
              <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
          
          <p className="text-center text-xs text-gray-500 mt-4">
            무료로 시작하고, 언제든 나만의 취향을 확인하세요
          </p>
        </div>

        {/* 특징 카드 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
          <div className="moment-card p-6 text-center group">
            <div className="w-20 h-20 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl 
                          flex items-center justify-center mx-auto mb-4 
                          group-hover:scale-110 transition-transform duration-300 shadow-soft">
              <Film className="w-10 h-10 text-white" />
            </div>
            <h3 className="font-bold text-xl text-gray-800 mb-2">영화</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              다양한 장르의 영화를<br />선택하고 분석받으세요
            </p>
          </div>
          
          <div className="moment-card p-6 text-center group">
            <div className="w-20 h-20 bg-gradient-to-br from-secondary-400 to-secondary-600 rounded-2xl 
                          flex items-center justify-center mx-auto mb-4 
                          group-hover:scale-110 transition-transform duration-300 shadow-soft">
              <BookOpen className="w-10 h-10 text-white" />
            </div>
            <h3 className="font-bold text-xl text-gray-800 mb-2">도서</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              베스트셀러부터<br />숨은 명작까지
            </p>
          </div>
          
          <div className="moment-card p-6 text-center group">
            <div className="w-20 h-20 bg-gradient-to-br from-pink-400 to-pink-600 rounded-2xl 
                          flex items-center justify-center mx-auto mb-4 
                          group-hover:scale-110 transition-transform duration-300 shadow-soft">
              <Theater className="w-10 h-10 text-white" />
            </div>
            <h3 className="font-bold text-xl text-gray-800 mb-2">뮤지컬</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              인기 공연과<br />감동의 무대
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;

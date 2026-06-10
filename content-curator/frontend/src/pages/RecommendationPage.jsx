import React, { useState, useEffect } from 'react';
import { Star, Info, Heart, Film, Book, Theater } from 'lucide-react';
import { userAPI, contentAPI } from '../services/api';

function RecommendationPage({ userId }) {
  const [recommendations, setRecommendations] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState(new Set());

  useEffect(() => {
    loadRecommendations();
  }, [userId, activeTab]);

  const loadRecommendations = async () => {
    setLoading(true);
    try {
      const type = activeTab === 'all' ? null : activeTab;
      const response = await userAPI.getRecommendations(userId, type, 20);
      setRecommendations(response.data.recommendations || []);
    } catch (error) {
      console.error('Error loading recommendations:', error);
      if (error.response?.status === 404) {
        alert('먼저 취향을 설정해주세요.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (contentId) => {
    try {
      await userAPI.addRating(userId, contentId, 4.0);
      const newSaved = new Set(savedIds);
      newSaved.add(contentId);
      setSavedIds(newSaved);
      alert('관심 목록에 추가되었습니다!');
    } catch (error) {
      console.error('Error saving content:', error);
      alert('저장 중 오류가 발생했습니다.');
    }
  };

  const tabs = [
    { id: 'all', label: '전체', icon: Star, emoji: '✨' },
    { id: 'movie', label: '영화', icon: Film, emoji: '🎬' },
    { id: 'book', label: '도서', icon: Book, emoji: '📚' },
    { id: 'musical', label: '뮤지컬', icon: Theater, emoji: '🎭' }
  ];

  const getScoreColor = (score) => {
    if (score >= 0.7) return 'text-primary-700 bg-gradient-to-r from-primary-100 to-primary-200 border-2 border-primary-300';
    if (score >= 0.5) return 'text-secondary-700 bg-gradient-to-r from-secondary-100 to-secondary-200 border-2 border-secondary-300';
    return 'text-gray-700 bg-gradient-to-r from-gray-100 to-gray-200 border-2 border-gray-300';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-12 text-center animate-fade-in">
        <div className="inline-flex items-center justify-center mb-6">
          <div className="relative">
            <Star className="w-20 h-20 text-primary-500 animate-pulse fill-current" />
            <div className="absolute inset-0 bg-primary-500 opacity-30 blur-2xl"></div>
          </div>
        </div>
        <h1 className="text-5xl font-display font-bold mb-4 text-gradient">
          AI 문화 취향 추천
        </h1>
        <p className="text-gray-600 text-xl mb-6">
          당신의 취향을 분석한 <span className="font-semibold text-primary-600">맞춤형 콘텐츠</span>를 추천합니다
        </p>
      </div>

      {/* 탭 메뉴 */}
      <div className="flex justify-center mb-10 space-x-3 flex-wrap gap-y-3">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-8 py-4 rounded-2xl font-semibold transition-all duration-300 
                       flex items-center space-x-3 transform hover:scale-105 ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-glow'
                : 'bg-white text-gray-700 hover:bg-primary-50 hover:text-primary-600 shadow-soft'
            }`}
          >
            <span className="text-2xl">{tab.emoji}</span>
            <span className="text-lg">{tab.label}</span>
            {activeTab === tab.id && (
              <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            )}
          </button>
        ))}
      </div>

      {/* 추천 리스트 */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="mt-4 text-gray-600">추천을 찾는 중...</p>
        </div>
      ) : recommendations.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg">추천할 콘텐츠가 없습니다.</p>
          <p className="text-gray-500 mt-2">더 많은 콘텐츠를 평가해보세요!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {recommendations.map((rec, idx) => {
            const content = rec.content;
            const isSaved = savedIds.has(content.id);
            
            return (
              <div key={idx} className="moment-card p-8 animate-fade-in group" style={{ animationDelay: `${idx * 0.1}s` }}>
                <div className="flex flex-col md:flex-row gap-8">
                  {/* 썸네일 */}
                  <div className="w-full md:w-56 flex-shrink-0">
                    <div className="aspect-[2/3] bg-gradient-to-br from-primary-100 via-secondary-100 to-pink-100 
                                  rounded-2xl flex items-center justify-center relative overflow-hidden
                                  group-hover:shadow-lg transition-all duration-300">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-secondary-500/10 
                                    opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <span className="text-8xl transform group-hover:scale-110 transition-transform duration-300 z-10">
                        {content.content_type === 'movie' ? '🎬' : 
                         content.content_type === 'book' ? '📚' : '🎭'}
                      </span>
                    </div>
                    
                    {/* 매칭 점수 */}
                    <div className={`mt-4 text-center px-4 py-3 rounded-xl font-bold text-lg shadow-soft ${getScoreColor(rec.score)}`}>
                      <div className="flex items-center justify-center space-x-2">
                        <Star className="w-5 h-5" />
                        <span>매칭도 {Math.round(rec.score * 100)}%</span>
                      </div>
                    </div>
                  </div>

                  {/* 콘텐츠 정보 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-3xl font-display font-bold mb-3 text-gray-900 group-hover:text-primary-600 transition-colors">
                          {content.title}
                        </h3>
                        <div className="flex flex-wrap gap-2 mb-4">
                          {content.genres.map((genre, gIdx) => (
                            <span key={gIdx} className="badge badge-primary">
                              {genre}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      <button
                        onClick={() => handleSave(content.id)}
                        disabled={isSaved}
                        className={`ml-4 p-4 rounded-2xl transition-all duration-300 transform hover:scale-110 ${
                          isSaved
                            ? 'bg-gradient-to-r from-pink-100 to-pink-200 text-pink-600 shadow-soft'
                            : 'bg-white text-gray-600 hover:bg-gradient-to-r hover:from-pink-100 hover:to-pink-200 hover:text-pink-600 shadow-soft'
                        }`}
                        title={isSaved ? '저장됨' : '관심 목록에 추가'}
                      >
                        <Heart className={`w-7 h-7 ${isSaved ? 'fill-current animate-pulse' : ''}`} />
                      </button>
                    </div>

                    <p className="text-gray-700 mb-4 leading-relaxed">
                      {content.description}
                    </p>

                    {/* 분위기 태그 */}
                    {content.moods.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-5">
                        {content.moods.map((mood, mIdx) => (
                          <span key={mIdx} className="badge badge-secondary">
                            {mood}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* 추천 이유 */}
                    <div className="bg-gradient-to-r from-primary-50 to-secondary-50 rounded-2xl p-5 border-2 border-primary-200 shadow-soft">
                      <div className="flex items-start space-x-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center flex-shrink-0">
                          <Info className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-primary-700 mb-2 text-lg">💡 왜 이 콘텐츠를 추천하나요?</p>
                          <p className="text-gray-700 leading-relaxed">{rec.explanation}</p>
                        </div>
                      </div>
                    </div>

                    {/* 추가 정보 */}
                    <div className="mt-4 flex items-center space-x-4 text-sm text-gray-500">
                      {content.release_year && (
                        <span>📅 {content.release_year}</span>
                      )}
                      {content.popularity_score && (
                        <span>⭐ 인기도 {Math.round(content.popularity_score)}</span>
                      )}
                      {content.keywords.length > 0 && (
                        <span>
                          🏷️ {content.keywords.slice(0, 3).join(', ')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 하단 안내 */}
      {recommendations.length > 0 && (
        <div className="mt-12 text-center">
          <div className="inline-block bg-white rounded-lg shadow-md p-6 max-w-2xl">
            <p className="text-gray-700 mb-3">
              💡 <strong>Tip:</strong> 더 정확한 추천을 원하신다면?
            </p>
            <p className="text-gray-600">
              취향 선택 페이지에서 더 많은 콘텐츠를 평가해보세요!
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default RecommendationPage;

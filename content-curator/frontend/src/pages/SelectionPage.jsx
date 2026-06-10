import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Check, Film, Book, Theater, ArrowRight } from 'lucide-react';
import { contentAPI, userAPI } from '../services/api';

function SelectionPage({ userId }) {
  const [contents, setContents] = useState([]);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [activeTab, setActiveTab] = useState('movie');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadContents(activeTab);
  }, [activeTab]);

  const loadContents = async (type) => {
    setLoading(true);
    try {
      const response = await contentAPI.getContents(type, 20);
      setContents(response.data.contents || []);
    } catch (error) {
      console.error('Error loading contents:', error);
      alert('콘텐츠를 불러오는 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const toggleSelection = (contentId) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(contentId)) {
      newSelected.delete(contentId);
    } else {
      newSelected.add(contentId);
    }
    setSelectedIds(newSelected);
  };

  const handleSubmit = async () => {
    if (selectedIds.size < 3) {
      alert('최소 3개 이상 선택해주세요!');
      return;
    }

    setLoading(true);
    try {
      // 선택한 콘텐츠들을 평가로 추가
      for (const contentId of selectedIds) {
        await userAPI.addRating(userId, contentId, 5.0);
      }
      
      alert('취향이 저장되었습니다!');
      navigate('/profile');
    } catch (error) {
      console.error('Error saving ratings:', error);
      alert('저장 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'movie', label: '영화', icon: Film, emoji: '🎬' },
    { id: 'book', label: '도서', icon: Book, emoji: '📚' },
    { id: 'musical', label: '뮤지컬', icon: Theater, emoji: '🎭' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-10 text-center animate-fade-in">
        <div className="inline-flex items-center justify-center mb-4">
          <Heart className="w-12 h-12 text-primary-500 animate-pulse" />
        </div>
        <h1 className="text-4xl md:text-5xl font-display font-bold mb-4 text-gradient">
          좋아하는 콘텐츠를 선택해주세요
        </h1>
        <p className="text-gray-600 text-lg md:text-xl mb-6">
          최소 3개 이상 선택하면 더 정확한 추천을 받을 수 있어요
        </p>
        <div className="inline-flex items-center space-x-3 bg-gradient-to-r from-primary-50 to-secondary-50 px-6 py-3 rounded-full border-2 border-primary-200 shadow-soft">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center">
            <span className="text-white font-bold text-lg">{selectedIds.size}</span>
          </div>
          <span className="font-semibold text-primary-700">개 선택됨</span>
        </div>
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

      {/* 콘텐츠 그리드 */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="mt-4 text-gray-600">로딩 중...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
            {contents.map(content => (
              <div
                key={content.id}
                onClick={() => toggleSelection(content.id)}
                className={`moment-card cursor-pointer relative transition-all duration-500 group ${
                  selectedIds.has(content.id)
                    ? 'ring-4 ring-primary-500 shadow-glow-lg scale-105'
                    : 'hover:scale-105'
                }`}
              >
                {selectedIds.has(content.id) && (
                  <div className="absolute -top-3 -right-3 w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 
                                rounded-full flex items-center justify-center shadow-glow z-10 animate-scale-in">
                    <Check className="w-6 h-6 text-white" strokeWidth={3} />
                  </div>
                )}
                
                <div className="aspect-[2/3] bg-gradient-to-br from-primary-100 via-secondary-100 to-pink-100 
                              rounded-xl mb-4 flex items-center justify-center relative overflow-hidden
                              group-hover:shadow-lg transition-all duration-300">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-secondary-500/10 
                                opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <span className="text-7xl transform group-hover:scale-110 transition-transform duration-300 z-10">
                    {content.content_type === 'movie' ? '🎬' : 
                     content.content_type === 'book' ? '📚' : '🎭'}
                  </span>
                </div>
                
                <h3 className="font-bold text-lg mb-3 line-clamp-2 group-hover:text-primary-600 transition-colors">
                  {content.title}
                </h3>
                
                <div className="flex flex-wrap gap-2 mb-3">
                  {content.genres.slice(0, 2).map((genre, idx) => (
                    <span key={idx} className="badge badge-primary text-xs">
                      {genre}
                    </span>
                  ))}
                </div>
                
                <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed mb-3">
                  {content.description}
                </p>
                
                <div className="flex items-center justify-between text-xs text-gray-500">
                  {content.release_year && (
                    <span className="flex items-center space-x-1">
                      <span>📅</span>
                      <span>{content.release_year}</span>
                    </span>
                  )}
                  {content.popularity_score && (
                    <span className="flex items-center space-x-1">
                      <span>⭐</span>
                      <span>{Math.round(content.popularity_score)}</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* 제출 버튼 */}
          <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-50 animate-slide-up">
            <button
              onClick={handleSubmit}
              disabled={selectedIds.size < 3 || loading}
              className="btn btn-primary px-10 py-5 text-xl font-bold shadow-glow-lg 
                       flex items-center space-x-3 disabled:opacity-50 disabled:cursor-not-allowed
                       hover:shadow-glow-lg hover:scale-105 transition-all duration-300 group"
            >
              <Heart className={`w-6 h-6 ${selectedIds.size >= 3 ? 'animate-pulse fill-current' : ''}`} />
              <span>
                {selectedIds.size < 3 
                  ? `${3 - selectedIds.size}개 더 선택해주세요` 
                  : '✨ 취향 저장하기'}
              </span>
              {selectedIds.size >= 3 && (
                <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
              )}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default SelectionPage;

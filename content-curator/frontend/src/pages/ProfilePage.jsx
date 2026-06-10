import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts';
import { TrendingUp, Sparkles, ArrowRight } from 'lucide-react';
import { userAPI } from '../services/api';

const COLORS = ['#d946ef', '#c026d3', '#3b82f6', '#f97316', '#10b981', '#ec4899'];

function ProfilePage({ userId }) {
  const [profile, setProfile] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadProfileData();
  }, [userId]);

  const loadProfileData = async () => {
    setLoading(true);
    try {
      const [profileRes, ratingsRes] = await Promise.all([
        userAPI.getUserProfile(userId),
        userAPI.getUserRatings(userId)
      ]);
      
      setProfile(profileRes.data.profile);
      setRatings(ratingsRes.data.ratings || []);
    } catch (error) {
      console.error('Error loading profile:', error);
      if (error.response?.status === 404) {
        alert('아직 취향 프로파일이 없습니다. 먼저 콘텐츠를 선택해주세요.');
        navigate('/select');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-primary-200 border-t-primary-500"></div>
          <p className="mt-6 text-xl text-gray-600 font-medium">취향 분석 중...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">프로파일을 불러올 수 없습니다.</p>
          <button onClick={() => navigate('/select')} className="btn btn-primary">
            콘텐츠 선택하러 가기
          </button>
        </div>
      </div>
    );
  }

  // 장르 데이터 준비 (파이 차트)
  const genreData = profile.top_genres.map(g => ({
    name: g.name,
    value: Math.round(g.score * 100)
  }));

  // 분위기 데이터 준비 (바 차트)
  const moodData = profile.top_moods.map(m => ({
    name: m.name,
    score: Math.round(m.score * 100)
  }));

  // 키워드 빈도 상위 10개
  const keywordEntries = Object.entries(profile.keyword_vector || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-12 text-center animate-fade-in">
        <div className="inline-flex items-center justify-center mb-6">
          <div className="relative">
            <Sparkles className="w-20 h-20 text-primary-500 animate-bounce-slow" />
            <div className="absolute inset-0 bg-primary-500 opacity-30 blur-2xl"></div>
          </div>
        </div>
        <h1 className="text-5xl font-display font-bold mb-4 text-gradient">
          당신의 취향 분석
        </h1>
        <p className="text-gray-600 text-xl mb-6">
          <span className="font-semibold text-primary-600">{ratings.length}개</span>의 콘텐츠를 기반으로 분석했어요
        </p>
        <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-primary-50 to-secondary-50 px-6 py-3 rounded-full border-2 border-primary-200">
          <TrendingUp className="w-5 h-5 text-primary-500" />
          <span className="font-semibold text-primary-700">AI 분석 완료</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* 장르 선호도 */}
        <div className="card-gradient">
          <h2 className="text-2xl font-display font-bold mb-6 flex items-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center mr-3">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            장르 선호도
          </h2>
          
          {genreData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={genreData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name} ${value}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {genreData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              
              <div className="mt-4 space-y-2">
                {profile.top_genres.map((genre, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <span className="font-medium">{genre.name}</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary"
                          style={{ width: `${genre.score * 100}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-600 w-12 text-right">
                        {Math.round(genre.score * 100)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-gray-500 text-center py-8">장르 데이터가 없습니다.</p>
          )}
        </div>

        {/* 분위기 선호도 */}
        <div className="card-gradient">
          <h2 className="text-2xl font-display font-bold mb-6 flex items-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-secondary-500 to-secondary-600 flex items-center justify-center mr-3">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            분위기 선호도
          </h2>
          
          {moodData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={moodData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="score" fill="url(#colorGradient)" radius={[8, 8, 0, 0]} />
                  <defs>
                    <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#d946ef" stopOpacity={1}/>
                      <stop offset="100%" stopColor="#c026d3" stopOpacity={1}/>
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
              
              <div className="mt-4 flex flex-wrap gap-2">
                {profile.top_moods.map((mood, idx) => (
                  <span 
                    key={idx} 
                    className="badge text-white"
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  >
                    {mood.name} {Math.round(mood.score * 100)}%
                  </span>
                ))}
              </div>
            </>
          ) : (
            <p className="text-gray-500 text-center py-8">분위기 데이터가 없습니다.</p>
          )}
        </div>
      </div>

      {/* 키워드 클라우드 */}
      <div className="card mb-8">
        <h2 className="text-2xl font-bold mb-6">주요 키워드</h2>
        
        {keywordEntries.length > 0 ? (
          <div className="flex flex-wrap gap-3 justify-center">
            {keywordEntries.map(([keyword, count], idx) => {
              const size = Math.min(3, Math.ceil(count / 5));
              const sizeClasses = ['text-sm', 'text-base', 'text-lg', 'text-xl', 'text-2xl'];
              return (
                <span
                  key={idx}
                  className={`badge ${sizeClasses[size]} px-4 py-2`}
                  style={{ 
                    backgroundColor: COLORS[idx % COLORS.length],
                    color: 'white'
                  }}
                >
                  {keyword} ({count})
                </span>
              );
            })}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">키워드 데이터가 없습니다.</p>
        )}
      </div>

      {/* 내가 선택한 콘텐츠 */}
      <div className="card mb-8">
        <h2 className="text-2xl font-bold mb-6">내가 좋아하는 콘텐츠</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ratings.slice(0, 6).map((rating, idx) => (
            <div key={idx} className="bg-gray-50 rounded-lg p-4 flex items-start space-x-3">
              <div className="text-3xl">
                {rating.content.content_type === 'movie' ? '🎬' : 
                 rating.content.content_type === 'book' ? '📚' : '🎭'}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold truncate">{rating.content.title}</h3>
                <div className="flex flex-wrap gap-1 mt-1">
                  {rating.content.genres.slice(0, 2).map((genre, gIdx) => (
                    <span key={gIdx} className="text-xs badge bg-purple-100 text-purple-700">
                      {genre}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {ratings.length > 6 && (
          <p className="text-center text-gray-500 mt-4">
            외 {ratings.length - 6}개 더 보기
          </p>
        )}
      </div>

      {/* 추천 받기 버튼 */}
      <div className="text-center">
        <button
          onClick={() => navigate('/recommendations')}
          className="btn btn-primary px-8 py-4 text-lg font-semibold inline-flex items-center space-x-2"
        >
          <span>맞춤 추천 받기</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

export default ProfilePage;

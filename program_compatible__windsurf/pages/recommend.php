<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>추천 결과 - Culture Curator</title>
    <link rel="stylesheet" href="../assets/css/style.css">
    <style>
        .tab-container {
            display: flex;
            gap: 1rem;
            margin-bottom: 2rem;
            border-bottom: 2px solid var(--border-color);
        }
        
        .tab {
            padding: 1rem 2rem;
            background: none;
            border: none;
            cursor: pointer;
            font-weight: 600;
            color: var(--text-light);
            transition: all 0.3s;
            border-bottom: 3px solid transparent;
        }
        
        .tab.active {
            color: var(--primary-color);
            border-bottom-color: var(--primary-color);
        }
        
        .recommendation-card {
            background: white;
            border: 1px solid var(--border-color);
            border-radius: 15px;
            padding: 2rem;
            margin-bottom: 1.5rem;
            transition: all 0.3s;
        }
        
        .recommendation-card:hover {
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
            transform: translateY(-3px);
        }
        
        .rec-header {
            display: flex;
            justify-content: space-between;
            align-items: start;
            margin-bottom: 1rem;
        }
        
        .rec-title {
            flex: 1;
        }
        
        .rec-score {
            background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
            color: white;
            padding: 0.5rem 1rem;
            border-radius: 20px;
            font-weight: bold;
        }
        
        .rec-explanation {
            background: var(--light-bg);
            padding: 1rem;
            border-radius: 10px;
            margin: 1rem 0;
            border-left: 4px solid var(--primary-color);
        }
        
        .rec-meta {
            display: flex;
            flex-wrap: wrap;
            gap: 1rem;
            margin-top: 1rem;
            font-size: 0.9rem;
            color: var(--text-light);
        }
        
        .analysis-section {
            background: linear-gradient(135deg, #f8fafc, #e2e8f0);
            padding: 2rem;
            border-radius: 15px;
            margin-bottom: 2rem;
        }
        
        .chart-container {
            margin-top: 1rem;
        }
        
        .chart-item {
            margin-bottom: 1rem;
        }
        
        .chart-label {
            font-weight: 600;
            margin-bottom: 0.3rem;
            color: var(--dark-bg);
        }
        
        .chart-bar-wrapper {
            background: #e2e8f0;
            border-radius: 10px;
            overflow: hidden;
            height: 30px;
        }
        
        .chart-bar {
            background: linear-gradient(90deg, var(--primary-color), var(--secondary-color));
            height: 100%;
            display: flex;
            align-items: center;
            padding: 0 0.5rem;
            color: white;
            font-weight: 600;
            font-size: 0.85rem;
            transition: width 0.5s ease;
        }
    </style>
</head>
<body>
    <div class="container">
        <header class="main-header">
            <div class="logo">
                <h1>🎬 Culture Curator</h1>
            </div>
            <nav class="main-nav">
                <a href="../index.php">홈</a>
                <a href="profile.php">취향 분석</a>
                <a href="recommend.php" class="active">추천</a>
                <a href="search.php">영화 검색</a>
            </nav>
        </header>

        <main class="page-content">
            <div class="page-header">
                <h1>맞춤 추천</h1>
                <p>당신의 취향을 분석하여 엄선한 콘텐츠를 추천합니다</p>
            </div>

            <!-- 취향 분석 요약 -->
            <section class="analysis-section">
                <h2 style="margin-bottom: 1rem;">📊 당신의 취향 분석</h2>
                <div id="tasteAnalysis">
                    <p style="color: var(--text-light);">취향 분석 결과를 불러오는 중...</p>
                </div>
            </section>

            <!-- 콘텐츠 타입 탭 -->
            <div class="tab-container">
                <button class="tab active" onclick="switchContentType('all')">전체</button>
                <button class="tab" onclick="switchContentType('movie')">영화</button>
                <button class="tab" onclick="switchContentType('book')">도서</button>
                <button class="tab" onclick="switchContentType('musical')">뮤지컬</button>
            </div>

            <!-- 추천 결과 -->
            <section id="recommendations">
                <div class="loading">추천 콘텐츠를 생성하는 중입니다...</div>
            </section>
        </main>

        <footer class="main-footer">
            <p>&copy; 2024 Culture Curator</p>
        </footer>
    </div>

    <script src="../assets/js/main.js"></script>
    <script src="../assets/js/app.js"></script>
    <script>
        let currentType = 'all';
        let userProfile = null;

        // 취향 분석 표시
        function displayTasteAnalysis() {
            const profile = utils.getFromStorage('user_profile');
            
            if (!profile || !profile.movies) {
                document.getElementById('tasteAnalysis').innerHTML = `
                    <p style="color: var(--error-color);">
                        취향 프로파일이 없습니다. 
                        <a href="profile.php" style="color: var(--primary-color); text-decoration: underline;">
                            여기를 클릭하여 취향 분석을 시작하세요
                        </a>
                    </p>
                `;
                return;
            }
            
            userProfile = profile;
            
            // 장르 분석 (간단한 버전)
            const genreCount = {};
            const sampleMovies = [
                { id: 1, genres: ['드라마', '스릴러'] },
                { id: 2, genres: ['SF', '드라마'] },
                { id: 3, genres: ['로맨스', '드라마'] },
                { id: 4, genres: ['액션', 'SF'] },
                { id: 5, genres: ['애니메이션', '판타지'] }
            ];
            
            profile.movies.forEach(m => {
                const movie = sampleMovies.find(sm => sm.id === m.id);
                if (movie) {
                    movie.genres.forEach(g => {
                        genreCount[g] = (genreCount[g] || 0) + m.rating;
                    });
                }
            });
            
            const total = Object.values(genreCount).reduce((a, b) => a + b, 0);
            const chartData = Object.entries(genreCount)
                .map(([name, value]) => ({
                    name: name,
                    percentage: Math.round((value / total) * 100)
                }))
                .sort((a, b) => b.percentage - a.percentage);
            
            let html = `
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem;">
                    <div>
                        <h3 style="margin-bottom: 1rem;">선호 장르 분포</h3>
                        <div id="genreChart"></div>
                    </div>
                    <div>
                        <h3 style="margin-bottom: 1rem;">취향 요약</h3>
                        <p style="line-height: 1.8;">
                            총 <strong>${profile.movies.length}개</strong>의 콘텐츠를 평가하셨습니다.<br>
                            가장 선호하는 장르는 <strong style="color: var(--primary-color);">${chartData[0].name}</strong>입니다.<br>
                            평균 평점은 <strong>${(profile.movies.reduce((a, b) => a + b.rating, 0) / profile.movies.length).toFixed(1)}점</strong>입니다.
                        </p>
                    </div>
                </div>
            `;
            
            document.getElementById('tasteAnalysis').innerHTML = html;
            
            // 차트 렌더링
            setTimeout(() => {
                charts.renderGenreChart(chartData, 'genreChart');
            }, 100);
        }

        // 추천 생성 (시뮬레이션)
        function generateRecommendations() {
            if (!userProfile) {
                document.getElementById('recommendations').innerHTML = `
                    <div class="error-message">
                        취향 프로파일이 필요합니다. 
                        <a href="profile.php" style="color: var(--primary-color);">취향 분석하기</a>
                    </div>
                `;
                return;
            }
            
            // 샘플 추천 데이터
            const recommendations = [
                {
                    id: 11,
                    title: '클래식',
                    type: 'MOVIE',
                    score: 0.9234,
                    explanation: '선호하시는 드라마 장르와 일치합니다 | 감성 키워드가 높은 유사도를 보입니다 | 높은 평점을 받은 작품입니다',
                    year: 2003,
                    director: '이준익',
                    genres: ['드라마', '로맨스']
                },
                {
                    id: 12,
                    title: '메멘토',
                    type: 'MOVIE',
                    score: 0.8876,
                    explanation: '선호하시는 스릴러 장르와 일치합니다 | 긴장감 있는 분위기와 유사합니다',
                    year: 2000,
                    director: '크리스토퍼 놀란',
                    genres: ['스릴러', '미스터리']
                },
                {
                    id: 13,
                    title: '블레이드 러너 2049',
                    type: 'MOVIE',
                    score: 0.8654,
                    explanation: '선호하시는 SF 장르와 일치합니다 | 시각적으로 강렬한 작품입니다',
                    year: 2017,
                    director: '드니 빌뇌브',
                    genres: ['SF', 'SF']
                },
                {
                    id: 14,
                    title: '어바웃 타임',
                    type: 'MOVIE',
                    score: 0.8421,
                    explanation: '선호하시는 로맨스 장르와 일치합니다 | 따뜻하고 감동적인 분위기',
                    year: 2013,
                    director: '리처드 커티스',
                    genres: ['로맨스', '판타지']
                },
                {
                    id: 15,
                    title: '주토피아',
                    type: 'MOVIE',
                    score: 0.8198,
                    explanation: '밝고 유쾌한 분위기 | 애니메이션 장르 선호도 반영',
                    year: 2016,
                    director: '바이런 하워드',
                    genres: ['애니메이션', '코미디']
                }
            ];
            
            displayRecommendations(recommendations);
        }

        // 추천 결과 표시
        function displayRecommendations(recommendations) {
            const container = document.getElementById('recommendations');
            
            if (recommendations.length === 0) {
                container.innerHTML = '<div class="no-results">추천 결과가 없습니다</div>';
                return;
            }
            
            let html = `<h2 style="margin-bottom: 1.5rem;">🎯 추천 콘텐츠 (${recommendations.length}개)</h2>`;
            
            recommendations.forEach((rec, index) => {
                const scorePercent = Math.round(rec.score * 100);
                
                html += `
                    <div class="recommendation-card">
                        <div class="rec-header">
                            <div class="rec-title">
                                <div style="color: var(--text-light); font-size: 0.9rem; margin-bottom: 0.3rem;">
                                    #${index + 1} 추천
                                </div>
                                <h3 style="font-size: 1.5rem; color: var(--dark-bg); margin-bottom: 0.5rem;">
                                    ${rec.title}
                                </h3>
                            </div>
                            <div class="rec-score">
                                ${scorePercent}% 일치
                            </div>
                        </div>
                        
                        <div class="rec-explanation">
                            <strong>💡 추천 이유:</strong><br>
                            ${rec.explanation}
                        </div>
                        
                        <div class="rec-meta">
                            <span>📅 ${rec.year}</span>
                            <span>🎬 ${rec.director}</span>
                            <span>🎭 ${rec.genres.join(', ')}</span>
                        </div>
                        
                        <div style="margin-top: 1rem; display: flex; gap: 0.5rem;">
                            <button class="btn btn-primary btn-small" onclick="likeContent(${rec.id})">
                                👍 좋아요
                            </button>
                            <button class="btn btn-secondary btn-small" onclick="saveContent(${rec.id})">
                                💾 저장
                            </button>
                        </div>
                    </div>
                `;
            });
            
            container.innerHTML = html;
        }

        // 콘텐츠 타입 전환
        function switchContentType(type) {
            currentType = type;
            
            const tabs = document.querySelectorAll('.tab');
            tabs.forEach(tab => tab.classList.remove('active'));
            event.target.classList.add('active');
            
            // 실제로는 필터링된 추천 재생성
            generateRecommendations();
        }

        // 좋아요
        function likeContent(contentId) {
            alert(`콘텐츠 ${contentId}에 좋아요를 눌렀습니다!`);
        }

        // 저장
        function saveContent(contentId) {
            alert(`콘텐츠 ${contentId}를 저장했습니다!`);
        }

        // 초기화
        document.addEventListener('DOMContentLoaded', function() {
            displayTasteAnalysis();
            
            setTimeout(() => {
                generateRecommendations();
            }, 500);
        });
    </script>
</body>
</html>

<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>문화 콘텐츠 큐레이션 - 당신의 취향을 분석합니다</title>
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
    <div class="container">
        <!-- 헤더 -->
        <header class="main-header">
            <div class="logo">
                <h1>🎬 Culture Curator</h1>
                <p class="tagline">AI 기반 문화 콘텐츠 추천 서비스</p>
            </div>
            <nav class="main-nav">
                <a href="index.php" class="active">홈</a>
                <a href="pages/profile.php">취향 분석</a>
                <a href="pages/recommend.php">추천</a>
                <a href="pages/search.php">영화 검색</a>
            </nav>
        </header>

        <!-- 메인 섹션 -->
        <main class="main-content">
            <!-- 히어로 섹션 -->
            <section class="hero-section">
                <div class="hero-content">
                    <h2>당신의 취향을 수치화하고<br>완벽한 콘텐츠를 찾아드립니다</h2>
                    <p class="hero-description">
                        영화, 도서, 뮤지컬을 분석하여<br>
                        <strong>"왜 이 콘텐츠를 추천하는지"</strong> 설명해드립니다
                    </p>
                    <div class="cta-buttons">
                        <a href="pages/profile.php" class="btn btn-primary btn-large">
                            내 취향 분석 시작하기 →
                        </a>
                        <a href="pages/search.php" class="btn btn-secondary btn-large">
                            영화 검색하기
                        </a>
                    </div>
                </div>
                <div class="hero-visual">
                    <div class="feature-card">
                        <div class="feature-icon">📊</div>
                        <h3>취향 수치화</h3>
                        <p>장르, 분위기, 키워드를<br>벡터로 분석</p>
                    </div>
                    <div class="feature-card">
                        <div class="feature-icon">🎯</div>
                        <h3>정확한 추천</h3>
                        <p>Cosine Similarity 기반<br>개인화 알고리즘</p>
                    </div>
                    <div class="feature-card">
                        <div class="feature-icon">💬</div>
                        <h3>설명 가능한 AI</h3>
                        <p>추천 이유를<br>명확히 제시</p>
                    </div>
                </div>
            </section>

            <!-- 서비스 소개 -->
            <section class="intro-section">
                <h2 class="section-title">어떻게 작동하나요?</h2>
                
                <div class="process-steps">
                    <div class="step">
                        <div class="step-number">1</div>
                        <h3>콘텐츠 선택</h3>
                        <p>좋아하는 영화/도서/뮤지컬을<br>3~5개 선택하고 평가해주세요</p>
                    </div>
                    <div class="step-arrow">→</div>
                    
                    <div class="step">
                        <div class="step-number">2</div>
                        <h3>취향 분석</h3>
                        <p>장르 선호도, 분위기 패턴을<br>AI가 분석합니다</p>
                    </div>
                    <div class="step-arrow">→</div>
                    
                    <div class="step">
                        <div class="step-number">3</div>
                        <h3>맞춤 추천</h3>
                        <p>당신의 취향에 맞는<br>콘텐츠를 추천받으세요</p>
                    </div>
                </div>
            </section>

            <!-- 주요 기능 -->
            <section class="features-section">
                <h2 class="section-title">주요 기능</h2>
                
                <div class="features-grid">
                    <div class="feature-box">
                        <div class="feature-icon-large">🎬</div>
                        <h3>영화진흥위원회 API 연동</h3>
                        <p>장르별 실시간 영화 검색<br>최신 데이터 제공</p>
                    </div>
                    
                    <div class="feature-box">
                        <div class="feature-icon-large">📈</div>
                        <h3>취향 시각화</h3>
                        <p>장르 비율 그래프<br>감성 키워드 워드클라우드</p>
                    </div>
                    
                    <div class="feature-box">
                        <div class="feature-icon-large">🤖</div>
                        <h3>CBF 알고리즘</h3>
                        <p>Content-Based Filtering<br>정교한 유사도 계산</p>
                    </div>
                    
                    <div class="feature-box">
                        <div class="feature-icon-large">💾</div>
                        <h3>평가 이력 관리</h3>
                        <p>좋아요/별점 기록<br>취향 업데이트</p>
                    </div>
                </div>
            </section>

            <!-- 영화 장르 퀵 검색 -->
            <section class="quick-search-section">
                <h2 class="section-title">인기 장르 검색</h2>
                <div class="genre-buttons">
                    <button class="genre-btn" onclick="searchByGenre('드라마')">드라마</button>
                    <button class="genre-btn" onclick="searchByGenre('로맨스')">로맨스</button>
                    <button class="genre-btn" onclick="searchByGenre('액션')">액션</button>
                    <button class="genre-btn" onclick="searchByGenre('스릴러')">스릴러</button>
                    <button class="genre-btn" onclick="searchByGenre('코미디')">코미디</button>
                    <button class="genre-btn" onclick="searchByGenre('SF')">SF</button>
                    <button class="genre-btn" onclick="searchByGenre('판타지')">판타지</button>
                    <button class="genre-btn" onclick="searchByGenre('애니메이션')">애니메이션</button>
                </div>
                
                <div id="quick-search-results" class="search-results"></div>
            </section>

            <!-- CTA 섹션 -->
            <section class="cta-section">
                <div class="cta-content">
                    <h2>지금 바로 시작하세요</h2>
                    <p>몇 번의 클릭만으로 당신만의 취향 프로파일을 만들 수 있습니다</p>
                    <a href="pages/profile.php" class="btn btn-primary btn-large">
                        취향 분석 시작하기
                    </a>
                </div>
            </section>
        </main>

        <!-- 푸터 -->
        <footer class="main-footer">
            <p>&copy; 2024 Culture Curator. 영화진흥위원회 API 제공</p>
            <p class="footer-tech">Built with PHP & Python | AI-Powered Recommendation</p>
        </footer>
    </div>

    <script src="assets/js/main.js"></script>
    <script src="assets/js/app.js"></script>
    <script>
        // 장르별 빠른 검색
        async function searchByGenre(genre) {
            const resultsDiv = document.getElementById('quick-search-results');
            resultsDiv.innerHTML = '<div class="loading">검색 중...</div>';
            
            try {
                const response = await fetch('php/api/search_movies.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        genre: genre,
                        limit: 10
                    })
                });
                
                const data = await response.json();
                
                if (data.success && data.data.movies) {
                    displayQuickResults(data.data.movies);
                } else {
                    resultsDiv.innerHTML = '<p class="error">검색 결과가 없습니다.</p>';
                }
            } catch (error) {
                resultsDiv.innerHTML = '<p class="error">검색 중 오류가 발생했습니다.</p>';
                console.error(error);
            }
        }
        
        function displayQuickResults(movies) {
            const resultsDiv = document.getElementById('quick-search-results');
            
            if (movies.length === 0) {
                resultsDiv.innerHTML = '<p>검색 결과가 없습니다.</p>';
                return;
            }
            
            let html = '<div class="movie-grid">';
            
            movies.slice(0, 6).forEach(movie => {
                html += `
                    <div class="movie-card">
                        <h4>${movie.title}</h4>
                        <p class="movie-year">${movie.year || '미상'}</p>
                        <p class="movie-genre">${movie.genres.join(', ')}</p>
                        <p class="movie-director">${movie.directors[0] || ''}</p>
                    </div>
                `;
            });
            
            html += '</div>';
            resultsDiv.innerHTML = html;
        }
    </script>
</body>
</html>

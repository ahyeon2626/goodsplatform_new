<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>영화 검색 - Culture Curator</title>
    <link rel="stylesheet" href="../assets/css/style.css">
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
                <a href="recommend.php">추천</a>
                <a href="search.php" class="active">영화 검색</a>
            </nav>
        </header>

        <main class="page-content">
            <div class="page-header">
                <h1>영화 검색</h1>
                <p>영화진흥위원회 API를 통해 장르별 영화를 검색할 수 있습니다</p>
            </div>

            <!-- 검색 폼 -->
            <section class="search-section">
                <div class="search-box">
                    <div class="search-tabs">
                        <button class="tab-btn active" onclick="switchTab('genre')">장르 검색</button>
                        <button class="tab-btn" onclick="switchTab('keyword')">키워드 검색</button>
                    </div>

                    <!-- 장르 검색 -->
                    <div id="genre-search" class="search-form active">
                        <h3>장르별 영화 검색</h3>
                        <div class="form-group">
                            <label>장르 선택</label>
                            <div class="genre-select-grid">
                                <label class="genre-option">
                                    <input type="radio" name="genre" value="드라마" checked>
                                    <span>드라마</span>
                                </label>
                                <label class="genre-option">
                                    <input type="radio" name="genre" value="로맨스">
                                    <span>로맨스</span>
                                </label>
                                <label class="genre-option">
                                    <input type="radio" name="genre" value="액션">
                                    <span>액션</span>
                                </label>
                                <label class="genre-option">
                                    <input type="radio" name="genre" value="스릴러">
                                    <span>스릴러</span>
                                </label>
                                <label class="genre-option">
                                    <input type="radio" name="genre" value="코미디">
                                    <span>코미디</span>
                                </label>
                                <label class="genre-option">
                                    <input type="radio" name="genre" value="SF">
                                    <span>SF</span>
                                </label>
                                <label class="genre-option">
                                    <input type="radio" name="genre" value="판타지">
                                    <span>판타지</span>
                                </label>
                                <label class="genre-option">
                                    <input type="radio" name="genre" value="공포">
                                    <span>공포</span>
                                </label>
                                <label class="genre-option">
                                    <input type="radio" name="genre" value="애니메이션">
                                    <span>애니메이션</span>
                                </label>
                            </div>
                        </div>
                        <button class="btn btn-primary" onclick="searchMovies('genre')">검색하기</button>
                    </div>

                    <!-- 키워드 검색 -->
                    <div id="keyword-search" class="search-form">
                        <h3>키워드 검색</h3>
                        <div class="form-group">
                            <label for="keyword-input">영화 제목</label>
                            <input type="text" id="keyword-input" class="form-input" 
                                   placeholder="예: 어벤져스, 타이타닉">
                        </div>
                        <button class="btn btn-primary" onclick="searchMovies('keyword')">검색하기</button>
                    </div>
                </div>
            </section>

            <!-- 검색 결과 -->
            <section class="results-section">
                <div id="search-results"></div>
            </section>
        </main>

        <footer class="main-footer">
            <p>&copy; 2024 Culture Curator</p>
        </footer>
    </div>

    <script src="../assets/js/main.js"></script>
    <script src="../assets/js/app.js"></script>
    <script>
        // 탭 전환
        function switchTab(tab) {
            const tabs = document.querySelectorAll('.tab-btn');
            const forms = document.querySelectorAll('.search-form');
            
            tabs.forEach(t => t.classList.remove('active'));
            forms.forEach(f => f.classList.remove('active'));
            
            if (tab === 'genre') {
                tabs[0].classList.add('active');
                document.getElementById('genre-search').classList.add('active');
            } else {
                tabs[1].classList.add('active');
                document.getElementById('keyword-search').classList.add('active');
            }
        }

        // 영화 검색
        async function searchMovies(type) {
            const resultsDiv = document.getElementById('search-results');
            resultsDiv.innerHTML = '<div class="loading">검색 중입니다...</div>';

            let searchData = {};
            
            if (type === 'genre') {
                const selectedGenre = document.querySelector('input[name="genre"]:checked');
                if (!selectedGenre) {
                    alert('장르를 선택해주세요');
                    return;
                }
                searchData.genre = selectedGenre.value;
            } else {
                const keyword = document.getElementById('keyword-input').value.trim();
                if (!keyword) {
                    alert('키워드를 입력해주세요');
                    return;
                }
                searchData.keyword = keyword;
            }

            searchData.limit = 20;

            try {
                const response = await fetch('../php/api/search_movies.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(searchData)
                });

                const data = await response.json();

                if (data.success && data.data.movies) {
                    displayResults(data.data.movies);
                } else {
                    resultsDiv.innerHTML = `<div class="error-message">${data.error || '검색 결과가 없습니다'}</div>`;
                }
            } catch (error) {
                resultsDiv.innerHTML = '<div class="error-message">검색 중 오류가 발생했습니다</div>';
                console.error(error);
            }
        }

        // 결과 표시
        function displayResults(movies) {
            const resultsDiv = document.getElementById('search-results');

            if (movies.length === 0) {
                resultsDiv.innerHTML = '<div class="no-results">검색 결과가 없습니다</div>';
                return;
            }

            let html = `
                <div class="results-header">
                    <h2>검색 결과 (${movies.length}개)</h2>
                </div>
                <div class="movies-list">
            `;

            movies.forEach((movie, index) => {
                const directors = movie.directors.map(d => d.peopleNm || d).join(', ');
                const genres = movie.genres.join(', ');
                
                html += `
                    <div class="movie-item">
                        <div class="movie-number">${index + 1}</div>
                        <div class="movie-info">
                            <h3 class="movie-title">${movie.title}</h3>
                            ${movie.title_en ? `<p class="movie-title-en">${movie.title_en}</p>` : ''}
                            <div class="movie-meta">
                                <span class="meta-item">📅 ${movie.year || '미상'}</span>
                                ${genres ? `<span class="meta-item">🎭 ${genres}</span>` : ''}
                                ${directors ? `<span class="meta-item">🎬 ${directors}</span>` : ''}
                                ${movie.nation ? `<span class="meta-item">🌍 ${movie.nation}</span>` : ''}
                            </div>
                        </div>
                        <div class="movie-actions">
                            <button class="btn btn-small" onclick="viewDetail('${movie.movie_code}')">상세보기</button>
                            <button class="btn btn-small btn-secondary" onclick="addToWishlist('${movie.movie_code}')">담기</button>
                        </div>
                    </div>
                `;
            });

            html += '</div>';
            resultsDiv.innerHTML = html;
        }

        // 상세보기
        function viewDetail(movieCode) {
            alert(`영화 코드: ${movieCode}\n상세 정보 기능은 추후 구현 예정입니다.`);
        }

        // 위시리스트 추가
        function addToWishlist(movieCode) {
            alert('위시리스트에 추가되었습니다!');
        }
    </script>
</body>
</html>

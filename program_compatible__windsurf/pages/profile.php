<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>취향 분석 - Culture Curator</title>
    <link rel="stylesheet" href="../assets/css/style.css">
    <style>
        .content-selector {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
            gap: 1rem;
            margin: 2rem 0;
        }
        
        .content-item {
            border: 2px solid var(--border-color);
            border-radius: 10px;
            padding: 1rem;
            cursor: pointer;
            transition: all 0.3s;
            text-align: center;
        }
        
        .content-item.selected {
            border-color: var(--primary-color);
            background: linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(139, 92, 246, 0.1));
        }
        
        .content-item:hover {
            transform: translateY(-3px);
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
        }
        
        .rating-stars {
            display: flex;
            justify-content: center;
            gap: 0.3rem;
            margin-top: 0.5rem;
        }
        
        .star {
            font-size: 1.5rem;
            cursor: pointer;
            color: #ddd;
        }
        
        .star.active {
            color: #fbbf24;
        }
        
        .mood-selector {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
            gap: 1rem;
            margin: 2rem 0;
        }
        
        .mood-item {
            padding: 1rem;
            background: var(--light-bg);
            border: 2px solid transparent;
            border-radius: 10px;
            text-align: center;
            cursor: pointer;
            transition: all 0.3s;
        }
        
        .mood-item.selected {
            background: var(--primary-color);
            color: white;
            border-color: var(--primary-color);
        }
        
        .step-container {
            display: none;
        }
        
        .step-container.active {
            display: block;
        }
        
        .progress-bar {
            width: 100%;
            height: 8px;
            background: var(--border-color);
            border-radius: 10px;
            margin-bottom: 2rem;
            overflow: hidden;
        }
        
        .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, var(--primary-color), var(--secondary-color));
            transition: width 0.3s;
        }
        
        .step-nav {
            display: flex;
            justify-content: space-between;
            margin-top: 2rem;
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
                <a href="profile.php" class="active">취향 분석</a>
                <a href="recommend.php">추천</a>
                <a href="search.php">영화 검색</a>
            </nav>
        </header>

        <main class="page-content">
            <div class="page-header">
                <h1>취향 분석</h1>
                <p>좋아하는 콘텐츠를 선택하고 평가하여 나만의 취향 프로파일을 만들어보세요</p>
            </div>

            <!-- 진행 바 -->
            <div class="progress-bar">
                <div class="progress-fill" id="progressBar" style="width: 33%"></div>
            </div>

            <!-- Step 1: 영화 선택 -->
            <section id="step1" class="step-container active">
                <h2>Step 1. 좋아하는 영화를 선택하세요 (3~5개)</h2>
                <p style="color: var(--text-light); margin-bottom: 1rem;">
                    선택한 영화: <span id="selectedCount">0</span> / 5
                </p>
                
                <div class="content-selector" id="movieSelector">
                    <!-- 영화 목록은 JavaScript로 로드 -->
                </div>
                
                <div class="step-nav">
                    <button class="btn btn-secondary" disabled>이전</button>
                    <button class="btn btn-primary" onclick="nextStep(1)">다음 단계</button>
                </div>
            </section>

            <!-- Step 2: 별점 평가 -->
            <section id="step2" class="step-container">
                <h2>Step 2. 선택한 영화를 평가하세요</h2>
                <p style="color: var(--text-light); margin-bottom: 1rem;">
                    별점을 클릭하여 평가해주세요 (1~5점)
                </p>
                
                <div id="ratingSection">
                    <!-- 선택한 영화 평가 UI -->
                </div>
                
                <div class="step-nav">
                    <button class="btn btn-secondary" onclick="prevStep(2)">이전</button>
                    <button class="btn btn-primary" onclick="nextStep(2)">다음 단계</button>
                </div>
            </section>

            <!-- Step 3: 선호 분위기 선택 -->
            <section id="step3" class="step-container">
                <h2>Step 3. 선호하는 분위기를 선택하세요</h2>
                <p style="color: var(--text-light); margin-bottom: 1rem;">
                    여러 개 선택 가능합니다
                </p>
                
                <div class="mood-selector">
                    <div class="mood-item" onclick="toggleMood(1)">
                        <div style="font-size: 2rem;">😊</div>
                        <div>밝은</div>
                    </div>
                    <div class="mood-item" onclick="toggleMood(2)">
                        <div style="font-size: 2rem;">😢</div>
                        <div>우울한</div>
                    </div>
                    <div class="mood-item" onclick="toggleMood(3)">
                        <div style="font-size: 2rem;">😰</div>
                        <div>긴장감</div>
                    </div>
                    <div class="mood-item" onclick="toggleMood(4)">
                        <div style="font-size: 2rem;">😭</div>
                        <div>감동</div>
                    </div>
                    <div class="mood-item" onclick="toggleMood(5)">
                        <div style="font-size: 2rem;">😌</div>
                        <div>잔잔한</div>
                    </div>
                    <div class="mood-item" onclick="toggleMood(6)">
                        <div style="font-size: 2rem;">🔥</div>
                        <div>강렬한</div>
                    </div>
                    <div class="mood-item" onclick="toggleMood(7)">
                        <div style="font-size: 2rem;">🤗</div>
                        <div>따뜻한</div>
                    </div>
                    <div class="mood-item" onclick="toggleMood(8)">
                        <div style="font-size: 2rem;">❄️</div>
                        <div>차가운</div>
                    </div>
                </div>
                
                <div class="step-nav">
                    <button class="btn btn-secondary" onclick="prevStep(3)">이전</button>
                    <button class="btn btn-primary" onclick="submitProfile()">분석 완료</button>
                </div>
            </section>
        </main>

        <footer class="main-footer">
            <p>&copy; 2024 Culture Curator</p>
        </footer>
    </div>

    <script src="../assets/js/main.js"></script>
    <script src="../assets/js/app.js"></script>
    <script>
        // 전역 상태
        let selectedMovies = [];
        let movieRatings = {};
        let selectedMoods = [];

        // 샘플 영화 데이터 (실제로는 DB에서 로드)
        const sampleMovies = [
            { id: 1, title: '기생충', year: 2019, genres: ['드라마', '스릴러'] },
            { id: 2, title: '인터스텔라', year: 2014, genres: ['SF', '드라마'] },
            { id: 3, title: '타이타닉', year: 1997, genres: ['로맨스', '드라마'] },
            { id: 4, title: '어벤져스: 엔드게임', year: 2019, genres: ['액션', 'SF'] },
            { id: 5, title: '코코', year: 2017, genres: ['애니메이션', '판타지'] },
            { id: 6, title: '쇼생크 탈출', year: 1994, genres: ['드라마'] },
            { id: 7, title: '포레스트 검프', year: 1994, genres: ['드라마', '로맨스'] },
            { id: 8, title: '인셉션', year: 2010, genres: ['SF', '스릴러'] },
            { id: 9, title: '라라랜드', year: 2016, genres: ['로맨스', '뮤지컬'] },
            { id: 10, title: '겨울왕국', year: 2013, genres: ['애니메이션', '판타지'] }
        ];

        // 영화 목록 렌더링
        function renderMovies() {
            const container = document.getElementById('movieSelector');
            let html = '';
            
            sampleMovies.forEach(movie => {
                html += `
                    <div class="content-item" onclick="toggleMovie(${movie.id})">
                        <h4>${movie.title}</h4>
                        <p style="font-size: 0.85rem; color: var(--text-light);">${movie.year}</p>
                        <p style="font-size: 0.8rem; color: var(--text-light);">${movie.genres.join(', ')}</p>
                    </div>
                `;
            });
            
            container.innerHTML = html;
        }

        // 영화 선택/해제
        function toggleMovie(movieId) {
            const index = selectedMovies.indexOf(movieId);
            const items = document.querySelectorAll('.content-item');
            
            if (index > -1) {
                selectedMovies.splice(index, 1);
            } else {
                if (selectedMovies.length >= 5) {
                    alert('최대 5개까지 선택 가능합니다');
                    return;
                }
                selectedMovies.push(movieId);
            }
            
            // UI 업데이트
            items.forEach((item, idx) => {
                if (selectedMovies.includes(sampleMovies[idx].id)) {
                    item.classList.add('selected');
                } else {
                    item.classList.remove('selected');
                }
            });
            
            document.getElementById('selectedCount').textContent = selectedMovies.length;
        }

        // 분위기 선택/해제
        function toggleMood(moodId) {
            const index = selectedMoods.indexOf(moodId);
            const items = document.querySelectorAll('.mood-item');
            
            if (index > -1) {
                selectedMoods.splice(index, 1);
                items[moodId - 1].classList.remove('selected');
            } else {
                selectedMoods.push(moodId);
                items[moodId - 1].classList.add('selected');
            }
        }

        // 별점 렌더링
        function renderRatingSection() {
            const container = document.getElementById('ratingSection');
            let html = '';
            
            selectedMovies.forEach(movieId => {
                const movie = sampleMovies.find(m => m.id === movieId);
                html += `
                    <div style="background: var(--light-bg); padding: 1.5rem; border-radius: 10px; margin-bottom: 1rem;">
                        <h3>${movie.title}</h3>
                        <div class="rating-stars" id="stars-${movieId}">
                            ${[1, 2, 3, 4, 5].map(star => 
                                `<span class="star" onclick="setRating(${movieId}, ${star})">★</span>`
                            ).join('')}
                        </div>
                    </div>
                `;
            });
            
            container.innerHTML = html;
        }

        // 별점 설정
        function setRating(movieId, rating) {
            movieRatings[movieId] = rating;
            
            const stars = document.querySelectorAll(`#stars-${movieId} .star`);
            stars.forEach((star, idx) => {
                if (idx < rating) {
                    star.classList.add('active');
                } else {
                    star.classList.remove('active');
                }
            });
        }

        // 다음 단계
        function nextStep(currentStep) {
            if (currentStep === 1) {
                if (selectedMovies.length < 3) {
                    alert('최소 3개의 영화를 선택해주세요');
                    return;
                }
                renderRatingSection();
            } else if (currentStep === 2) {
                if (Object.keys(movieRatings).length < selectedMovies.length) {
                    alert('모든 영화에 별점을 매겨주세요');
                    return;
                }
            }
            
            document.getElementById(`step${currentStep}`).classList.remove('active');
            document.getElementById(`step${currentStep + 1}`).classList.add('active');
            
            const progress = ((currentStep + 1) / 3) * 100;
            document.getElementById('progressBar').style.width = progress + '%';
        }

        // 이전 단계
        function prevStep(currentStep) {
            document.getElementById(`step${currentStep}`).classList.remove('active');
            document.getElementById(`step${currentStep - 1}`).classList.add('active');
            
            const progress = ((currentStep - 1) / 3) * 100;
            document.getElementById('progressBar').style.width = progress + '%';
        }

        // 프로파일 제출
        async function submitProfile() {
            if (selectedMoods.length === 0) {
                alert('최소 1개의 분위기를 선택해주세요');
                return;
            }
            
            const profileData = {
                movies: selectedMovies.map(id => ({
                    id: id,
                    rating: movieRatings[id]
                })),
                moods: selectedMoods
            };
            
            // 로컬 저장
            utils.saveToStorage('user_profile', profileData);
            
            alert('취향 분석이 완료되었습니다!\n추천 페이지로 이동합니다.');
            window.location.href = 'recommend.php';
        }

        // 초기화
        document.addEventListener('DOMContentLoaded', function() {
            renderMovies();
        });
    </script>
</body>
</html>

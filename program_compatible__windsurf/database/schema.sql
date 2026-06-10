-- 문화 콘텐츠 큐레이션 데이터베이스 스키마

-- 기존 데이터베이스 사용 (ahyeon2626)
USE ahyeon2626;

-- 사용자 테이블
CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 콘텐츠 타입 (영화, 도서, 뮤지컬)
CREATE TABLE IF NOT EXISTS content_types (
    type_id INT AUTO_INCREMENT PRIMARY KEY,
    type_name VARCHAR(20) NOT NULL UNIQUE,
    type_code VARCHAR(10) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO content_types (type_name, type_code) VALUES 
    ('영화', 'MOVIE'),
    ('도서', 'BOOK'),
    ('뮤지컬', 'MUSICAL');

-- 장르 테이블
CREATE TABLE IF NOT EXISTS genres (
    genre_id INT AUTO_INCREMENT PRIMARY KEY,
    genre_name VARCHAR(50) NOT NULL,
    genre_code VARCHAR(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO genres (genre_name, genre_code) VALUES
    ('드라마', 'drama'),
    ('로맨스', 'romance'),
    ('액션', 'action'),
    ('스릴러', 'thriller'),
    ('코미디', 'comedy'),
    ('SF', 'scifi'),
    ('판타지', 'fantasy'),
    ('공포', 'horror'),
    ('다큐멘터리', 'documentary'),
    ('애니메이션', 'animation');

-- 분위기/키워드 테이블
CREATE TABLE IF NOT EXISTS moods (
    mood_id INT AUTO_INCREMENT PRIMARY KEY,
    mood_name VARCHAR(30) NOT NULL UNIQUE,
    mood_category VARCHAR(20) NOT NULL COMMENT '감정/분위기/스타일'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO moods (mood_name, mood_category) VALUES
    ('밝은', 'emotion'),
    ('우울한', 'emotion'),
    ('긴장감', 'atmosphere'),
    ('감동', 'emotion'),
    ('잔잔한', 'atmosphere'),
    ('강렬한', 'atmosphere'),
    ('따뜻한', 'emotion'),
    ('차가운', 'emotion'),
    ('유쾌한', 'emotion'),
    ('슬픈', 'emotion');

-- 콘텐츠 테이블 (영화, 도서, 뮤지컬 통합)
CREATE TABLE IF NOT EXISTS contents (
    content_id INT AUTO_INCREMENT PRIMARY KEY,
    type_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    director_author VARCHAR(100) COMMENT '감독/저자',
    release_year INT,
    popularity_score DECIMAL(5,2) DEFAULT 0.0,
    poster_url VARCHAR(500),
    external_id VARCHAR(100) COMMENT '외부 API ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (type_id) REFERENCES content_types(type_id),
    INDEX idx_type (type_id),
    INDEX idx_title (title),
    INDEX idx_popularity (popularity_score)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 콘텐츠-장르 매핑
CREATE TABLE IF NOT EXISTS content_genres (
    content_id INT NOT NULL,
    genre_id INT NOT NULL,
    weight DECIMAL(3,2) DEFAULT 1.0 COMMENT '장르 비중',
    PRIMARY KEY (content_id, genre_id),
    FOREIGN KEY (content_id) REFERENCES contents(content_id) ON DELETE CASCADE,
    FOREIGN KEY (genre_id) REFERENCES genres(genre_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 콘텐츠-분위기 매핑
CREATE TABLE IF NOT EXISTS content_moods (
    content_id INT NOT NULL,
    mood_id INT NOT NULL,
    weight DECIMAL(3,2) DEFAULT 1.0 COMMENT '분위기 강도',
    PRIMARY KEY (content_id, mood_id),
    FOREIGN KEY (content_id) REFERENCES contents(content_id) ON DELETE CASCADE,
    FOREIGN KEY (mood_id) REFERENCES moods(mood_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 사용자 취향 프로파일
CREATE TABLE IF NOT EXISTS user_profiles (
    profile_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    genre_vector JSON COMMENT '장르 선호도 벡터',
    mood_vector JSON COMMENT '분위기 선호도 벡터',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 사용자 콘텐츠 평가 (좋아요/별점)
CREATE TABLE IF NOT EXISTS user_ratings (
    rating_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    content_id INT NOT NULL,
    rating DECIMAL(2,1) CHECK (rating >= 0 AND rating <= 5),
    is_liked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (content_id) REFERENCES contents(content_id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_content (user_id, content_id),
    INDEX idx_user (user_id),
    INDEX idx_content (content_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 추천 로그
CREATE TABLE IF NOT EXISTS recommendation_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    content_id INT NOT NULL,
    recommendation_score DECIMAL(5,4),
    explanation TEXT COMMENT '추천 이유',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (content_id) REFERENCES contents(content_id) ON DELETE CASCADE,
    INDEX idx_user_date (user_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 샘플 데이터: 영화 콘텐츠
INSERT INTO contents (type_id, title, description, director_author, release_year, popularity_score) VALUES
    (1, '기생충', '전원 백수인 기택 가족이 고액 과외를 하게 되면서 벌어지는 이야기', '봉준호', 2019, 9.5),
    (1, '인터스텔라', '지구의 미래를 위해 우주로 떠나는 사람들의 이야기', '크리스토퍼 놀란', 2014, 9.2),
    (1, '타이타닉', '침몰하는 타이타닉호에서 피어난 사랑 이야기', '제임스 카메론', 1997, 8.8),
    (1, '어벤져스: 엔드게임', '타노스에 맞서는 마지막 전투', '루소 형제', 2019, 9.0),
    (1, '코코', '죽은 자들의 세계로 떠난 소년의 모험', '리 언크리치', 2017, 8.9);

-- 영화-장르 매핑
INSERT INTO content_genres (content_id, genre_id, weight) VALUES
    (1, 1, 0.6), (1, 4, 0.4),  -- 기생충: 드라마, 스릴러
    (2, 6, 0.5), (2, 1, 0.5),  -- 인터스텔라: SF, 드라마
    (3, 2, 0.7), (3, 1, 0.3),  -- 타이타닉: 로맨스, 드라마
    (4, 3, 0.6), (4, 6, 0.4),  -- 어벤져스: 액션, SF
    (5, 10, 0.5), (5, 7, 0.5); -- 코코: 애니메이션, 판타지

-- 영화-분위기 매핑
INSERT INTO content_moods (content_id, mood_id, weight) VALUES
    (1, 3, 0.7), (1, 8, 0.3),  -- 기생충: 긴장감, 차가운
    (2, 4, 0.5), (2, 6, 0.5),  -- 인터스텔라: 감동, 강렬한
    (3, 4, 0.6), (3, 10, 0.4), -- 타이타닉: 감동, 슬픈
    (4, 6, 0.7), (4, 3, 0.3),  -- 어벤져스: 강렬한, 긴장감
    (5, 7, 0.6), (5, 4, 0.4);  -- 코코: 따뜻한, 감동

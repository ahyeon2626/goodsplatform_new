<?php
/**
 * 영화 검색 API (영화진흥위원회 연동)
 * 장르별 영화 검색 기능
 */

require_once __DIR__ . '/../../config/config.php';

header('Content-Type: application/json; charset=utf-8');

// POST 요청만 허용
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    errorResponse('POST 요청만 허용됩니다', 405);
}

// 입력 데이터 파싱
$input = json_decode(file_get_contents('php://input'), true);

// 파라미터 검증
$genre = $input['genre'] ?? '';
$keyword = $input['keyword'] ?? '';
$limit = intval($input['limit'] ?? 20);

if (empty($genre) && empty($keyword)) {
    errorResponse('장르 또는 키워드를 입력해주세요');
}

// Python CLI 호출
$pythonScript = PYTHON_ENGINE_PATH . 'cli.py';

// 검색 타입에 따라 명령어 구성
if (!empty($genre)) {
    $command = sprintf(
        '%s %s --action search-genre --genre %s --limit %d',
        PYTHON_PATH,
        escapeshellarg($pythonScript),
        escapeshellarg($genre),
        $limit
    );
} else {
    $command = sprintf(
        '%s %s --action search-keyword --keyword %s --limit %d',
        PYTHON_PATH,
        escapeshellarg($pythonScript),
        escapeshellarg($keyword),
        $limit
    );
}

// Python 스크립트 실행
exec($command . ' 2>&1', $output, $returnCode);

if ($returnCode !== 0) {
    errorResponse('영화 검색 중 오류가 발생했습니다: ' . implode("\n", $output), 500);
}

// 결과 파싱
$result = json_decode(implode("\n", $output), true);

if (json_last_error() !== JSON_ERROR_NONE) {
    errorResponse('API 응답 파싱 실패', 500);
}

// 데이터베이스에 영화 정보 저장 (선택적)
if (!empty($result['movies'])) {
    saveMoviesToDB($result['movies']);
}

successResponse($result, '영화 검색 완료');

/**
 * 영화 정보를 데이터베이스에 저장
 */
function saveMoviesToDB($movies) {
    try {
        $pdo = getDBConnection();
        
        foreach ($movies as $movie) {
            // 중복 체크
            $stmt = $pdo->prepare('SELECT content_id FROM contents WHERE external_id = ? AND type_id = 1');
            $stmt->execute([$movie['movie_code']]);
            
            if ($stmt->fetch()) {
                continue; // 이미 존재하면 스킵
            }
            
            // 영화 정보 삽입
            $stmt = $pdo->prepare('
                INSERT INTO contents (type_id, title, director_author, release_year, external_id, created_at)
                VALUES (1, ?, ?, ?, ?, NOW())
            ');
            
            $director = !empty($movie['directors']) ? $movie['directors'][0] : '';
            
            $stmt->execute([
                $movie['title'],
                $director,
                $movie['year'],
                $movie['movie_code']
            ]);
            
            $contentId = $pdo->lastInsertId();
            
            // 장르 매핑
            if (!empty($movie['genres'])) {
                saveGenreMapping($pdo, $contentId, $movie['genres']);
            }
        }
    } catch (PDOException $e) {
        // 로그 기록 (실제 운영에서는 적절한 로깅 처리)
        error_log('영화 저장 실패: ' . $e->getMessage());
    }
}

/**
 * 장르 매핑 저장
 */
function saveGenreMapping($pdo, $contentId, $genres) {
    $genreMap = [
        '드라마' => 1,
        '로맨스' => 2,
        '액션' => 3,
        '스릴러' => 4,
        '코미디' => 5,
        'SF' => 6,
        '판타지' => 7,
        '공포' => 8,
        '다큐멘터리' => 9,
        '애니메이션' => 10
    ];
    
    foreach ($genres as $genreName) {
        $genreId = $genreMap[$genreName] ?? null;
        
        if ($genreId) {
            $stmt = $pdo->prepare('
                INSERT IGNORE INTO content_genres (content_id, genre_id, weight)
                VALUES (?, ?, 1.0)
            ');
            $stmt->execute([$contentId, $genreId]);
        }
    }
}
?>

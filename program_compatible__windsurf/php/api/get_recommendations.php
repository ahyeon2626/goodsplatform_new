<?php
/**
 * 추천 생성 API
 * Python 추천 엔진과 연동하여 개인화된 추천 제공
 */

require_once __DIR__ . '/../../config/config.php';

header('Content-Type: application/json; charset=utf-8');

// POST 요청만 허용
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    errorResponse('POST 요청만 허용됩니다', 405);
}

// 입력 데이터
$input = json_decode(file_get_contents('php://input'), true);

$userId = intval($input['user_id'] ?? 0);
$contentType = $input['content_type'] ?? 'all'; // movie, book, musical, all
$topN = intval($input['top_n'] ?? 10);

if ($userId <= 0) {
    errorResponse('유효한 사용자 ID가 필요합니다');
}

try {
    $pdo = getDBConnection();
    
    // 사용자 취향 프로파일 조회
    $userProfile = getUserProfile($pdo, $userId);
    
    if (!$userProfile) {
        errorResponse('사용자 프로파일이 없습니다. 먼저 콘텐츠를 평가해주세요', 404);
    }
    
    // 추천 후보 콘텐츠 조회
    $candidateContents = getCandidateContents($pdo, $userId, $contentType);
    
    if (empty($candidateContents)) {
        errorResponse('추천 가능한 콘텐츠가 없습니다', 404);
    }
    
    // Python 추천 엔진 호출
    $recommendations = callRecommendationEngine(
        $userProfile,
        $candidateContents,
        $topN
    );
    
    // 추천 로그 저장
    saveRecommendationLogs($pdo, $userId, $recommendations);
    
    successResponse([
        'user_id' => $userId,
        'recommendations' => $recommendations,
        'total_candidates' => count($candidateContents)
    ], '추천 생성 완료');
    
} catch (Exception $e) {
    errorResponse('추천 생성 실패: ' . $e->getMessage(), 500);
}

/**
 * 사용자 취향 프로파일 조회
 */
function getUserProfile($pdo, $userId) {
    // 사용자의 평가 데이터 조회
    $stmt = $pdo->prepare('
        SELECT 
            ur.content_id,
            ur.rating,
            c.content_id,
            c.title
        FROM user_ratings ur
        JOIN contents c ON ur.content_id = c.content_id
        WHERE ur.user_id = ?
        ORDER BY ur.created_at DESC
    ');
    $stmt->execute([$userId]);
    $ratings = $stmt->fetchAll();
    
    if (empty($ratings)) {
        return null;
    }
    
    // 각 콘텐츠의 장르/분위기 정보 수집
    $ratingData = [];
    foreach ($ratings as $rating) {
        $genres = getContentGenres($pdo, $rating['content_id']);
        $moods = getContentMoods($pdo, $rating['content_id']);
        
        $ratingData[] = [
            'content_id' => $rating['content_id'],
            'rating' => floatval($rating['rating']),
            'genres' => $genres,
            'moods' => $moods
        ];
    }
    
    // Python으로 프로파일 생성
    return createUserProfileWithPython($ratingData);
}

/**
 * 콘텐츠의 장르 정보 조회
 */
function getContentGenres($pdo, $contentId) {
    $stmt = $pdo->prepare('
        SELECT genre_id, weight
        FROM content_genres
        WHERE content_id = ?
    ');
    $stmt->execute([$contentId]);
    
    $genres = [];
    while ($row = $stmt->fetch()) {
        $genres[$row['genre_id']] = floatval($row['weight']);
    }
    
    return $genres;
}

/**
 * 콘텐츠의 분위기 정보 조회
 */
function getContentMoods($pdo, $contentId) {
    $stmt = $pdo->prepare('
        SELECT mood_id, weight
        FROM content_moods
        WHERE content_id = ?
    ');
    $stmt->execute([$contentId]);
    
    $moods = [];
    while ($row = $stmt->fetch()) {
        $moods[$row['mood_id']] = floatval($row['weight']);
    }
    
    return $moods;
}

/**
 * Python으로 사용자 프로파일 생성
 */
function createUserProfileWithPython($ratingData) {
    $pythonScript = PYTHON_ENGINE_PATH . 'cli.py';
    $tempFile = sys_get_temp_dir() . '/user_ratings_' . uniqid() . '.json';
    
    file_put_contents($tempFile, json_encode(['ratings' => $ratingData]));
    
    $command = sprintf(
        '%s %s --action create-profile --input %s',
        PYTHON_PATH,
        escapeshellarg($pythonScript),
        escapeshellarg($tempFile)
    );
    
    exec($command . ' 2>&1', $output, $returnCode);
    unlink($tempFile);
    
    if ($returnCode !== 0) {
        throw new Exception('프로파일 생성 실패');
    }
    
    $result = json_decode(implode("\n", $output), true);
    return $result['profile'] ?? null;
}

/**
 * 추천 후보 콘텐츠 조회
 */
function getCandidateContents($pdo, $userId, $contentType) {
    // 이미 평가한 콘텐츠 제외
    $typeCondition = $contentType !== 'all' 
        ? 'AND ct.type_code = :type_code' 
        : '';
    
    $sql = "
        SELECT 
            c.content_id,
            c.title,
            c.description,
            c.director_author,
            c.release_year,
            c.popularity_score,
            ct.type_code
        FROM contents c
        JOIN content_types ct ON c.type_id = ct.type_id
        WHERE c.content_id NOT IN (
            SELECT content_id FROM user_ratings WHERE user_id = :user_id
        )
        $typeCondition
        LIMIT 100
    ";
    
    $stmt = $pdo->prepare($sql);
    $stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
    
    if ($contentType !== 'all') {
        $stmt->bindValue(':type_code', strtoupper($contentType), PDO::PARAM_STR);
    }
    
    $stmt->execute();
    $contents = $stmt->fetchAll();
    
    // 각 콘텐츠의 장르/분위기 정보 추가
    foreach ($contents as &$content) {
        $content['genres'] = getContentGenres($pdo, $content['content_id']);
        $content['moods'] = getContentMoods($pdo, $content['content_id']);
        $content['popularity_score'] = floatval($content['popularity_score']);
    }
    
    return $contents;
}

/**
 * Python 추천 엔진 호출
 */
function callRecommendationEngine($userProfile, $contents, $topN) {
    $pythonScript = PYTHON_ENGINE_PATH . 'cli.py';
    $tempFile = sys_get_temp_dir() . '/recommend_input_' . uniqid() . '.json';
    
    $inputData = [
        'user_profile' => $userProfile,
        'contents' => $contents,
        'top_n' => $topN
    ];
    
    file_put_contents($tempFile, json_encode($inputData));
    
    $command = sprintf(
        '%s %s --action recommend --input %s',
        PYTHON_PATH,
        escapeshellarg($pythonScript),
        escapeshellarg($tempFile)
    );
    
    exec($command . ' 2>&1', $output, $returnCode);
    unlink($tempFile);
    
    if ($returnCode !== 0) {
        throw new Exception('추천 엔진 호출 실패: ' . implode("\n", $output));
    }
    
    $result = json_decode(implode("\n", $output), true);
    return $result['recommendations'] ?? [];
}

/**
 * 추천 로그 저장
 */
function saveRecommendationLogs($pdo, $userId, $recommendations) {
    $stmt = $pdo->prepare('
        INSERT INTO recommendation_logs 
        (user_id, content_id, recommendation_score, explanation, created_at)
        VALUES (?, ?, ?, ?, NOW())
    ');
    
    foreach ($recommendations as $rec) {
        $stmt->execute([
            $userId,
            $rec['content_id'],
            $rec['score'],
            $rec['explanation']
        ]);
    }
}
?>

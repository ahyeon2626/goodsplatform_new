<?php
/**
 * 콘텐츠 평가 API
 * 사용자가 콘텐츠에 별점/좋아요 평가
 */

require_once __DIR__ . '/../../config/config.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    errorResponse('POST 요청만 허용됩니다', 405);
}

$input = json_decode(file_get_contents('php://input'), true);

$userId = intval($input['user_id'] ?? 0);
$contentId = intval($input['content_id'] ?? 0);
$rating = floatval($input['rating'] ?? 0);
$isLiked = boolval($input['is_liked'] ?? false);

if ($userId <= 0 || $contentId <= 0) {
    errorResponse('유효한 사용자 ID와 콘텐츠 ID가 필요합니다');
}

if ($rating < 0 || $rating > 5) {
    errorResponse('별점은 0~5 사이여야 합니다');
}

try {
    $pdo = getDBConnection();
    
    // 기존 평가 확인
    $stmt = $pdo->prepare('
        SELECT rating_id FROM user_ratings 
        WHERE user_id = ? AND content_id = ?
    ');
    $stmt->execute([$userId, $contentId]);
    $existing = $stmt->fetch();
    
    if ($existing) {
        // 업데이트
        $stmt = $pdo->prepare('
            UPDATE user_ratings 
            SET rating = ?, is_liked = ?
            WHERE user_id = ? AND content_id = ?
        ');
        $stmt->execute([$rating, $isLiked, $userId, $contentId]);
        $message = '평가가 업데이트되었습니다';
    } else {
        // 삽입
        $stmt = $pdo->prepare('
            INSERT INTO user_ratings (user_id, content_id, rating, is_liked, created_at)
            VALUES (?, ?, ?, ?, NOW())
        ');
        $stmt->execute([$userId, $contentId, $rating, $isLiked]);
        $message = '평가가 저장되었습니다';
    }
    
    // 사용자 프로파일 업데이트 트리거
    updateUserProfile($pdo, $userId);
    
    successResponse([
        'user_id' => $userId,
        'content_id' => $contentId,
        'rating' => $rating
    ], $message);
    
} catch (PDOException $e) {
    errorResponse('평가 저장 실패: ' . $e->getMessage(), 500);
}

/**
 * 사용자 프로파일 업데이트
 */
function updateUserProfile($pdo, $userId) {
    // 사용자의 모든 평가 조회
    $stmt = $pdo->prepare('
        SELECT 
            ur.content_id,
            ur.rating,
            c.content_id,
            c.title
        FROM user_ratings ur
        JOIN contents c ON ur.content_id = c.content_id
        WHERE ur.user_id = ?
    ');
    $stmt->execute([$userId]);
    $ratings = $stmt->fetchAll();
    
    if (empty($ratings)) {
        return;
    }
    
    // 장르/분위기 벡터 계산
    $genreVector = [];
    $moodVector = [];
    $totalWeight = 0;
    
    foreach ($ratings as $rating) {
        $weight = floatval($rating['rating']) / 5.0;
        $totalWeight += $weight;
        
        // 장르
        $genres = getContentGenres($pdo, $rating['content_id']);
        foreach ($genres as $genreId => $genreWeight) {
            if (!isset($genreVector[$genreId])) {
                $genreVector[$genreId] = 0;
            }
            $genreVector[$genreId] += $weight * $genreWeight;
        }
        
        // 분위기
        $moods = getContentMoods($pdo, $rating['content_id']);
        foreach ($moods as $moodId => $moodWeight) {
            if (!isset($moodVector[$moodId])) {
                $moodVector[$moodId] = 0;
            }
            $moodVector[$moodId] += $weight * $moodWeight;
        }
    }
    
    // 정규화
    if ($totalWeight > 0) {
        foreach ($genreVector as $key => $value) {
            $genreVector[$key] = round($value / $totalWeight, 4);
        }
        foreach ($moodVector as $key => $value) {
            $moodVector[$key] = round($value / $totalWeight, 4);
        }
    }
    
    // 프로파일 저장
    $stmt = $pdo->prepare('
        INSERT INTO user_profiles (user_id, genre_vector, mood_vector, updated_at)
        VALUES (?, ?, ?, NOW())
        ON DUPLICATE KEY UPDATE 
            genre_vector = VALUES(genre_vector),
            mood_vector = VALUES(mood_vector),
            updated_at = NOW()
    ');
    
    $stmt->execute([
        $userId,
        json_encode($genreVector),
        json_encode($moodVector)
    ]);
}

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
?>

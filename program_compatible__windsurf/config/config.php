<?php
// 데이터베이스 설정
define('DB_HOST', 'localhost');
define('DB_USER', 'ahyeon2626');
define('DB_PASS', 'ahyeon2626');
define('DB_NAME', 'ahyeon2626');
define('DB_CHARSET', 'utf8mb4');

// 영화진흥위원회 API 설정
define('KOBIS_API_KEY', '6b12f7b531a3d2495712e66a89436180');
define('KOBIS_API_URL', 'http://www.kobis.or.kr/kobisopenapi/webservice/rest');

// Python 엔진 경로
define('PYTHON_PATH', '/usr/bin/python3');
define('PYTHON_ENGINE_PATH', __DIR__ . '/../python/');

// 세션 설정
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// 데이터베이스 연결 함수
function getDBConnection() {
    try {
        $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
        $pdo = new PDO($dsn, DB_USER, DB_PASS);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        return $pdo;
    } catch (PDOException $e) {
        // 데이터베이스 연결 실패 시 null 반환 (프론트엔드는 작동)
        error_log("데이터베이스 연결 실패: " . $e->getMessage());
        return null;
    }
}

// JSON 응답 함수
function jsonResponse($data, $statusCode = 200) {
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

// 에러 응답 함수
function errorResponse($message, $statusCode = 400) {
    jsonResponse([
        'success' => false,
        'error' => $message
    ], $statusCode);
}

// 성공 응답 함수
function successResponse($data, $message = '') {
    jsonResponse([
        'success' => true,
        'message' => $message,
        'data' => $data
    ], 200);
}
?>

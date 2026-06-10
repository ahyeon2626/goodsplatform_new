<?php
// 데이터베이스 설정 및 테이블 생성 스크립트

// 데이터베이스 연결 설정 (실제 환경에 맞게 수정하세요)
$host = 'localhost';
$username = 'root';
$password = '';
$database = 'attendance_system';

try {
    // 데이터베이스 연결
    $pdo = new PDO("mysql:host=$host;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // 데이터베이스 생성
    $pdo->exec("CREATE DATABASE IF NOT EXISTS `$database` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    $pdo->exec("USE `$database`");
    
    // SQL 파일 읽기 및 실행
    $sql = file_get_contents('database.sql');
    
    // SQL 문을 세미콜론으로 분리하여 실행
    $statements = array_filter(array_map('trim', explode(';', $sql)));
    
    foreach ($statements as $statement) {
        if (!empty($statement)) {
            $pdo->exec($statement);
        }
    }
    
    echo json_encode([
        'success' => true,
        'message' => '데이터베이스가 성공적으로 설정되었습니다.',
        'database' => $database,
        'tables_created' => [
            'employees',
            'attendance_records', 
            'school_location'
        ]
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => '데이터베이스 설정 실패: ' . $e->getMessage(),
        'suggestion' => '데이터베이스 연결 정보를 확인하고 MySQL 서버가 실행 중인지 확인하세요.'
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => '설정 실패: ' . $e->getMessage()
    ]);
}
?>

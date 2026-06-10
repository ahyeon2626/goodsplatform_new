<?php
// system2 데이터베이스에 테이블 생성 스크립트
error_reporting(E_ALL);
ini_set('display_errors', 1);

echo "<h2>🏗️ system2 데이터베이스 테이블 생성</h2>";

try {
    // config.php 포함
    require_once 'config.php';
    
    echo "<p>✅ config.php 로드 성공</p>";
    
    // 데이터베이스 연결
    $database = new Database();
    $conn = $database->getConnection();
    
    echo "<p>✅ MySQL 연결 성공!</p>";
    echo "<p>📊 연결 정보: localhost:3306 / ahyeon2626 / system2</p>";
    
    // 기존 테이블 확인
    echo "<h3>📋 기존 테이블 확인</h3>";
    $stmt = $conn->query("SHOW TABLES");
    $existingTables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    if (empty($existingTables)) {
        echo "<p>📝 기존 테이블 없음 - 새로 생성합니다.</p>";
    } else {
        echo "<p>📝 기존 테이블: " . implode(', ', $existingTables) . "</p>";
    }
    
    // 테이블 생성
    echo "<h3>🔨 테이블 생성 중...</h3>";
    
    // 1. employees 테이블
    echo "<h4>👥 employees 테이블</h4>";
    $employeesSQL = "
        CREATE TABLE IF NOT EXISTS employees (
            id VARCHAR(50) PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            department VARCHAR(100) DEFAULT '미지정',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ";
    
    $conn->exec($employeesSQL);
    echo "<p>✅ employees 테이블 생성 완료</p>";
    
    // 2. attendance_records 테이블
    echo "<h4>📝 attendance_records 테이블</h4>";
    $recordsSQL = "
        CREATE TABLE IF NOT EXISTS attendance_records (
            record_id INT AUTO_INCREMENT PRIMARY KEY,
            employee_id VARCHAR(50) NOT NULL,
            employee_name VARCHAR(100) NOT NULL,
            record_date DATE NOT NULL,
            record_time TIME NOT NULL,
            status ENUM('출근', '퇴근', '결석') NOT NULL,
            location_type ENUM('교내', '교외') NOT NULL,
            gps_coordinates TEXT,
            distance_from_school INT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
            INDEX idx_employee_date (employee_id, record_date),
            INDEX idx_date_status (record_date, status),
            INDEX idx_location_type (location_type)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ";
    
    $conn->exec($recordsSQL);
    echo "<p>✅ attendance_records 테이블 생성 완료</p>";
    
    // 3. school_location 테이블
    echo "<h4>🏫 school_location 테이블</h4>";
    $locationSQL = "
        CREATE TABLE IF NOT EXISTS school_location (
            id INT PRIMARY KEY DEFAULT 1,
            latitude DECIMAL(10, 8) NOT NULL,
            longitude DECIMAL(11, 8) NOT NULL,
            allowed_radius INT NOT NULL DEFAULT 500,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            CHECK (allowed_radius BETWEEN 50 AND 2000)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ";
    
    $conn->exec($locationSQL);
    echo "<p>✅ school_location 테이블 생성 완료</p>";
    
    // 기본 데이터 삽입
    echo "<h3>📊 기본 데이터 삽입</h3>";
    
    // 기본 학교 위치 데이터
    $stmt = $conn->prepare("SELECT COUNT(*) FROM school_location WHERE id = 1");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $conn->exec("
            INSERT INTO school_location (id, latitude, longitude, allowed_radius) 
            VALUES (1, 36.35466966999793, 127.42084980011032, 500)
        ");
        echo "<p>✅ 기본 학교 위치 데이터 삽입 완료</p>";
    } else {
        echo "<p>ℹ️ 기본 학교 위치 데이터 이미 존재</p>";
    }
    
    // 테스트 직원 데이터 (선택사항)
    echo "<h4>👤 테스트 직원 데이터</h4>";
    $testEmployees = [
        ['id' => 'test001', 'name' => '김철수', 'department' => '개발팀'],
        ['id' => 'test002', 'name' => '이영희', 'department' => '디자인팀'],
        ['id' => 'test003', 'name' => '박민수', 'department' => '기획팀']
    ];
    
    foreach ($testEmployees as $emp) {
        $stmt = $conn->prepare("SELECT COUNT(*) FROM employees WHERE id = ?");
        $stmt->execute([$emp['id']]);
        if ($stmt->fetchColumn() == 0) {
            $stmt = $conn->prepare("INSERT INTO employees (id, name, department) VALUES (?, ?, ?)");
            $stmt->execute([$emp['id'], $emp['name'], $emp['department']]);
            echo "<p>✅ 테스트 직원 추가: {$emp['name']} ({$emp['id']})</p>";
        } else {
            echo "<p>ℹ️ 테스트 직원 이미 존재: {$emp['name']}</p>";
        }
    }
    
    // 최종 확인
    echo "<h3>🎉 테이블 생성 완료!</h3>";
    
    // 생성된 테이블 목록
    $stmt = $conn->query("SHOW TABLES");
    $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    echo "<p>📋 생성된 테이블: " . implode(', ', $tables) . "</p>";
    
    // 각 테이블 레코드 수 확인
    foreach (['employees', 'attendance_records', 'school_location'] as $table) {
        if (in_array($table, $tables)) {
            $stmt = $conn->query("SELECT COUNT(*) FROM $table");
            $count = $stmt->fetchColumn();
            echo "<p>📊 {$table}: {$count}개 레코드</p>";
        }
    }
    
    echo "<div style='background: #d4edda; border: 1px solid #c3e6cb; color: #155724; padding: 15px; border-radius: 5px; margin: 20px 0;'>";
    echo "<h4>✅ 모든 작업 완료!</h4>";
    echo "<p>system2 데이터베이스에 모든 테이블이 성공적으로 생성되었습니다.</p>";
    echo "<p>이제 근태 관리 시스템을 정상적으로 사용할 수 있습니다.</p>";
    echo "</div>";
    
} catch (Exception $e) {
    echo "<div style='background: #f8d7da; border: 1px solid #f5c6cb; color: #721c24; padding: 15px; border-radius: 5px; margin: 20px 0;'>";
    echo "<h4>❌ 오류 발생</h4>";
    echo "<p>오류: " . $e->getMessage() . "</p>";
    echo "</div>";
    
    // 상세 디버깅 정보
    echo "<h4>🔧 디버깅 정보</h4>";
    echo "<ul>";
    echo "<li>PHP 버전: " . phpversion() . "</li>";
    echo "<li>PDO MySQL 확장: " . (extension_loaded('pdo_mysql') ? '✅ 설치됨' : '❌ 없음') . "</li>";
    echo "<li>현재 시간: " . date('Y-m-d H:i:s') . "</li>";
    echo "</ul>";
}
?>

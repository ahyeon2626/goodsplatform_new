<?php
// 데이터베이스 완전 재생성 (권한 문제 해결)

error_reporting(E_ALL);
ini_set('display_errors', 1);

echo "<h2>🔧 데이터베이스 완전 재생성</h2>";

$db_path = __DIR__ . '/attendance_system.db';

try {
    // 기존 파일 삭제
    if (file_exists($db_path)) {
        unlink($db_path);
        echo "<p>✅ 기존 데이터베이스 파일 삭제됨</p>";
    }
    
    // PDO로 새 데이터베이스 생성
    $pdo = new PDO("sqlite:$db_path");
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    echo "<p>✅ 새 데이터베이스 파일 생성됨</p>";
    
    // 파일 권한 설정 (생성 직후)
    chmod($db_path, 0666);
    echo "<p>✅ 파일 권한 설정됨 (666)</p>";
    
    // 테이블 생성
    $tables = [
        'employees' => "CREATE TABLE IF NOT EXISTS employees (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            department TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )",
        
        'attendance_records' => "CREATE TABLE IF NOT EXISTS attendance_records (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            employee_id TEXT NOT NULL,
            employee_name TEXT NOT NULL,
            record_date DATE NOT NULL,
            record_time TIME NOT NULL,
            status TEXT NOT NULL,
            location_type TEXT NOT NULL,
            gps_coordinates TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )",
        
        'school_location' => "CREATE TABLE IF NOT EXISTS school_location (
            id INTEGER PRIMARY KEY,
            latitude REAL NOT NULL,
            longitude REAL NOT NULL,
            allowed_radius INTEGER NOT NULL DEFAULT 500,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )"
    ];
    
    foreach ($tables as $name => $sql) {
        $pdo->exec($sql);
        echo "<p>✅ {$name} 테이블 생성됨</p>";
    }
    
    // 인덱스 생성
    $indexes = [
        "CREATE INDEX IF NOT EXISTS idx_attendance_employee ON attendance_records(employee_id)",
        "CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance_records(record_date)",
        "CREATE INDEX IF NOT EXISTS idx_attendance_status ON attendance_records(status)"
    ];
    
    foreach ($indexes as $index_sql) {
        $pdo->exec($index_sql);
    }
    echo "<p>✅ 인덱스 생성됨</p>";
    
    // 기본 데이터 삽입
    $pdo->exec("INSERT OR REPLACE INTO school_location (id, latitude, longitude, allowed_radius) 
                VALUES (1, 36.35466966999793, 127.42084980011032, 500)");
    echo "<p>✅ 기본 학교 위치 데이터 삽입됨</p>";
    
    // 테스트 직원 데이터 삽입
    $stmt = $pdo->prepare("INSERT OR REPLACE INTO employees (id, name, department) VALUES (?, ?, ?)");
    $test_employees = [
        ['TEST001', '테스트직원1', 'IT팀'],
        ['TEST002', '테스트직원2', '인사팀']
    ];
    
    foreach ($test_employees as $emp) {
        $stmt->execute($emp);
    }
    echo "<p>✅ 테스트 직원 데이터 삽입됨</p>";
    
    // 최종 권한 확인
    $perms = substr(sprintf('%o', fileperms($db_path)), -4);
    echo "<p>📊 최종 파일 권한: {$perms}</p>";
    
    // 쓰기 테스트
    $pdo->exec("INSERT OR REPLACE INTO employees (id, name, department) VALUES ('WRITE_TEST', '쓰기테스트', '테스트부서')");
    echo "<p>✅ 쓰기 테스트 성공!</p>";
    
    // 테스트 데이터 삭제
    $pdo->exec("DELETE FROM employees WHERE id = 'WRITE_TEST'");
    echo "<p>✅ 테스트 데이터 정리 완료</p>";
    
    echo "<h3>🎉 데이터베이스 재생성 완료!</h3>";
    echo "<p>이제 sync API가 정상 작동할 것입니다.</p>";
    
} catch (Exception $e) {
    echo "<p style='color: red;'>❌ 오류 발생: " . $e->getMessage() . "</p>";
    echo "<p>파일: " . $e->getFile() . " 라인: " . $e->getLine() . "</p>";
}
?>

<style>
body { font-family: Arial, sans-serif; margin: 20px; }
h2, h3 { color: #333; }
p { margin: 5px 0; }
</style>

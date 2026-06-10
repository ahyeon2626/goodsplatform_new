<?php
// SQLite 데이터베이스 강제 생성 스크립트

echo "<h2>🔧 SQLite 데이터베이스 생성</h2>";

try {
    // 데이터베이스 파일 경로
    $db_file = __DIR__ . '/attendance_system.db';
    
    echo "<p><strong>데이터베이스 파일 경로:</strong> $db_file</p>";
    
    // 기존 파일이 있다면 삭제
    if (file_exists($db_file)) {
        unlink($db_file);
        echo "<p>✅ 기존 데이터베이스 파일 삭제됨</p>";
    }
    
    // SQLite 연결 (파일이 없으면 자동 생성됨)
    $pdo = new PDO("sqlite:$db_file");
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    echo "<p>✅ SQLite 데이터베이스 파일 생성됨</p>";
    
    // 외래 키 제약 조건 활성화
    $pdo->exec("PRAGMA foreign_keys = ON");
    
    // employees 테이블 생성
    $pdo->exec("
        CREATE TABLE employees (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            department TEXT DEFAULT '미지정',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ");
    echo "<p>✅ employees 테이블 생성됨</p>";
    
    // attendance_records 테이블 생성
    $pdo->exec("
        CREATE TABLE attendance_records (
            record_id INTEGER PRIMARY KEY AUTOINCREMENT,
            employee_id TEXT NOT NULL,
            employee_name TEXT NOT NULL,
            record_date DATE NOT NULL,
            record_time TIME NOT NULL,
            status TEXT NOT NULL CHECK (status IN ('출근', '퇴근', '결석')),
            location_type TEXT NOT NULL CHECK (location_type IN ('교내', '교외')),
            gps_coordinates TEXT,
            distance_from_school INTEGER,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
        )
    ");
    echo "<p>✅ attendance_records 테이블 생성됨</p>";
    
    // school_location 테이블 생성
    $pdo->exec("
        CREATE TABLE school_location (
            id INTEGER PRIMARY KEY DEFAULT 1,
            latitude REAL NOT NULL,
            longitude REAL NOT NULL,
            allowed_radius INTEGER NOT NULL DEFAULT 500,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            CHECK (allowed_radius BETWEEN 50 AND 2000)
        )
    ");
    echo "<p>✅ school_location 테이블 생성됨</p>";
    
    // 인덱스 생성
    $pdo->exec("CREATE INDEX idx_employee_date ON attendance_records(employee_id, record_date)");
    $pdo->exec("CREATE INDEX idx_date_status ON attendance_records(record_date, status)");
    $pdo->exec("CREATE INDEX idx_location_type ON attendance_records(location_type)");
    echo "<p>✅ 인덱스 생성됨</p>";
    
    // 기본 학교 위치 데이터 삽입
    $pdo->exec("
        INSERT INTO school_location (id, latitude, longitude, allowed_radius) 
        VALUES (1, 36.35466966999793, 127.42084980011032, 500)
    ");
    echo "<p>✅ 기본 학교 위치 데이터 삽입됨</p>";
    
    // updated_at 트리거 생성
    $pdo->exec("
        CREATE TRIGGER update_employees_timestamp 
        AFTER UPDATE ON employees
        BEGIN
            UPDATE employees SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
        END
    ");
    
    $pdo->exec("
        CREATE TRIGGER update_school_location_timestamp 
        AFTER UPDATE ON school_location
        BEGIN
            UPDATE school_location SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
        END
    ");
    echo "<p>✅ 트리거 생성됨</p>";
    
    // 테스트 데이터 삽입
    $pdo->exec("
        INSERT INTO employees (id, name, department) VALUES 
        ('TEST001', '테스트직원1', 'IT팀'),
        ('TEST002', '테스트직원2', '인사팀')
    ");
    echo "<p>✅ 테스트 직원 데이터 삽입됨</p>";
    
    // 파일 정보 확인
    if (file_exists($db_file)) {
        $file_size = filesize($db_file);
        $permissions = substr(sprintf('%o', fileperms($db_file)), -4);
        
        echo "<h3>📊 생성된 데이터베이스 정보</h3>";
        echo "<p><strong>파일 크기:</strong> " . round($file_size / 1024, 2) . " KB</p>";
        echo "<p><strong>파일 권한:</strong> $permissions</p>";
        echo "<p><strong>읽기 가능:</strong> " . (is_readable($db_file) ? '✅' : '❌') . "</p>";
        echo "<p><strong>쓰기 가능:</strong> " . (is_writable($db_file) ? '✅' : '❌') . "</p>";
        
        // 테이블 목록 확인
        $stmt = $pdo->query("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name");
        $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
        
        echo "<p><strong>생성된 테이블:</strong> " . implode(', ', $tables) . "</p>";
        
        // 데이터 확인
        $stmt = $pdo->query("SELECT COUNT(*) FROM employees");
        $emp_count = $stmt->fetchColumn();
        echo "<p><strong>직원 수:</strong> {$emp_count}명</p>";
        
        $stmt = $pdo->query("SELECT * FROM school_location WHERE id = 1");
        $location = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($location) {
            echo "<p><strong>학교 위치:</strong> 위도 {$location['latitude']}, 경도 {$location['longitude']}, 반경 {$location['allowed_radius']}m</p>";
        }
    }
    
    echo "<h3>🎉 데이터베이스 생성 완료!</h3>";
    echo "<p>이제 <a href='index.html'>메인 시스템</a>을 사용할 수 있습니다.</p>";
    echo "<p><a href='check-storage.php'>데이터베이스 상태 확인</a></p>";
    
} catch (Exception $e) {
    echo "<p style='color: red;'>❌ 오류 발생: " . $e->getMessage() . "</p>";
    echo "<p>오류 세부사항:</p>";
    echo "<pre>" . $e->getTraceAsString() . "</pre>";
}
?>

<style>
body { font-family: Arial, sans-serif; margin: 20px; }
h2, h3 { color: #333; }
p { margin: 8px 0; }
a { color: #007bff; text-decoration: none; }
a:hover { text-decoration: underline; }
pre { background: #f5f5f5; padding: 10px; border-radius: 5px; }
</style>

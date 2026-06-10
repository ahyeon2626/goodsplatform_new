<?php
// 일일 근무시간 달력 데이터 디버깅
require_once '../backend/config.php';

try {
    $database = new Database();
    $db = $database->getConnection();
    
    echo "<h2>📅 일일 근무시간 달력 데이터 분석</h2>";
    
    // 1. 전체 출퇴근 기록 수
    $stmt = $db->query("SELECT COUNT(*) as total FROM attendance_records");
    $total = $stmt->fetch()['total'];
    echo "<p><strong>전체 출퇴근 기록 수:</strong> {$total}건</p>";
    
    // 2. 날짜별 기록 수
    echo "<h3>📊 날짜별 기록 수</h3>";
    $stmt = $db->query("
        SELECT record_date, COUNT(*) as count 
        FROM attendance_records 
        GROUP BY record_date 
        ORDER BY record_date DESC 
        LIMIT 10
    ");
    $dateRecords = $stmt->fetchAll();
    
    echo "<table border='1' style='border-collapse: collapse; margin: 10px 0;'>";
    echo "<tr><th>날짜</th><th>기록 수</th></tr>";
    foreach ($dateRecords as $record) {
        echo "<tr><td>{$record['record_date']}</td><td>{$record['count']}건</td></tr>";
    }
    echo "</table>";
    
    // 3. 오늘 기록
    $today = date('Y-m-d');
    echo "<h3>📋 오늘 기록 ({$today})</h3>";
    $stmt = $db->prepare("
        SELECT employee_id, employee_name, record_time, status 
        FROM attendance_records 
        WHERE record_date = ? 
        ORDER BY record_time DESC
    ");
    $stmt->execute([$today]);
    $todayRecords = $stmt->fetchAll();
    
    if (empty($todayRecords)) {
        echo "<p style='color: orange;'>⚠️ 오늘 기록이 없습니다.</p>";
    } else {
        echo "<table border='1' style='border-collapse: collapse; margin: 10px 0;'>";
        echo "<tr><th>직원ID</th><th>이름</th><th>시간</th><th>상태</th></tr>";
        foreach ($todayRecords as $record) {
            echo "<tr><td>{$record['employee_id']}</td><td>{$record['employee_name']}</td><td>{$record['record_time']}</td><td>{$record['status']}</td></tr>";
        }
        echo "</table>";
    }
    
    // 4. 최근 7일간 기록
    echo "<h3>📈 최근 7일간 기록</h3>";
    $stmt = $db->query("
        SELECT record_date, COUNT(*) as count 
        FROM attendance_records 
        WHERE record_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
        GROUP BY record_date 
        ORDER BY record_date DESC
    ");
    $weekRecords = $stmt->fetchAll();
    
    echo "<table border='1' style='border-collapse: collapse; margin: 10px 0;'>";
    echo "<tr><th>날짜</th><th>기록 수</th><th>상태</th></tr>";
    for ($i = 0; $i < 7; $i++) {
        $checkDate = date('Y-m-d', strtotime("-{$i} days"));
        $found = false;
        foreach ($weekRecords as $record) {
            if ($record['record_date'] === $checkDate) {
                echo "<tr><td>{$checkDate}</td><td>{$record['count']}건</td><td style='color: green;'>✅ 데이터 있음</td></tr>";
                $found = true;
                break;
            }
        }
        if (!$found) {
            echo "<tr><td>{$checkDate}</td><td>0건</td><td style='color: red;'>❌ 데이터 없음</td></tr>";
        }
    }
    echo "</table>";
    
    // 5. 테이블 구조 확인
    echo "<h3>🔧 테이블 구조</h3>";
    $stmt = $db->query("DESCRIBE attendance_records");
    $columns = $stmt->fetchAll();
    
    echo "<table border='1' style='border-collapse: collapse; margin: 10px 0;'>";
    echo "<tr><th>컬럼명</th><th>타입</th><th>Null</th><th>Key</th><th>Default</th></tr>";
    foreach ($columns as $col) {
        echo "<tr><td>{$col['Field']}</td><td>{$col['Type']}</td><td>{$col['Null']}</td><td>{$col['Key']}</td><td>{$col['Default']}</td></tr>";
    }
    echo "</table>";
    
    // 6. 인덱스 확인
    echo "<h3>🔍 인덱스 정보</h3>";
    $stmt = $db->query("SHOW INDEX FROM attendance_records");
    $indexes = $stmt->fetchAll();
    
    echo "<table border='1' style='border-collapse: collapse; margin: 10px 0;'>";
    echo "<tr><th>Key_name</th><th>Column_name</th><th>Unique</th></tr>";
    foreach ($indexes as $idx) {
        $unique = $idx['Non_unique'] == 0 ? 'YES' : 'NO';
        echo "<tr><td>{$idx['Key_name']}</td><td>{$idx['Column_name']}</td><td>{$unique}</td></tr>";
    }
    echo "</table>";
    
    echo "<hr>";
    echo "<p><strong>🔍 분석 결과:</strong></p>";
    echo "<ul>";
    echo "<li>전체 기록 수가 적다면 → 데이터가 삭제되고 있음</li>";
    echo "<li>최근 7일 중 빈 날이 많다면 → 매일 데이터가 리셋되고 있음</li>";
    echo "<li>오늘 기록만 있다면 → 과거 데이터가 유실됨</li>";
    echo "</ul>";
    
} catch (Exception $e) {
    echo "<p style='color: red;'>❌ 오류: " . $e->getMessage() . "</p>";
}
?>

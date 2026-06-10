<?php
// 특정 사용자 확인 스크립트

echo "<h2>👥 데이터베이스 사용자 확인</h2>";

try {
    $db_file = __DIR__ . '/attendance_system.db';
    $pdo = new PDO("sqlite:$db_file");
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // 유연실, 박동균 검색
    $search_names = ['유연실', '박동균'];
    
    echo "<h3>🔍 검색 대상: " . implode(', ', $search_names) . "</h3>";
    
    foreach ($search_names as $name) {
        $stmt = $pdo->prepare("SELECT * FROM employees WHERE name = ?");
        $stmt->execute([$name]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($user) {
            echo "<div style='background: #d4edda; padding: 10px; margin: 10px 0; border-radius: 5px;'>";
            echo "<h4>✅ {$name} 발견!</h4>";
            echo "<p><strong>ID:</strong> {$user['id']}</p>";
            echo "<p><strong>이름:</strong> {$user['name']}</p>";
            echo "<p><strong>부서:</strong> {$user['department']}</p>";
            echo "<p><strong>생성일:</strong> {$user['created_at']}</p>";
            echo "</div>";
        } else {
            echo "<div style='background: #f8d7da; padding: 10px; margin: 10px 0; border-radius: 5px;'>";
            echo "<h4>❌ {$name} 없음</h4>";
            echo "</div>";
        }
    }
    
    // 전체 직원 목록 표시
    echo "<h3>📋 전체 직원 목록</h3>";
    $stmt = $pdo->query("SELECT * FROM employees ORDER BY created_at");
    $all_employees = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    if (count($all_employees) > 0) {
        echo "<table border='1' style='border-collapse: collapse; width: 100%; margin: 10px 0;'>";
        echo "<tr style='background: #f2f2f2;'>";
        echo "<th style='padding: 8px;'>ID</th>";
        echo "<th style='padding: 8px;'>이름</th>";
        echo "<th style='padding: 8px;'>부서</th>";
        echo "<th style='padding: 8px;'>생성일</th>";
        echo "</tr>";
        
        foreach ($all_employees as $emp) {
            $highlight = in_array($emp['name'], $search_names) ? "style='background: #fff3cd;'" : "";
            echo "<tr $highlight>";
            echo "<td style='padding: 8px;'>{$emp['id']}</td>";
            echo "<td style='padding: 8px;'><strong>{$emp['name']}</strong></td>";
            echo "<td style='padding: 8px;'>{$emp['department']}</td>";
            echo "<td style='padding: 8px;'>{$emp['created_at']}</td>";
            echo "</tr>";
        }
        echo "</table>";
        
        echo "<p><strong>총 직원 수:</strong> " . count($all_employees) . "명</p>";
    } else {
        echo "<p>등록된 직원이 없습니다.</p>";
    }
    
    // 출퇴근 기록도 확인
    echo "<h3>📊 출퇴근 기록 확인</h3>";
    foreach ($search_names as $name) {
        $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM attendance_records WHERE employee_name = ?");
        $stmt->execute([$name]);
        $record_count = $stmt->fetchColumn();
        
        if ($record_count > 0) {
            echo "<p>✅ <strong>{$name}</strong>의 출퇴근 기록: {$record_count}건</p>";
            
            // 최근 기록 3개 표시
            $stmt = $pdo->prepare("SELECT * FROM attendance_records WHERE employee_name = ? ORDER BY created_at DESC LIMIT 3");
            $stmt->execute([$name]);
            $recent_records = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            foreach ($recent_records as $record) {
                echo "<p style='margin-left: 20px; font-size: 14px;'>- {$record['record_date']} {$record['record_time']} ({$record['status']}) - {$record['location_type']}</p>";
            }
        } else {
            echo "<p>❌ <strong>{$name}</strong>의 출퇴근 기록: 없음</p>";
        }
    }
    
} catch (Exception $e) {
    echo "<p style='color: red;'>❌ 오류: " . $e->getMessage() . "</p>";
}
?>

<style>
body { font-family: Arial, sans-serif; margin: 20px; }
h2, h3, h4 { color: #333; }
table { border-collapse: collapse; }
th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
th { background-color: #f2f2f2; }
</style>

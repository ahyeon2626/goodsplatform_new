<?php
// 유연실, 박동균 직원 추가 스크립트

echo "<h2>➕ 직원 추가</h2>";

try {
    $db_file = __DIR__ . '/attendance_system.db';
    $pdo = new PDO("sqlite:$db_file");
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // 추가할 직원 정보
    $employees_to_add = [
        ['id' => 'YYS001', 'name' => '유연실', 'department' => '개발팀'],
        ['id' => 'PDG001', 'name' => '박동균', 'department' => '기획팀']
    ];
    
    echo "<h3>📝 추가할 직원 목록</h3>";
    
    foreach ($employees_to_add as $emp) {
        // 이미 존재하는지 확인
        $stmt = $pdo->prepare("SELECT COUNT(*) FROM employees WHERE id = ? OR name = ?");
        $stmt->execute([$emp['id'], $emp['name']]);
        $exists = $stmt->fetchColumn() > 0;
        
        if ($exists) {
            echo "<p style='color: orange;'>⚠️ {$emp['name']} (ID: {$emp['id']}) - 이미 존재함</p>";
        } else {
            // 직원 추가
            $stmt = $pdo->prepare("INSERT INTO employees (id, name, department) VALUES (?, ?, ?)");
            $stmt->execute([$emp['id'], $emp['name'], $emp['department']]);
            echo "<p style='color: green;'>✅ {$emp['name']} (ID: {$emp['id']}, 부서: {$emp['department']}) - 추가 완료</p>";
        }
    }
    
    // 추가 후 전체 목록 확인
    echo "<h3>📋 업데이트된 전체 직원 목록</h3>";
    $stmt = $pdo->query("SELECT * FROM employees ORDER BY created_at");
    $all_employees = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo "<table border='1' style='border-collapse: collapse; width: 100%; margin: 10px 0;'>";
    echo "<tr style='background: #f2f2f2;'>";
    echo "<th style='padding: 8px;'>ID</th>";
    echo "<th style='padding: 8px;'>이름</th>";
    echo "<th style='padding: 8px;'>부서</th>";
    echo "<th style='padding: 8px;'>생성일</th>";
    echo "</tr>";
    
    foreach ($all_employees as $emp) {
        $highlight = in_array($emp['name'], ['유연실', '박동균']) ? "style='background: #d4edda;'" : "";
        echo "<tr $highlight>";
        echo "<td style='padding: 8px;'>{$emp['id']}</td>";
        echo "<td style='padding: 8px;'><strong>{$emp['name']}</strong></td>";
        echo "<td style='padding: 8px;'>{$emp['department']}</td>";
        echo "<td style='padding: 8px;'>{$emp['created_at']}</td>";
        echo "</tr>";
    }
    echo "</table>";
    
    echo "<p><strong>총 직원 수:</strong> " . count($all_employees) . "명</p>";
    
    echo "<h3>🎉 완료!</h3>";
    echo "<p>이제 다음 정보로 로그인할 수 있습니다:</p>";
    echo "<ul>";
    echo "<li><strong>유연실</strong> - ID: YYS001</li>";
    echo "<li><strong>박동균</strong> - ID: PDG001</li>";
    echo "</ul>";
    
    echo "<p><a href='index.html'>메인 시스템으로 이동</a></p>";
    
} catch (Exception $e) {
    echo "<p style='color: red;'>❌ 오류: " . $e->getMessage() . "</p>";
}
?>

<style>
body { font-family: Arial, sans-serif; margin: 20px; }
h2, h3 { color: #333; }
table { border-collapse: collapse; }
th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
th { background-color: #f2f2f2; }
a { color: #007bff; text-decoration: none; }
a:hover { text-decoration: underline; }
</style>

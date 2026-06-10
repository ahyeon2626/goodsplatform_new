<?php
// 모바일 출퇴근 문제 디버깅
error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once 'backend/config.php';

echo "<h1>🔍 모바일 출퇴근 문제 디버깅</h1>";

try {
    $database = new Database();
    $db = $database->getConnection();
    
    echo "<h2>📊 데이터베이스 연결 상태</h2>";
    echo "✅ 데이터베이스 연결 성공<br>";
    
    // 최근 출퇴근 기록 확인
    echo "<h2>📝 최근 출퇴근 기록 (최근 10개)</h2>";
    $stmt = $db->prepare("SELECT * FROM attendance_records ORDER BY record_date DESC, record_time DESC LIMIT 10");
    $stmt->execute();
    $records = $stmt->fetchAll();
    
    if (empty($records)) {
        echo "❌ 출퇴근 기록이 없습니다.<br>";
    } else {
        echo "<table border='1' style='border-collapse: collapse; width: 100%;'>";
        echo "<tr><th>직원ID</th><th>이름</th><th>날짜</th><th>시간</th><th>상태</th><th>위치</th><th>좌표</th></tr>";
        foreach ($records as $record) {
            echo "<tr>";
            echo "<td>{$record['employee_id']}</td>";
            echo "<td>{$record['employee_name']}</td>";
            echo "<td>{$record['record_date']}</td>";
            echo "<td>{$record['record_time']}</td>";
            echo "<td>{$record['status']}</td>";
            echo "<td>{$record['location_type']}</td>";
            echo "<td>{$record['gps_coordinates']}</td>";
            echo "</tr>";
        }
        echo "</table>";
    }
    
    // 직원 목록 확인
    echo "<h2>👥 등록된 직원 목록</h2>";
    $stmt = $db->prepare("SELECT * FROM employees ORDER BY created_at DESC");
    $stmt->execute();
    $employees = $stmt->fetchAll();
    
    if (empty($employees)) {
        echo "❌ 등록된 직원이 없습니다.<br>";
    } else {
        echo "<table border='1' style='border-collapse: collapse; width: 100%;'>";
        echo "<tr><th>직원ID</th><th>이름</th><th>등록일</th></tr>";
        foreach ($employees as $employee) {
            echo "<tr>";
            echo "<td>{$employee['employee_id']}</td>";
            echo "<td>{$employee['employee_name']}</td>";
            echo "<td>{$employee['created_at']}</td>";
            echo "</tr>";
        }
        echo "</table>";
    }
    
    // 학교 위치 설정 확인
    echo "<h2>🏫 학교 위치 설정</h2>";
    $stmt = $db->prepare("SELECT * FROM school_location LIMIT 1");
    $stmt->execute();
    $location = $stmt->fetch();
    
    if ($location) {
        echo "✅ 학교 위치 설정됨<br>";
        echo "위도: {$location['latitude']}<br>";
        echo "경도: {$location['longitude']}<br>";
        echo "반경: {$location['radius']}m<br>";
    } else {
        echo "❌ 학교 위치가 설정되지 않았습니다.<br>";
    }
    
    // API 테스트
    echo "<h2>🌐 API 테스트</h2>";
    echo "<div style='background: #f0f0f0; padding: 10px; margin: 10px 0;'>";
    echo "<h3>테스트 출근 기록 시뮬레이션</h3>";
    echo "<button onclick='testMobileAttendance()'>📱 모바일 출근 테스트</button>";
    echo "<div id='testResult'></div>";
    echo "</div>";
    
} catch (Exception $e) {
    echo "❌ 오류 발생: " . $e->getMessage();
}
?>

<script>
async function testMobileAttendance() {
    const resultDiv = document.getElementById('testResult');
    resultDiv.innerHTML = '<p>🔄 테스트 진행 중...</p>';
    
    try {
        // 테스트 데이터
        const testData = {
            employee_id: 'MOBILE_TEST',
            employee_name: '모바일테스트',
            date: new Date().toISOString().split('T')[0],
            time: new Date().toTimeString().split(' ')[0],
            status: '출근',
            location_type: '교내',
            coordinates: {
                lat: 37.5665,
                lng: 126.9780
            },
            school_coordinates: {
                lat: 37.5665,
                lng: 126.9780
            },
            working_hours: '0시 0분'
        };
        
        console.log('📱 테스트 데이터:', testData);
        
        const response = await fetch('backend/api.php?path=attendance', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(testData)
        });
        
        console.log('📡 응답 상태:', response.status);
        
        const result = await response.json();
        console.log('📊 응답 데이터:', result);
        
        if (response.ok && result.success) {
            resultDiv.innerHTML = `
                <p style="color: green;">✅ API 테스트 성공!</p>
                <p>응답: ${result.message || '성공'}</p>
            `;
        } else {
            resultDiv.innerHTML = `
                <p style="color: red;">❌ API 테스트 실패</p>
                <p>상태: ${response.status}</p>
                <p>오류: ${result.error || '알 수 없는 오류'}</p>
            `;
        }
        
    } catch (error) {
        console.error('❌ 테스트 오류:', error);
        resultDiv.innerHTML = `
            <p style="color: red;">❌ 테스트 중 오류 발생</p>
            <p>${error.message}</p>
        `;
    }
}
</script>

<style>
    body { font-family: Arial, sans-serif; margin: 20px; }
    table { margin: 10px 0; }
    th, td { padding: 8px; text-align: left; }
    button { padding: 10px 20px; font-size: 16px; margin: 10px 0; }
</style>

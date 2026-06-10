<?php
require_once 'config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

try {
    $input = json_decode(file_get_contents('php://input'), true);
    $action = $input['action'] ?? '';
    
    switch ($action) {
        case 'create_today_data':
            $targetDate = $input['date'] ?? date('Y-m-d'); // 기본값: 오늘 (2025-10-02)
            
            // 테스트 직원 데이터 확인/생성
            $stmt = $pdo->query("SELECT * FROM employees LIMIT 3");
            $employees = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            if (empty($employees)) {
                // 테스트 직원 생성
                $testEmployees = [
                    ['TEST001', '김테스트', 'employee', '010-1234-5678'],
                    ['TEST002', '이직원', 'employee', '010-2345-6789'],
                    ['ADMIN01', '관리자', 'admin', '010-0000-0000']
                ];
                
                $stmt = $pdo->prepare("
                    INSERT INTO employees (employee_id, name, role, phone) 
                    VALUES (?, ?, ?, ?)
                    ON DUPLICATE KEY UPDATE name = VALUES(name)
                ");
                
                foreach ($testEmployees as $emp) {
                    $stmt->execute($emp);
                }
                
                // 다시 조회
                $stmt = $pdo->query("SELECT * FROM employees WHERE role = 'employee' LIMIT 3");
                $employees = $stmt->fetchAll(PDO::FETCH_ASSOC);
            }
            
            $createdCount = 0;
            
            // 각 직원에 대해 오늘 출퇴근 기록 생성
            foreach ($employees as $employee) {
                if ($employee['role'] !== 'employee') continue;
                
                // 기존 오늘 기록 삭제 (중복 방지)
                $stmt = $pdo->prepare("
                    DELETE FROM attendance_records 
                    WHERE employee_id = ? AND record_date = ?
                ");
                $stmt->execute([$employee['employee_id'], $targetDate]);
                
                // 출근 기록 생성 (오전 8-9시 사이)
                $checkInHour = rand(8, 9);
                $checkInMinute = rand(0, 59);
                $checkInSecond = rand(0, 59);
                $checkInTime = sprintf('%02d:%02d:%02d', $checkInHour, $checkInMinute, $checkInSecond);
                
                $stmt = $pdo->prepare("
                    INSERT INTO attendance_records 
                    (employee_id, record_date, record_time, status, location, coordinates) 
                    VALUES (?, ?, ?, '출근', '사무실', '37.5665,126.9780')
                ");
                $stmt->execute([$employee['employee_id'], $targetDate, $checkInTime]);
                $createdCount++;
                
                // 50% 확률로 퇴근 기록도 생성 (오후 6-8시 사이)
                if (rand(0, 1)) {
                    $checkOutHour = rand(18, 20);
                    $checkOutMinute = rand(0, 59);
                    $checkOutSecond = rand(0, 59);
                    $checkOutTime = sprintf('%02d:%02d:%02d', $checkOutHour, $checkOutMinute, $checkOutSecond);
                    
                    $stmt = $pdo->prepare("
                        INSERT INTO attendance_records 
                        (employee_id, record_date, record_time, status, location, coordinates) 
                        VALUES (?, ?, ?, '퇴근', '사무실', '37.5665,126.9780')
                    ");
                    $stmt->execute([$employee['employee_id'], $targetDate, $checkOutTime]);
                    $createdCount++;
                }
            }
            
            echo json_encode([
                'success' => true,
                'created_count' => $createdCount,
                'target_date' => $targetDate,
                'employees_count' => count($employees),
                'message' => "{$targetDate}에 {$createdCount}개의 테스트 기록을 생성했습니다."
            ]);
            break;
            
        case 'create_week_data':
            $targetDate = $input['date'] ?? date('Y-m-d');
            $createdCount = 0;
            
            // 이번 주 (월-금) 데이터 생성
            $startOfWeek = date('Y-m-d', strtotime('monday this week', strtotime($targetDate)));
            
            for ($i = 0; $i < 5; $i++) { // 월-금
                $currentDate = date('Y-m-d', strtotime($startOfWeek . " +{$i} days"));
                
                // 각 날짜별로 테스트 데이터 생성
                $dayInput = ['action' => 'create_today_data', 'date' => $currentDate];
                // 재귀 호출 대신 직접 로직 실행
                
                $stmt = $pdo->query("SELECT * FROM employees WHERE role = 'employee' LIMIT 3");
                $employees = $stmt->fetchAll(PDO::FETCH_ASSOC);
                
                foreach ($employees as $employee) {
                    // 기존 기록 삭제
                    $stmt = $pdo->prepare("
                        DELETE FROM attendance_records 
                        WHERE employee_id = ? AND record_date = ?
                    ");
                    $stmt->execute([$employee['employee_id'], $currentDate]);
                    
                    // 출근 기록
                    $checkInHour = rand(8, 9);
                    $checkInMinute = rand(0, 59);
                    $checkInTime = sprintf('%02d:%02d:%02d', $checkInHour, $checkInMinute, rand(0, 59));
                    
                    $stmt = $pdo->prepare("
                        INSERT INTO attendance_records 
                        (employee_id, record_date, record_time, status, location, coordinates) 
                        VALUES (?, ?, ?, '출근', '사무실', '37.5665,126.9780')
                    ");
                    $stmt->execute([$employee['employee_id'], $currentDate, $checkInTime]);
                    $createdCount++;
                    
                    // 퇴근 기록 (80% 확률)
                    if (rand(1, 10) <= 8) {
                        $checkOutHour = rand(17, 19);
                        $checkOutMinute = rand(0, 59);
                        $checkOutTime = sprintf('%02d:%02d:%02d', $checkOutHour, $checkOutMinute, rand(0, 59));
                        
                        $stmt = $pdo->prepare("
                            INSERT INTO attendance_records 
                            (employee_id, record_date, record_time, status, location, coordinates) 
                            VALUES (?, ?, ?, '퇴근', '사무실', '37.5665,126.9780')
                        ");
                        $stmt->execute([$employee['employee_id'], $currentDate, $checkOutTime]);
                        $createdCount++;
                    }
                }
            }
            
            echo json_encode([
                'success' => true,
                'created_count' => $createdCount,
                'week_start' => $startOfWeek,
                'message' => "이번 주({$startOfWeek}부터)에 {$createdCount}개의 테스트 기록을 생성했습니다."
            ]);
            break;
            
        case 'create_month_data':
            $targetDate = $input['date'] ?? date('Y-m-d');
            $year = date('Y', strtotime($targetDate));
            $month = date('m', strtotime($targetDate));
            $createdCount = 0;
            
            // 이번 달 평일 데이터 생성
            $daysInMonth = date('t', strtotime($targetDate));
            
            for ($day = 1; $day <= $daysInMonth; $day++) {
                $currentDate = sprintf('%s-%s-%02d', $year, $month, $day);
                $dayOfWeek = date('N', strtotime($currentDate)); // 1=월요일, 7=일요일
                
                // 평일만 (월-금)
                if ($dayOfWeek >= 1 && $dayOfWeek <= 5) {
                    $stmt = $pdo->query("SELECT * FROM employees WHERE role = 'employee' LIMIT 3");
                    $employees = $stmt->fetchAll(PDO::FETCH_ASSOC);
                    
                    foreach ($employees as $employee) {
                        // 기존 기록 삭제
                        $stmt = $pdo->prepare("
                            DELETE FROM attendance_records 
                            WHERE employee_id = ? AND record_date = ?
                        ");
                        $stmt->execute([$employee['employee_id'], $currentDate]);
                        
                        // 90% 확률로 출근
                        if (rand(1, 10) <= 9) {
                            $checkInHour = rand(8, 9);
                            $checkInMinute = rand(0, 59);
                            $checkInTime = sprintf('%02d:%02d:%02d', $checkInHour, $checkInMinute, rand(0, 59));
                            
                            $stmt = $pdo->prepare("
                                INSERT INTO attendance_records 
                                (employee_id, record_date, record_time, status, location, coordinates) 
                                VALUES (?, ?, ?, '출근', '사무실', '37.5665,126.9780')
                            ");
                            $stmt->execute([$employee['employee_id'], $currentDate, $checkInTime]);
                            $createdCount++;
                            
                            // 85% 확률로 퇴근
                            if (rand(1, 10) <= 8.5) {
                                $checkOutHour = rand(17, 20);
                                $checkOutMinute = rand(0, 59);
                                $checkOutTime = sprintf('%02d:%02d:%02d', $checkOutHour, $checkOutMinute, rand(0, 59));
                                
                                $stmt = $pdo->prepare("
                                    INSERT INTO attendance_records 
                                    (employee_id, record_date, record_time, status, location, coordinates) 
                                    VALUES (?, ?, ?, '퇴근', '사무실', '37.5665,126.9780')
                                ");
                                $stmt->execute([$employee['employee_id'], $currentDate, $checkOutTime]);
                                $createdCount++;
                            }
                        }
                    }
                }
            }
            
            echo json_encode([
                'success' => true,
                'created_count' => $createdCount,
                'month' => "{$year}년 {$month}월",
                'message' => "{$year}년 {$month}월에 {$createdCount}개의 테스트 기록을 생성했습니다."
            ]);
            break;
            
        default:
            throw new Exception("알 수 없는 액션: " . $action);
    }
    
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?>

<?php
// 오류 표시 및 로깅 활성화
error_reporting(E_ALL);
ini_set('display_errors', 1);
ini_set('log_errors', 1);

require_once 'config.php';

setCorsHeaders();

try {
    $database = new Database();
    $db = $database->getConnection();
    
    $method = $_SERVER['REQUEST_METHOD'];
    $path = $_GET['path'] ?? '';
    
    // API 라우팅
    switch ($path) {
        case 'employees':
            handleEmployees($db, $method);
            break;
            
        case 'attendance':
            handleAttendance($db, $method);
            break;
            
        case 'school-location':
            handleSchoolLocation($db, $method);
            break;
            
        case 'admin':
            handleAdmin($db, $method);
            break;
            
        case 'sync':
            handleDataSync($db, $method);
            break;
            
        default:
            sendErrorResponse('잘못된 API 경로입니다.', 404);
    }
    
} catch (Exception $e) {
    error_log("API Error: " . $e->getMessage());
    sendErrorResponse($e->getMessage(), 500);
}

// 직원 관리 API
function handleEmployees($db, $method) {
    switch ($method) {
        case 'GET':
            $stmt = $db->prepare("SELECT * FROM employees ORDER BY created_at DESC");
            $stmt->execute();
            $employees = $stmt->fetchAll();
            sendSuccessResponse($employees);
            break;
            
        case 'POST':
            $input = json_decode(file_get_contents('php://input'), true);
            
            // 삭제 요청인지 확인 (action 필드로 구분)
            if (isset($input['action']) && $input['action'] === 'delete') {
                // POST로 삭제 처리
                validateInput($input, ['id']);
                
                $employee_id = sanitizeInput($input['id']);
                
                // 트랜잭션 시작
                $db->beginTransaction();
                
                try {
                    // 1. 먼저 해당 직원이 존재하는지 확인
                    $stmt = $db->prepare("SELECT name FROM employees WHERE id = ?");
                    $stmt->execute([$employee_id]);
                    $employee = $stmt->fetch();
                    
                    if (!$employee) {
                        throw new Exception('존재하지 않는 직원입니다.');
                    }
                    
                    // 2. 해당 직원의 출퇴근 기록 삭제
                    $stmt = $db->prepare("DELETE FROM attendance_records WHERE employee_id = ?");
                    $stmt->execute([$employee_id]);
                    $deleted_records = $stmt->rowCount();
                    
                    // 3. 직원 정보 삭제
                    $stmt = $db->prepare("DELETE FROM employees WHERE id = ?");
                    $stmt->execute([$employee_id]);
                    $deleted_employee = $stmt->rowCount();
                    
                    // 트랜잭션 커밋
                    $db->commit();
                    
                    sendSuccessResponse([
                        'deleted_employee' => $deleted_employee,
                        'deleted_records' => $deleted_records,
                        'employee_name' => $employee['name']
                    ], "직원 '{$employee['name']}'과 관련된 모든 데이터가 삭제되었습니다. (출퇴근 기록 {$deleted_records}건 포함)");
                    
                } catch (Exception $e) {
                    // 트랜잭션 롤백
                    $db->rollback();
                    throw $e;
                }
            } else {
                // 일반 직원 추가 처리
                // dept 또는 department 필드 모두 허용
                $dept = $input['dept'] ?? $input['department'] ?? '';
                validateInput(['id' => $input['id'], 'name' => $input['name'], 'dept' => $dept], ['id', 'name', 'dept']);
                
                $stmt = $db->prepare("REPLACE INTO employees (id, name, department) VALUES (?, ?, ?)");
                $stmt->execute([
                    sanitizeInput($input['id']),
                    sanitizeInput($input['name']),
                    sanitizeInput($dept)
                ]);
                
                sendSuccessResponse(null, '직원이 추가되었습니다.');
            }
            break;
            
        case 'DELETE':
            $input = json_decode(file_get_contents('php://input'), true);
            validateInput($input, ['id']);
            
            $employee_id = sanitizeInput($input['id']);
            
            // 트랜잭션 시작
            $db->beginTransaction();
            
            try {
                // 1. 먼저 해당 직원이 존재하는지 확인
                $stmt = $db->prepare("SELECT name FROM employees WHERE id = ?");
                $stmt->execute([$employee_id]);
                $employee = $stmt->fetch();
                
                if (!$employee) {
                    throw new Exception('존재하지 않는 직원입니다.');
                }
                
                // 2. 해당 직원의 출퇴근 기록 삭제
                $stmt = $db->prepare("DELETE FROM attendance_records WHERE employee_id = ?");
                $stmt->execute([$employee_id]);
                $deleted_records = $stmt->rowCount();
                
                // 3. 직원 정보 삭제
                $stmt = $db->prepare("DELETE FROM employees WHERE id = ?");
                $stmt->execute([$employee_id]);
                $deleted_employee = $stmt->rowCount();
                
                // 트랜잭션 커밋
                $db->commit();
                
                sendSuccessResponse([
                    'deleted_employee' => $deleted_employee,
                    'deleted_records' => $deleted_records,
                    'employee_name' => $employee['name']
                ], "직원 '{$employee['name']}'과 관련된 모든 데이터가 삭제되었습니다. (출퇴근 기록 {$deleted_records}건 포함)");
                
            } catch (Exception $e) {
                // 트랜잭션 롤백
                $db->rollback();
                throw $e;
            }
            break;
    }
}

// 출퇴근 기록 API
function handleAttendance($db, $method) {
    switch ($method) {
        case 'GET':
            $date = $_GET['date'] ?? null;
            $employee_id = $_GET['employee_id'] ?? null;
            $status = $_GET['status'] ?? null;
            
            $sql = "SELECT * FROM attendance_records WHERE 1=1";
            $params = [];
            
            if ($date) {
                $sql .= " AND record_date = ?";
                $params[] = $date;
            }
            if ($employee_id) {
                $sql .= " AND employee_id = ?";
                $params[] = $employee_id;
            }
            if ($status) {
                $sql .= " AND status = ?";
                $params[] = $status;
            }
            
            $sql .= " ORDER BY record_date DESC, record_time DESC";
            
            $stmt = $db->prepare($sql);
            $stmt->execute($params);
            $records = $stmt->fetchAll();
            
            sendSuccessResponse($records);
            break;
            
        case 'POST':
            $input = json_decode(file_get_contents('php://input'), true);
            validateInput($input, ['employee_id', 'employee_name', 'date', 'time', 'status', 'location_type']);
            
            // 거리 계산 (옵션)
            $distance = null;
            if (isset($input['coordinates']) && isset($input['school_coordinates'])) {
                $distance = calculateDistance(
                    $input['coordinates']['lat'], 
                    $input['coordinates']['lng'],
                    $input['school_coordinates']['lat'], 
                    $input['school_coordinates']['lng']
                );
            }
            
            // working_hours 필드 추가 (클라이언트에서 계산된 값 사용)
            $working_hours = $input['working_hours'] ?? '0시 0분';
            
            $stmt = $db->prepare("INSERT INTO attendance_records 
                (employee_id, employee_name, record_date, record_time, status, location_type, gps_coordinates, distance_from_school, working_hours) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                    employee_name = VALUES(employee_name),
                    location_type = VALUES(location_type),
                    gps_coordinates = VALUES(gps_coordinates),
                    distance_from_school = VALUES(distance_from_school),
                    working_hours = VALUES(working_hours)");
            
            $coordinates_str = isset($input['coordinates']) ? 
                $input['coordinates']['lat'] . ',' . $input['coordinates']['lng'] : null;
                
            $stmt->execute([
                sanitizeInput($input['employee_id']),
                sanitizeInput($input['employee_name']),
                $input['date'],
                $input['time'],
                sanitizeInput($input['status']),
                sanitizeInput($input['location_type']),
                $coordinates_str,
                $distance,
                sanitizeInput($working_hours)
            ]);
            
            sendSuccessResponse(null, '출퇴근 기록이 저장되었습니다.');
            break;
    }
}

// 학교 위치 설정 API
function handleSchoolLocation($db, $method) {
    switch ($method) {
        case 'GET':
            $stmt = $db->prepare("SELECT * FROM school_location WHERE id = 1");
            $stmt->execute();
            $location = $stmt->fetch();
            sendSuccessResponse($location);
            break;
            
        case 'POST':
            $input = json_decode(file_get_contents('php://input'), true);
            validateInput($input, ['latitude', 'longitude', 'allowed_radius']);
            
            $stmt = $db->prepare("REPLACE INTO school_location (id, latitude, longitude, allowed_radius) 
                                 VALUES (1, ?, ?, ?)");
            
            $stmt->execute([
                floatval($input['latitude']),
                floatval($input['longitude']),
                intval($input['allowed_radius'])
            ]);
            
            sendSuccessResponse(null, '학교 위치가 저장되었습니다.');
            break;
    }
}

// 관리자 인증 API
function handleAdmin($db, $method) {
    switch ($method) {
        case 'POST':
            $input = json_decode(file_get_contents('php://input'), true);
            $action = $input['action'] ?? '';
            
            if ($action === 'setup') {
                validateInput($input, ['admin_id', 'password']);
                
                // 간단한 해시 (실제 환경에서는 password_hash 사용 권장)
                $hashed_password = hash('sha256', $input['password']);
                
                // 파일 기반 관리자 정보 저장 (간단한 구현)
                $admin_data = [
                    'id' => sanitizeInput($input['admin_id']),
                    'password' => $hashed_password,
                    'created_at' => date('Y-m-d H:i:s')
                ];
                
                file_put_contents('admin_data.json', json_encode($admin_data));
                sendSuccessResponse(null, '관리자 계정이 생성되었습니다.');
                
            } elseif ($action === 'login') {
                validateInput($input, ['admin_id', 'password']);
                
                if (!file_exists('admin_data.json')) {
                    sendErrorResponse('관리자 계정이 설정되지 않았습니다.');
                }
                
                $admin_data = json_decode(file_get_contents('admin_data.json'), true);
                $hashed_password = hash('sha256', $input['password']);
                
                if ($admin_data['id'] === $input['admin_id'] && $admin_data['password'] === $hashed_password) {
                    sendSuccessResponse(['authenticated' => true], '로그인 성공');
                } else {
                    sendErrorResponse('ID 또는 비밀번호가 올바르지 않습니다.');
                }
            }
            break;
            
        case 'GET':
            $exists = file_exists('admin_data.json');
            sendSuccessResponse(['admin_exists' => $exists]);
            break;
    }
}

// 데이터 동기화 API (localStorage에서 DB로 마이그레이션)
function handleDataSync($db, $method) {
    if ($method === 'GET') {
        // GET 요청 시 동기화 상태 정보 반환
        sendSuccessResponse([
            'status' => 'ready',
            'message' => '데이터 동기화 준비 완료',
            'timestamp' => date('Y-m-d H:i:s')
        ]);

    } elseif ($method === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);

        $db->beginTransaction();

        try {
            // 직원 데이터 동기화
            if (isset($input['employees']) && is_array($input['employees'])) {
                $stmt = $db->prepare("REPLACE INTO employees (id, name, department) VALUES (?, ?, ?)");

                foreach ($input['employees'] as $employee) {
                    $stmt->execute([
                        sanitizeInput($employee['id']),
                        sanitizeInput($employee['name']),
                        sanitizeInput($employee['dept'] ?? $employee['department'] ?? '미지정')
                    ]);
                }
            }

            // 출퇴근 기록 동기화
            if (isset($input['attendanceRecords']) && is_array($input['attendanceRecords'])) {
                $stmt = $db->prepare("INSERT INTO attendance_records
                    (employee_id, employee_name, record_date, record_time, status, location_type, gps_coordinates, working_hours)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    ON DUPLICATE KEY UPDATE
                        employee_name = VALUES(employee_name),
                        location_type = VALUES(location_type),
                        gps_coordinates = VALUES(gps_coordinates),
                        working_hours = VALUES(working_hours)");

                foreach ($input['attendanceRecords'] as $record) {
                    $stmt->execute([
                        sanitizeInput($record['employeeId']),
                        sanitizeInput($record['employeeName']),
                        $record['date'],
                        $record['time'],
                        sanitizeInput($record['status']),
                        sanitizeInput($record['location']),
                        $record['coordinates'] ?? null,
                        sanitizeInput($record['workingHours'] ?? '0시 0분')
                    ]);
                }
            }

            // 학교 위치 동기화
            if (isset($input['schoolLocation'])) {
                $location = $input['schoolLocation'];
                $stmt = $db->prepare("REPLACE INTO school_location (id, latitude, longitude, allowed_radius)
                                     VALUES (1, ?, ?, ?)");

                $stmt->execute([
                    floatval($location['lat']),
                    floatval($location['lng']),
                    intval($location['radius'])
                ]);
            }

            $db->commit();
            sendSuccessResponse(null, '데이터 동기화가 완료되었습니다.');

        } catch (Exception $e) {
            $db->rollBack();
            throw $e;
        }

    } else {
        sendErrorResponse('지원하지 않는 HTTP 메서드입니다.', 405);
    }
}

// 거리 계산 함수 (Haversine formula)
function calculateDistance($lat1, $lng1, $lat2, $lng2) {
    $R = 6371000; // 지구 반지름 (미터)
    $dLat = deg2rad($lat2 - $lat1);
    $dLng = deg2rad($lng2 - $lng1);
    
    $a = sin($dLat/2) * sin($dLat/2) +
         cos(deg2rad($lat1)) * cos(deg2rad($lat2)) *
         sin($dLng/2) * sin($dLng/2);
    
    $c = 2 * atan2(sqrt($a), sqrt(1-$a));
    
    return round($R * $c);
}
?>

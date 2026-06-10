<?php
// MySQL 데이터베이스 연결 설정 (로컬호스트)
class Database {
    private $host = 'localhost';
    private $port = '3306';
    private $db_name = 'system2';
    private $username = 'ahyeon2626';
    private $password = '20232626';
    private $conn;

    public function __construct() {
        // MySQL 연결 설정
    }

    public function getConnection() {
        $this->conn = null;
        
        try {
            // MySQL 연결
            $dsn = "mysql:host={$this->host};port={$this->port};charset=utf8mb4";
            $this->conn = new PDO(
                $dsn,
                $this->username,
                $this->password,
                array(
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4"
                )
            );
            
            // system2 데이터베이스 사용 (이미 존재함)
            $this->conn->exec("USE `{$this->db_name}`");
            
            // 테이블 존재 확인 및 생성
            $this->createTablesIfNotExists();
            
        } catch(PDOException $exception) {
            error_log("MySQL Connection error: " . $exception->getMessage());
            throw new Exception("MySQL 데이터베이스 연결에 실패했습니다: " . $exception->getMessage());
        }
        
        return $this->conn;
    }
    
    private function createTablesIfNotExists() {
        // employees 테이블 생성 (MySQL 버전)
        $this->conn->exec("
            CREATE TABLE IF NOT EXISTS employees (
                id VARCHAR(50) PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                department VARCHAR(100) DEFAULT '미지정',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        ");
        
        // attendance_records 테이블 생성 (MySQL 버전)
        $this->conn->exec("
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
        ");
        
        // school_location 테이블 생성 (MySQL 버전)
        $this->conn->exec("
            CREATE TABLE IF NOT EXISTS school_location (
                id INT PRIMARY KEY DEFAULT 1,
                latitude DECIMAL(10, 8) NOT NULL,
                longitude DECIMAL(11, 8) NOT NULL,
                allowed_radius INT NOT NULL DEFAULT 500,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                CHECK (allowed_radius BETWEEN 50 AND 2000)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        ");
        
        // working_hours 컬럼 추가 (마이그레이션)
        $this->addWorkingHoursColumn();
        
        // 기본 학교 위치 데이터 삽입
        $stmt = $this->conn->prepare("SELECT COUNT(*) FROM school_location WHERE id = 1");
        $stmt->execute();
        if ($stmt->fetchColumn() == 0) {
            $this->conn->exec("
                INSERT INTO school_location (id, latitude, longitude, allowed_radius) 
                VALUES (1, 36.35466966999793, 127.42084980011032, 500)
            ");
        }
    }
    
    private function addWorkingHoursColumn() {
        try {
            // working_hours 컬럼이 존재하는지 확인
            $stmt = $this->conn->prepare("
                SELECT COUNT(*) 
                FROM INFORMATION_SCHEMA.COLUMNS 
                WHERE TABLE_SCHEMA = ? 
                AND TABLE_NAME = 'attendance_records' 
                AND COLUMN_NAME = 'working_hours'
            ");
            $stmt->execute([$this->db_name]);
            
            if ($stmt->fetchColumn() == 0) {
                // working_hours 컬럼이 없으면 추가
                $this->conn->exec("
                    ALTER TABLE attendance_records 
                    ADD COLUMN working_hours VARCHAR(20) DEFAULT '0시 0분' 
                    AFTER distance_from_school
                ");
                error_log("working_hours 컬럼이 attendance_records 테이블에 추가되었습니다.");
            }
        } catch (PDOException $e) {
            error_log("working_hours 컬럼 추가 실패: " . $e->getMessage());
        }
    }
}

// CORS 헤더 설정
function setCorsHeaders() {
    header("Access-Control-Allow-Origin: *");
    header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
    header("Content-Type: application/json; charset=UTF-8");
    
    // OPTIONS 요청 처리
    if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
        http_response_code(200);
        exit();
    }
}

// JSON 응답 함수
function sendJsonResponse($data, $status_code = 200) {
    http_response_code($status_code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit();
}

// 에러 응답 함수
function sendErrorResponse($message, $status_code = 400) {
    sendJsonResponse([
        'success' => false,
        'error' => $message
    ], $status_code);
}

// 성공 응답 함수
function sendSuccessResponse($data = null, $message = null) {
    $response = ['success' => true];
    if ($message) $response['message'] = $message;
    if ($data !== null) $response['data'] = $data;
    sendJsonResponse($response);
}

// 입력 데이터 검증 함수
function validateInput($data, $required_fields) {
    foreach ($required_fields as $field) {
        if (!isset($data[$field]) || empty(trim($data[$field]))) {
            throw new Exception("필수 필드가 누락되었습니다: " . $field);
        }
    }
}

// SQL 인젝션 방지를 위한 입력 정리
function sanitizeInput($input) {
    return htmlspecialchars(strip_tags(trim($input)));
}
?>

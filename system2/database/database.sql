-- 위치 기반 근태 관리 시스템 데이터베이스 스키마

-- 직원 테이블
CREATE TABLE employees (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    department VARCHAR(100) DEFAULT '미지정',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 출퇴근 기록 테이블
CREATE TABLE attendance_records (
    record_id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id VARCHAR(50) NOT NULL,
    employee_name VARCHAR(100) NOT NULL,
    record_date DATE NOT NULL,
    record_time TIME NOT NULL,
    status ENUM('출근', '퇴근', '결석') NOT NULL,
    location_type ENUM('교내', '교외') NOT NULL,
    gps_coordinates VARCHAR(100),
    distance_from_school INT COMMENT '학교로부터의 거리(미터)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    INDEX idx_employee_date (employee_id, record_date),
    INDEX idx_date_status (record_date, status),
    INDEX idx_location_type (location_type)
);

-- 학교 위치 설정 테이블
CREATE TABLE school_location (
    id INT PRIMARY KEY DEFAULT 1,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    allowed_radius INT NOT NULL DEFAULT 500 COMMENT '허용 반경(미터)',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT chk_radius CHECK (allowed_radius BETWEEN 50 AND 2000)
);

-- 기본 학교 위치 데이터 삽입 (서울 시청 좌표)
INSERT INTO school_location (latitude, longitude, allowed_radius) 
VALUES (37.5665, 126.9780, 500)
ON DUPLICATE KEY UPDATE 
    latitude = VALUES(latitude),
    longitude = VALUES(longitude),
    allowed_radius = VALUES(allowed_radius);

-- 샘플 직원 데이터
INSERT INTO employees (id, name, department) VALUES
('EMP001', '김철수', 'IT팀'),
('EMP002', '이영희', '인사팀'),
('EMP003', '박민수', '마케팅팀')
ON DUPLICATE KEY UPDATE 
    name = VALUES(name),
    department = VALUES(department);

-- 유용한 쿼리들

-- 1. 오늘 출근 현황 조회
SELECT 
    e.name,
    e.id,
    e.department,
    ar.record_time,
    ar.status,
    ar.location_type,
    ar.distance_from_school
FROM employees e
LEFT JOIN attendance_records ar ON e.id = ar.employee_id 
    AND ar.record_date = CURDATE()
ORDER BY ar.record_time DESC;

-- 2. 특정 직원의 월별 출근 통계
SELECT 
    employee_name,
    DATE_FORMAT(record_date, '%Y-%m') as month,
    COUNT(CASE WHEN status = '출근' THEN 1 END) as attendance_days,
    COUNT(CASE WHEN status = '결석' THEN 1 END) as absent_days,
    COUNT(CASE WHEN location_type = '교외' THEN 1 END) as outside_attempts
FROM attendance_records 
WHERE employee_id = 'EMP001'
GROUP BY employee_name, DATE_FORMAT(record_date, '%Y-%m')
ORDER BY month DESC;

-- 3. 학교 범위 외 출근 시도 기록
SELECT 
    employee_name,
    record_date,
    record_time,
    distance_from_school,
    gps_coordinates
FROM attendance_records 
WHERE location_type = '교외'
ORDER BY record_date DESC, record_time DESC;

-- 4. 일별 출근율 통계
SELECT 
    record_date,
    COUNT(DISTINCT employee_id) as total_employees,
    COUNT(CASE WHEN status = '출근' AND location_type = '교내' THEN 1 END) as present_count,
    COUNT(CASE WHEN status = '결석' OR location_type = '교외' THEN 1 END) as absent_count,
    ROUND(
        COUNT(CASE WHEN status = '출근' AND location_type = '교내' THEN 1 END) * 100.0 / 
        COUNT(DISTINCT employee_id), 2
    ) as attendance_rate
FROM attendance_records 
WHERE record_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
GROUP BY record_date
ORDER BY record_date DESC;

-- 5. 현재 재실 중인 직원 (출근했지만 아직 퇴근하지 않은 직원)
SELECT DISTINCT
    e.name,
    e.id,
    e.department,
    ar1.record_time as checkin_time
FROM employees e
JOIN attendance_records ar1 ON e.id = ar1.employee_id
WHERE ar1.record_date = CURDATE()
    AND ar1.status = '출근'
    AND ar1.location_type = '교내'
    AND NOT EXISTS (
        SELECT 1 FROM attendance_records ar2 
        WHERE ar2.employee_id = e.id 
            AND ar2.record_date = CURDATE()
            AND ar2.status = '퇴근'
            AND ar2.record_time > ar1.record_time
    )
ORDER BY ar1.record_time;

-- 인덱스 최적화를 위한 추가 인덱스
CREATE INDEX idx_employee_status_date ON attendance_records(employee_id, status, record_date);
CREATE INDEX idx_location_date ON attendance_records(location_type, record_date);

-- 뷰 생성: 일일 출근 현황
CREATE VIEW daily_attendance_summary AS
SELECT 
    record_date,
    COUNT(DISTINCT CASE WHEN status = '출근' AND location_type = '교내' THEN employee_id END) as present_count,
    COUNT(DISTINCT CASE WHEN status = '결석' OR location_type = '교외' THEN employee_id END) as absent_count,
    COUNT(DISTINCT employee_id) as total_records,
    ROUND(
        COUNT(DISTINCT CASE WHEN status = '출근' AND location_type = '교내' THEN employee_id END) * 100.0 / 
        (SELECT COUNT(*) FROM employees), 2
    ) as attendance_percentage
FROM attendance_records
GROUP BY record_date
ORDER BY record_date DESC;

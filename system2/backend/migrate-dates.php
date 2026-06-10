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
        case 'migrate_attendance':
            $fromYear = $input['from_year'] ?? 2024;
            $toYear = $input['to_year'] ?? 2025;
            
            // 출퇴근 기록 날짜 마이그레이션
            $stmt = $pdo->prepare("
                UPDATE attendance_records 
                SET record_date = REPLACE(record_date, ?, ?)
                WHERE record_date LIKE ?
            ");
            
            $fromYearStr = (string)$fromYear;
            $toYearStr = (string)$toYear;
            $likePattern = $fromYearStr . '-%';
            
            $stmt->execute([$fromYearStr, $toYearStr, $likePattern]);
            $updatedCount = $stmt->rowCount();
            
            echo json_encode([
                'success' => true,
                'updated_count' => $updatedCount,
                'message' => "{$fromYear}년 데이터 {$updatedCount}개를 {$toYear}년으로 마이그레이션했습니다."
            ]);
            break;
            
        case 'migrate_employees':
            $fromYear = $input['from_year'] ?? 2024;
            $toYear = $input['to_year'] ?? 2025;
            
            // 직원 데이터의 날짜 관련 필드 마이그레이션 (있다면)
            // 현재는 직원 테이블에 날짜 필드가 없으므로 스킵
            
            echo json_encode([
                'success' => true,
                'updated_count' => 0,
                'message' => "직원 데이터는 날짜 필드가 없어 마이그레이션이 필요하지 않습니다."
            ]);
            break;
            
        case 'backup_data':
            // 현재 데이터 백업
            $backupFile = '../backups/backup_' . date('Y-m-d_H-i-s') . '.sql';
            
            // 백업 디렉토리 생성
            $backupDir = dirname($backupFile);
            if (!is_dir($backupDir)) {
                mkdir($backupDir, 0755, true);
            }
            
            // mysqldump 실행 (실제 환경에서는 적절한 경로와 권한 필요)
            $command = "mysqldump -h " . DB_HOST . " -u " . DB_USER . " -p" . DB_PASS . " " . DB_NAME . " > " . $backupFile;
            exec($command, $output, $returnCode);
            
            if ($returnCode === 0) {
                echo json_encode([
                    'success' => true,
                    'backup_file' => $backupFile,
                    'message' => "백업이 생성되었습니다: " . basename($backupFile)
                ]);
            } else {
                throw new Exception("백업 생성 실패");
            }
            break;
            
        case 'validate_migration':
            // 마이그레이션 검증
            $stmt = $pdo->query("
                SELECT 
                    SUBSTRING(record_date, 1, 4) as year,
                    COUNT(*) as count
                FROM attendance_records 
                GROUP BY SUBSTRING(record_date, 1, 4)
                ORDER BY year
            ");
            
            $yearStats = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            // 오늘 날짜 기록 확인
            $today = date('Y-m-d');
            $stmt = $pdo->prepare("
                SELECT COUNT(*) as today_count 
                FROM attendance_records 
                WHERE record_date = ?
            ");
            $stmt->execute([$today]);
            $todayCount = $stmt->fetchColumn();
            
            echo json_encode([
                'success' => true,
                'year_stats' => $yearStats,
                'today_count' => $todayCount,
                'today_date' => $today,
                'message' => "검증 완료"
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

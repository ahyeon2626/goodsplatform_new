<?php
// 시스템 상태 체크
header('Content-Type: application/json; charset=utf-8');

$status = [
    'web_server' => 'OK',
    'php_version' => phpversion(),
    'timestamp' => date('Y-m-d H:i:s'),
    'features' => []
];

// 데이터베이스 연결 체크
try {
    require_once __DIR__ . '/config/config.php';
    $pdo = getDBConnection();
    if ($pdo) {
        $status['database'] = 'Connected';
        $stmt = $pdo->query('SHOW TABLES');
        $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
        $status['tables_count'] = count($tables);
        $status['features'][] = 'Database';
    } else {
        $status['database'] = 'Not configured';
        $status['message'] = 'Database not set up. UI works, but features require DB.';
    }
} catch (Exception $e) {
    $status['database'] = 'Error: ' . $e->getMessage();
}

// Python 체크
$pythonPath = '/usr/bin/python3';
if (file_exists($pythonPath)) {
    exec("$pythonPath --version 2>&1", $output, $returnCode);
    if ($returnCode === 0) {
        $status['python'] = implode(' ', $output);
        $status['features'][] = 'Python Engine';
    } else {
        $status['python'] = 'Not available';
    }
} else {
    $status['python'] = 'Not installed';
}

// Python 모듈 체크
exec("$pythonPath -c 'import numpy, pandas, sklearn, requests' 2>&1", $output, $returnCode);
if ($returnCode === 0) {
    $status['python_modules'] = 'Installed';
    $status['features'][] = 'ML Libraries';
} else {
    $status['python_modules'] = 'Not installed - Run: pip install -r python/requirements.txt';
}

echo json_encode($status, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
?>

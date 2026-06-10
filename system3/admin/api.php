<?php
require_once __DIR__ . '/../lib/db.php';
require_admin();
header('Content-Type: application/json; charset=utf-8');
$pdo = db();
$action = $_GET['action'] ?? $_POST['action'] ?? '';

function json_ok($data){ echo json_encode(['ok'=>true,'data'=>$data], JSON_UNESCAPED_UNICODE); exit; }
function json_err($msg){ http_response_code(400); echo json_encode(['ok'=>false,'error'=>$msg], JSON_UNESCAPED_UNICODE); exit; }

try {
  if ($action === 'employees_list') {
    $stmt = $pdo->query('SELECT id, emp_id, name, department, created_at FROM employees ORDER BY id DESC');
    json_ok($stmt->fetchAll(PDO::FETCH_ASSOC));
  }
  if ($action === 'employee_add') {
    $emp_id = trim($_POST['emp_id'] ?? '');
    $name = trim($_POST['name'] ?? '');
    $department = trim($_POST['department'] ?? '');
    if(!$emp_id || !$name) json_err('필수 항목 누락');
    $stmt = $pdo->prepare('INSERT INTO employees(emp_id, name, department) VALUES(?,?,?)');
    $stmt->execute([$emp_id, $name, $department]);
    json_ok(['id'=>$pdo->lastInsertId()]);
  }
  if ($action === 'employee_delete') {
    $id = (int)($_POST['id'] ?? 0);
    if(!$id) json_err('잘못된 ID');
    $stmt = $pdo->prepare('DELETE FROM employees WHERE id=?');
    $stmt->execute([$id]);
    json_ok(true);
  }
  if ($action === 'attendance_list') {
    $limit = max(1, (int)($_GET['limit'] ?? 5));
    $offset = max(0, (int)($_GET['offset'] ?? 0));
    $stmt = $pdo->prepare('SELECT name, emp_id, date, time, status, location, duration_minutes, lat, lng FROM attendance ORDER BY id DESC LIMIT ? OFFSET ?');
    $stmt->bindValue(1, $limit, PDO::PARAM_INT);
    $stmt->bindValue(2, $offset, PDO::PARAM_INT);
    $stmt->execute();
    json_ok($stmt->fetchAll(PDO::FETCH_ASSOC));
  }
  if ($action === 'dashboard_stats') {
    $today = today();
    $totalEmployees = (int)$pdo->query('SELECT COUNT(*) FROM employees')->fetchColumn();

    // 출근 인원: 오늘 check_in을 1회 이상 찍은 직원 수
    $stmtIn = $pdo->prepare("SELECT COUNT(DISTINCT emp_id) FROM attendance WHERE date = ? AND status = 'check_in'");
    $stmtIn->execute([$today]);
    $checkedIn = (int)$stmtIn->fetchColumn();

    // 현재 재실 인원: 오늘자 최신 상태가 check_in인 직원 수
    $st = $pdo->prepare('SELECT emp_id, MAX(id) AS max_id FROM attendance WHERE date = ? GROUP BY emp_id');
    $st->execute([$today]);
    $latestIds = $st->fetchAll(PDO::FETCH_ASSOC);
    $inOffice = 0;
    foreach ($latestIds as $row) {
      $r = $pdo->prepare('SELECT status FROM attendance WHERE id = ?');
      $r->execute([$row['max_id']]);
      $status = $r->fetchColumn();
      if ($status === 'check_in') { $inOffice++; }
    }

    // 결석 인원: 총 인원 - 출근 인원
    $absent = max(0, $totalEmployees - $checkedIn);
    json_ok(['checked_in'=>$checkedIn,'absent'=>$absent,'in_office'=>$inOffice,'total'=>$totalEmployees]);
  }
  if ($action === 'employee_timesheet') {
    $emp_id = $_GET['emp_id'] ?? '';
    $month = $_GET['month'] ?? date('Y-m');
    if(!$emp_id) json_err('직원 선택 필요');
    $start = $month . '-01';
    $end = date('Y-m-t', strtotime($start));
    $stmt = $pdo->prepare('SELECT date, time, status, duration_minutes FROM attendance WHERE emp_id = ? AND date BETWEEN ? AND ? ORDER BY date, time');
    $stmt->execute([$emp_id, $start, $end]);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $daily = [];
    foreach ($rows as $r) {
      $d = $r['date'];
      if(!isset($daily[$d])) $daily[$d] = 0;
      $daily[$d] += (int)$r['duration_minutes'];
    }
    json_ok(['events'=>$rows,'daily_totals'=>$daily]);
  }
  json_err('알 수 없는 action');
} catch (Exception $e) { json_err($e->getMessage()); }

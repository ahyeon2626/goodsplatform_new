<?php
// SQLite 연결 및 스키마 초기화
// 지오펜스 상수: 위도/경도/반경(m)
const SCHOOL_LAT = 36.356468;
const SCHOOL_LNG = 127.420344;
const SCHOOL_RADIUS_M = 500; // 500m

function db(): PDO {
  $dir = __DIR__ . '/../data';
  if (!is_dir($dir)) { mkdir($dir, 0775, true); }
  $path = $dir . '/app.db';
  $pdo = new PDO('sqlite:' . $path);
  $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
  $pdo->exec('PRAGMA foreign_keys = ON');
  init_schema($pdo);
  return $pdo;
}

function init_schema(PDO $pdo): void {
  // admins: 최초 1명 회원가입, 이후 로그인
  $pdo->exec('CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )');

  // employees: 직원 기본정보
  $pdo->exec('CREATE TABLE IF NOT EXISTS employees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    emp_id TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    department TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )');

  // attendance: 출퇴근 기록
  $pdo->exec('CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    emp_id TEXT NOT NULL,
    name TEXT,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    status TEXT NOT NULL, -- check_in, check_out, absent, break, in_office 등
    location TEXT,
    duration_minutes INTEGER DEFAULT 0,
    lat REAL,
    lng REAL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )');
}

function ensure_session(): void {
  if (session_status() !== PHP_SESSION_ACTIVE) { session_start(); }
}

function require_admin(): void {
  ensure_session();
  if (!isset($_SESSION['admin_id'])) {
    header('Location: /system3/admin/login.php');
    exit;
  }
}

function is_within_geofence(float $lat, float $lng): bool {
  return haversine_distance_m($lat, $lng, SCHOOL_LAT, SCHOOL_LNG) <= SCHOOL_RADIUS_M;
}

function haversine_distance_m($lat1,$lon1,$lat2,$lon2): float {
  $R = 6371000; // meters
  $phi1 = deg2rad($lat1); $phi2 = deg2rad($lat2);
  $dphi = deg2rad($lat2 - $lat1);
  $dl = deg2rad($lon2 - $lon1);
  $a = sin($dphi/2)**2 + cos($phi1)*cos($phi2)*sin($dl/2)**2;
  $c = 2 * atan2(sqrt($a), sqrt(1-$a));
  return $R * $c;
}

function today(): string { return (new DateTime('now', new DateTimeZone('Asia/Seoul')))->format('Y-m-d'); }
function now_time(): string { return (new DateTime('now', new DateTimeZone('Asia/Seoul')))->format('H:i:s'); }
?>

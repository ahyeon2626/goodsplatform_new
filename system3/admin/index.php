<?php
require_once __DIR__ . '/../lib/db.php';
ensure_session();
if (isset($_SESSION['admin_id'])) {
  header('Location: /system3/admin/dashboard.php');
  exit;
}
$pdo = db();
$hasAdmin = (int)$pdo->query('SELECT COUNT(*) FROM admins')->fetchColumn() > 0;
if ($hasAdmin) {
  header('Location: /system3/admin/login.php');
  exit;
} else {
  header('Location: /system3/admin/register.php');
  exit;
}

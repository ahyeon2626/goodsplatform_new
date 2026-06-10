<?php
require_once __DIR__ . '/../lib/db.php';
ensure_session();
$pdo = db();
$hasAdmin = (int)$pdo->query('SELECT COUNT(*) FROM admins')->fetchColumn() > 0;
if ($hasAdmin) { header('Location: /system3/admin/login.php'); exit; }

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $email = trim($_POST['email'] ?? '');
  $name = trim($_POST['name'] ?? '');
  $password = $_POST['password'] ?? '';
  if (!$email || !$name || !$password) {
    $error = '모든 필드를 입력하세요.';
  } else {
    $hash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare('INSERT INTO admins(email, password_hash, name) VALUES(?,?,?)');
    try {
      $stmt->execute([$email, $hash, $name]);
      $_SESSION['admin_id'] = (int)$pdo->lastInsertId();
      $_SESSION['admin_name'] = $name;
      header('Location: /system3/admin/dashboard.php');
      exit;
    } catch (Exception $e) { $error = '등록 실패: ' . htmlspecialchars($e->getMessage()); }
  }
}
?>
<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>관리자 회원가입</title>
  <style>body{margin:0;background:#0b1020;color:#eaf0ff;font-family:system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center} .card{background:#121a2b;border:1px solid rgba(255,255,255,.1);padding:24px;border-radius:12px;min-width:320px} input{width:100%;padding:10px 12px;border-radius:8px;border:1px solid #2a3755;background:#0f1626;color:#eaf0ff;margin:6px 0 14px} button{width:100%;padding:10px 14px;border-radius:10px;border:1px solid #5b8cff;background:#2a3f74;color:#eaf0ff;font-weight:700;cursor:pointer} .error{color:#ff9c9c;margin:8px 0 0;font-size:14px}</style>
</head>
<body>
  <div class="card">
    <h2>관리자 회원가입</h2>
    <form method="post">
      <label>이메일</label>
      <input type="email" name="email" required>
      <label>이름</label>
      <input type="text" name="name" required>
      <label>비밀번호</label>
      <input type="password" name="password" required>
      <button type="submit">가입하고 대시보드로</button>
    </form>
    <?php if ($error): ?><div class="error"><?php echo $error; ?></div><?php endif; ?>
    <p style="margin-top:12px"><a href="/system3/" style="color:#7bd3ff">메인으로</a></p>
  </div>
</body>
</html>

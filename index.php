<?php
// Simple directory index for public_html
$base = getcwd();
$items = scandir($base);
$dirs = [];
$files = [];
foreach ($items as $it) {
  if ($it === '.' || $it === '..') continue;
  if ($it === '.well-known') continue;
  // 숨김 파일은 표시 (요청 시 가릴 수 있음). .htaccess는 목록엔 보여주되 링크는 제공.
  if (is_dir($it)) $dirs[] = $it; else $files[] = $it;
}
sort($dirs, SORT_NATURAL | SORT_FLAG_CASE);
sort($files, SORT_NATURAL | SORT_FLAG_CASE);
?>
<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>public_html Index</title>
  <style>
    body{font-family:system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;margin:32px;color:#0f172a}
    a{color:#2563eb;text-decoration:none}
    a:hover{text-decoration:underline}
    .muted{color:#64748b}
    .grid{display:grid;grid-template-columns:1fr;gap:6px;max-width:900px}
    .item{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid #e2e8f0;border-radius:10px}
    .dir{background:#f8fafc}
    .file{background:#ffffff}
    .name{flex:1}
    .size{min-width:120px;text-align:right}
  </style>
</head>
<body>
  <h1 style="margin:0 0 12px 0;">/public_html 목록</h1>
  <p class="muted" style="margin:0 0 18px 0;">현재 경로: <?php echo htmlspecialchars($base); ?></p>
  <div class="grid">
    <?php foreach ($dirs as $d): $path = $d . '/'; ?>
      <div class="item dir">
        <div>📁</div>
        <div class="name"><a href="<?php echo htmlspecialchars($path); ?>"><?php echo htmlspecialchars($d); ?>/</a></div>
        <div class="size muted">디렉토리</div>
      </div>
    <?php endforeach; ?>
    <?php foreach ($files as $f): $full = $base . '/' . $f; $size = is_file($full) ? filesize($full) : 0; ?>
      <div class="item file">
        <div>📄</div>
        <div class="name">
          <?php if ($f === '.htaccess') { ?>
            <span class="muted">.htaccess</span>
          <?php } else { ?>
            <a href="<?php echo htmlspecialchars($f); ?>"><?php echo htmlspecialchars($f); ?></a>
          <?php } ?>
        </div>
        <div class="size muted"><?php echo number_format($size); ?> bytes</div>
      </div>
    <?php endforeach; ?>
  </div>
</body>
</html>

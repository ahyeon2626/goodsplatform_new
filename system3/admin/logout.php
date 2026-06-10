<?php
require_once __DIR__ . '/../lib/db.php';
ensure_session();
session_destroy();
header('Location: /admin/login.php');
exit;

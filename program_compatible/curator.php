<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>문화 콘텐츠 큐레이터</title>
    <style>
        body { font-family: 'Noto Sans KR', sans-serif; background-color: #f8f9fa; margin: 0; padding: 40px; }
        .search-box {
            background: white; padding: 30px; border-radius: 15px; box-shadow: 0 10px 30px rgba(0,0,0,0.05);
            max-width: 600px; margin: 0 auto 40px auto; text-align: center;
        }
        h1 { margin-top: 0; color: #333; }
        select, input[type="text"] {
            padding: 12px; border: 1px solid #ddd; border-radius: 8px; margin-right: 10px; font-size: 16px;
        }
        input[type="submit"] {
            padding: 12px 24px; background-color: #007bff; color: white; border: none; border-radius: 8px;
            font-size: 16px; cursor: pointer; transition: background 0.3s;
        }
        input[type="submit"]:hover { background-color: #0056b3; }
    </style>
</head>
<body>

<div class="search-box">
    <h1>문화 콘텐츠 검색</h1>
    <!-- action="" submits to the current URL, avoiding issues with spaces in directory names for PHP_SELF -->
    <form method="get" action="">
        <select name="category">
            <option value="movie" <?=($_GET['category']=='movie')?'selected':''?>>영화</option>
            <option value="book" <?=($_GET['category']=='book')?'selected':''?>>도서</option>
            <option value="musical" <?=($_GET['category']=='musical')?'selected':''?>>뮤지컬</option>
        </select>
        <input type="text" name="keyword" value="<?=$_GET['keyword']?>" placeholder="검색어 입력..." required>
        <input type="submit" value="검색">
    </form>
</div>

<?php
if(!empty($_GET['keyword'])){
    $category = $_GET['category'];
    $keyword = $_GET['keyword'];

    // Use absolute paths safe for execution
    $base_dir = __DIR__;
    $out_dir = $base_dir . '/out';
    $py_script = $base_dir . '/curator_api.py';
    $result_file = $out_dir . '/curator_result.html';

    if (!file_exists($out_dir)) {
        mkdir($out_dir, 0777, true);
    }

    // Command Execution using /usr/bin/python3
    $cmd = "/usr/bin/python3 " . escapeshellarg($py_script) . " " . escapeshellarg($category) . " " . escapeshellarg($keyword);
    exec($cmd . " 2>&1", $output, $return_var);

    // If result file exists, include it
    if(file_exists($result_file)){
        include $result_file;
    } else {
        echo "<div style='text-align:center; color:red;'>결과를 가져오지 못했습니다. (Return Var: $return_var)</div>";
        echo "<pre style='background:#f1f1f1; padding:10px; border-radius:5px; text-align:left; max-width:800px; margin:20px auto; overflow-x:auto;'>";
        echo "Command: " . htmlspecialchars($cmd) . "\n\n";
        echo "Output:\n" . htmlspecialchars(implode("\n", $output));
        echo "</pre>";
    }
}
?>

</body>
</html>

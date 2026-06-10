<?php
require_once __DIR__ . '/../lib/db.php';
require_admin();
$adminName = $_SESSION['admin_name'] ?? '관리자';
?>
<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>관리자 대시보드 | 근태 관리 시스템</title>
  <style>
    :root{--bg:#0b1020;--card:#121a2b;--muted:#a7b1c8;--text:#eaf0ff;--primary:#5b8cff;--accent:#7bd3ff;}
    *{box-sizing:border-box}
    body{margin:0;background:var(--bg);color:var(--text);font-family:system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif}
    .top{display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid rgba(255,255,255,.08);background:rgba(0,0,0,.2)}
    .brand{font-weight:800}
    .container{max-width:1200px;margin:0 auto;padding:20px}
    .grid{display:grid;gap:16px}
    @media(min-width:960px){.grid{grid-template-columns:1.2fr .8fr}}
    .card{background:linear-gradient(180deg, rgba(255,255,255,.04), rgba(255,255,255,.02));border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:16px}
    .section-title{font-weight:700;margin:0 0 12px}
    .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
    .stat{background:#0f1626;border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:14px;text-align:center}
    .stat .num{font-size:22px;font-weight:800}
    .muted{color:var(--muted)}
    .row{display:flex;gap:10px;flex-wrap:wrap}
    input,select,button{padding:9px 12px;border-radius:10px;border:1px solid #2a3755;background:#0f1626;color:var(--text)}
    button.primary{border-color:var(--primary);background:#2a3f74;font-weight:700;cursor:pointer}
    table{width:100%;border-collapse:separate;border-spacing:0 8px}
    th,td{padding:10px 12px;text-align:left}
    tbody tr{background:#0f1626;border:1px solid rgba(255,255,255,.06)}
    tbody tr td:first-child{border-radius:10px 0 0 10px}
    tbody tr td:last-child{border-radius:0 10px 10px 0}
    .pill{display:inline-block;padding:4px 8px;border-radius:999px;border:1px solid rgba(255,255,255,.14);font-size:12px}
    .danger{color:#ffb3b3;border-color:#ffb3b3}
    .list{max-height:280px;overflow:auto}
    .two-col{display:grid;gap:12px}
    @media(min-width:960px){.two-col{grid-template-columns:1fr 1fr}}
    .calendar-box{height:360px;overflow:auto;background:#0f1626;border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:10px}
    .legend span{margin-right:8px}
  </style>
</head>
<body>
  <header class="top">
    <div class="brand">근태 관리 대시보드</div>
    <div class="row">
      <span class="muted">안녕하세요, <?php echo htmlspecialchars($adminName); ?>님</span>
      <a href="/system3/admin/logout.php" style="color:#ffb3b3;text-decoration:none" class="pill">로그아웃</a>
    </div>
  </header>
  <main class="container">
    <div class="grid">
      <section class="card">
        <h3 class="section-title">실시간 현황</h3>
        <div class="stats" id="stats">
          <div class="stat"><div class="num" id="statCheckedIn">0</div><div class="muted">출근 인원</div></div>
          <div class="stat"><div class="num" id="statAbsent">0</div><div class="muted">결석 인원</div></div>
          <div class="stat"><div class="num" id="statInOffice">0</div><div class="muted">현재 재실 인원</div></div>
        </div>
      </section>

      <section class="card">
        <h3 class="section-title">학교 위치 설정</h3>
        <div class="muted">위도: 36.356468, 경도: 127.420344, 반경: 500m (고정)</div>
        <div class="muted" style="margin-top:6px">지오펜스 내에서만 출퇴근 가능. 외부에서는 결석 처리.</div>
      </section>
    </div>

    <div class="grid" style="margin-top:16px">
      <section class="card">
        <h3 class="section-title">직원 관리</h3>
        <form id="empForm" class="row" onsubmit="return false;">
          <input name="emp_id" placeholder="직원 ID" required>
          <input name="name" placeholder="직원 이름" required>
          <input name="department" placeholder="부서">
          <button class="primary" onclick="addEmployee()">직원 추가</button>
        </form>
        <div class="list">
          <table>
            <thead><tr><th>직원 ID</th><th>직원 이름</th><th>부서</th><th>관리</th></tr></thead>
            <tbody id="empTbody"></tbody>
          </table>
        </div>
      </section>

      <section class="card">
        <h3 class="section-title">출퇴근 기록</h3>
        <div class="list">
          <table>
            <thead><tr><th>이름</th><th>직원 ID</th><th>날짜</th><th>시간</th><th>상태</th><th>위치</th><th>누적 근무 시간</th><th>좌표</th></tr></thead>
            <tbody id="attTbody"></tbody>
          </table>
        </div>
        <div style="margin-top:8px;text-align:right">
          <button class="primary" id="moreBtn">더보기</button>
        </div>
      </section>
    </div>

    <section class="card" style="margin-top:16px">
      <h3 class="section-title">직원별 출퇴근 시간표</h3>
      <div class="row" style="margin-bottom:10px">
        <select id="empSelect"></select>
        <input type="month" id="monthPick" value="<?php echo date('Y-m'); ?>">
        <button class="primary" onclick="loadTimesheet()">조회</button>
      </div>
      <div class="two-col">
        <div>
          <div class="legend muted"><span class="pill" style="border-color:#4ade80;color:#4ade80">근무 중</span><span class="pill" style="border-color:#f59e0b;color:#f59e0b">휴식/외출</span><span class="pill" style="border-color:#94a3b8;color:#94a3b8">미출근</span></div>
          <div class="calendar-box" id="timelineBox">
            <div class="muted">좌측 타임라인 보기(샘플) — 조회 시 이벤트가 간단히 나열됩니다.</div>
            <ul id="timeline" style="padding-left:18px;line-height:1.8"></ul>
          </div>
        </div>
        <div>
          <div class="calendar-box">
            <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:8px">
              <strong><?php echo date('Y년 m월'); ?> 일일 근무시간</strong>
            </div>
            <div id="calendar" class="muted">조회하면 일자별 누적 근무시간이 표시됩니다.</div>
          </div>
        </div>
      </div>
    </section>
  </main>

<script>
const API = '/system3/admin/api.php';
let attOffset = 0;

async function fetchJSON(url, opts={}){ const r = await fetch(url, opts); return r.json(); }

async function loadStats(){
  const res = await fetchJSON(`${API}?action=dashboard_stats`);
  if(res.ok){
    const d = res.data; 
    document.getElementById('statCheckedIn').textContent = d.checked_in;
    document.getElementById('statAbsent').textContent = d.absent;
    document.getElementById('statInOffice').textContent = d.in_office;
  }
}

async function loadEmployees(){
  const res = await fetchJSON(`${API}?action=employees_list`);
  const tb = document.getElementById('empTbody');
  const sel = document.getElementById('empSelect');
  tb.innerHTML=''; sel.innerHTML='';
  if(res.ok){
    res.data.forEach(e=>{
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${e.emp_id}</td><td>${e.name}</td><td>${e.department||''}</td>
        <td><button class="pill danger" onclick="delEmployee(${e.id})">x</button></td>`;
      tb.appendChild(tr);
      const opt = document.createElement('option');
      opt.value = e.emp_id; opt.textContent = `${e.name} (${e.emp_id})`;
      sel.appendChild(opt);
    });
  }
}

async function addEmployee(){
  const f = document.getElementById('empForm');
  const fd = new FormData(f);
  fd.append('action','employee_add');
  const res = await fetchJSON(API, {method:'POST', body:fd});
  if(res.ok){ f.reset(); loadEmployees(); }
}

async function delEmployee(id){
  const fd = new FormData(); fd.append('action','employee_delete'); fd.append('id', id);
  const res = await fetchJSON(API, {method:'POST', body:fd});
  if(res.ok){ loadEmployees(); }
}

async function loadAttendance(more=false){
  if(!more){ attOffset = 0; document.getElementById('attTbody').innerHTML=''; }
  const res = await fetchJSON(`${API}?action=attendance_list&limit=5&offset=${attOffset}`);
  if(res.ok){
    const tb = document.getElementById('attTbody');
    res.data.forEach(r=>{
      const tr = document.createElement('tr');
      const coord = (r.lat!=null && r.lng!=null) ? `${r.lat.toFixed(5)}, ${r.lng.toFixed(5)}` : '';
      tr.innerHTML = `<td>${r.name||''}</td><td>${r.emp_id}</td><td>${r.date}</td><td>${r.time}</td><td>${r.status}</td><td>${r.location||''}</td><td>${r.duration_minutes||0}분</td><td>${coord}</td>`;
      tb.appendChild(tr);
    });
    attOffset += res.data.length;
  }
}

document.getElementById('moreBtn').addEventListener('click', ()=> loadAttendance(true));

async function loadTimesheet(){
  const emp = document.getElementById('empSelect').value;
  const month = document.getElementById('monthPick').value;
  if(!emp) return;
  const res = await fetchJSON(`${API}?action=employee_timesheet&emp_id=${encodeURIComponent(emp)}&month=${encodeURIComponent(month)}`);
  const ul = document.getElementById('timeline'); ul.innerHTML='';
  const cal = document.getElementById('calendar');
  if(res.ok){
    res.data.events.forEach(ev=>{
      const li = document.createElement('li');
      li.textContent = `${ev.date} ${ev.time} - ${ev.status} (${ev.duration_minutes||0}분)`;
      ul.appendChild(li);
    });
    const totals = res.data.daily_totals;
    const days = Object.keys(totals).sort();
    cal.innerHTML = days.length ? days.map(d=>`<div class="pill" style="margin:4px;display:inline-block">${d}: ${(totals[d]/60).toFixed(1)}시간</div>`).join('') : '<span class="muted">데이터 없음</span>';
  }
}

// 초기 로드
loadStats();
loadEmployees();
loadAttendance(false);
</script>
</body>
</html>

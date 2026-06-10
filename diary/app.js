// ═══════════════════════════════════════════════
//  QUESTIONS
// ═══════════════════════════════════════════════

const QUESTIONS = [
  "오늘 나를 가장 행복하게 한 것은 무엇인가요?",
  "요즘 가장 자주 생각하는 것은 무엇인가요?",
  "지금 나에게 가장 소중한 사람은 누구인가요?",
  "올해 꼭 이루고 싶은 한 가지 목표는 무엇인가요?",
  "나를 딱 한 단어로 표현한다면?",
  "지금 가장 듣고 싶은 말은 무엇인가요?",
  "지금 당장 어디든 갈 수 있다면 어디로 가고 싶나요?",
  "요즘 나를 가장 힘들게 하는 고민은 무엇인가요?",
  "최근에 내가 한 가장 잘한 결정은 무엇인가요?",
  "지금 이 순간 내 마음의 날씨는 어떤가요?",
  "요즘 나를 가장 많이 웃게 만드는 것은 무엇인가요?",
  "지금 새롭게 배우고 싶은 것이 있나요?",
  "오늘의 나에게 해주고 싶은 말 한마디는?",
  "요즘 가장 즐거운 시간은 언제인가요?",
  "지금 내게 가장 필요한 것은 무엇인가요?",
  "최근 가장 감사했던 순간은 언제인가요?",
  "요즘 나를 지치게 하는 것이 있다면 무엇인가요?",
  "하루 중 가장 좋아하는 시간대와 그 이유는?",
  "요즘 새롭게 빠져든 것이 있나요?",
  "지금 가장 후회하는 것이 있다면 무엇인가요?",
  "최근 가장 관심이 생긴 분야는 무엇인가요?",
  "내 삶에서 한 가지를 바꿀 수 있다면 무엇을 바꾸고 싶나요?",
  "최근 새롭게 발견한 나의 모습이 있나요?",
  "요즘 나를 가장 설레게 하는 것은 무엇인가요?",
  "지금 내가 가장 두려워하는 것은 무엇인가요?",
  "오랫동안 연락 못했지만 생각나는 사람이 있나요?",
  "내가 가장 자신 있는 나만의 장점은 무엇인가요?",
  "요즘 나에게 힘과 위로를 주는 것은 무엇인가요?",
  "5년 뒤 나는 어떤 모습이길 바라나요?",
  "이번 달을 돌아보며 나에게 한마디 남긴다면?"
];

// ═══════════════════════════════════════════════
//  STORAGE
// ═══════════════════════════════════════════════

const STORAGE_KEY  = 'qa_diary_v1';
const SETTINGS_KEY = 'qa_diary_settings_v1';

function loadData() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { entries: {} };
  } catch { return { entries: {} }; }
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || { startDate: null, years: 2 };
  } catch { return { startDate: null, years: 2 }; }
}

function saveSettings(s) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}

// ═══════════════════════════════════════════════
//  DATE / QUESTION HELPERS
// ═══════════════════════════════════════════════

function todayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function dateStrToObj(str) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function formatKorDate(str) {
  const [y, m, d] = str.split('-').map(Number);
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  const dow = days[new Date(y, m - 1, d).getDay()];
  return `${y}년 ${m}월 ${d}일 (${dow})`;
}

// Question index = (day-of-month - 1) % 30, always 0–29
function getQuestionIndex(dateStr) {
  const day = parseInt(dateStr.split('-')[2], 10);
  return (day - 1) % 30;
}

function getQuestion(dateStr) {
  return QUESTIONS[getQuestionIndex(dateStr)];
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ═══════════════════════════════════════════════
//  APP STATE
// ═══════════════════════════════════════════════

let sheetOpen = false;

// ═══════════════════════════════════════════════
//  HOME
// ═══════════════════════════════════════════════

function renderHome() {
  const today   = todayStr();
  const qIdx    = getQuestionIndex(today);
  const question = QUESTIONS[qIdx];
  const data    = loadData();
  const todayEntry = data.entries[today];

  const [y, m, d] = today.split('-').map(Number);
  const days = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
  const dow  = days[new Date(y, m - 1, d).getDay()];

  document.getElementById('header-subtitle').textContent  = `${m}월 ${d}일 ${dow}`;
  document.getElementById('today-date-badge').textContent = `${m}월 ${d}일`;
  document.getElementById('q-counter-text').textContent   = `이달의 질문 #${qIdx + 1}`;
  document.getElementById('today-question').textContent   = question;

  const input  = document.getElementById('answer-input');
  const btn    = document.getElementById('save-btn');
  const banner = document.getElementById('saved-banner');

  if (todayEntry) {
    input.value = todayEntry.answer;
    banner.style.display = 'flex';
    btn.textContent = '수정 저장';
    updateCharCount();
  } else {
    input.value = '';
    banner.style.display = 'none';
    btn.textContent = '저장하기';
  }

  renderBottomSheet(today, qIdx, question, data);
}

function renderBottomSheet(today, qIdx, question, data) {
  document.getElementById('sheet-q-label').textContent = `이달의 질문 #${qIdx + 1}`;
  document.getElementById('sheet-q-text').textContent  = question;

  const past = Object.entries(data.entries)
    .filter(([date, entry]) => date !== today && entry.questionIndex === qIdx)
    .sort((a, b) => b[0].localeCompare(a[0]));

  const container = document.getElementById('past-answers');

  if (past.length === 0) {
    container.innerHTML = `
      <div class="past-answers-header">지난 답변</div>
      <div class="no-past">
        <strong>✍️</strong>
        아직 지난 답변이 없어요<br>
        내년에 이 질문을 다시 보면<br>어떤 생각이 들지 기대되지 않나요?
      </div>`;
  } else {
    const items = past.map(([date, entry]) => {
      const yr = date.split('-')[0];
      return `
        <div class="past-entry">
          <div class="past-entry-header">
            <span class="year-badge">${yr}년</span>
            <span class="past-date">${formatKorDate(date)}</span>
          </div>
          <div class="past-answer-text">${escapeHtml(entry.answer)}</div>
        </div>`;
    }).join('');
    container.innerHTML = `<div class="past-answers-header">지난 답변 ${past.length}개</div>${items}`;
  }
}

function onAnswerInput() {
  updateCharCount();
}

function updateCharCount() {
  const val = document.getElementById('answer-input').value;
  document.getElementById('char-count').textContent = `${val.length}자`;
}

function saveAnswer() {
  const input  = document.getElementById('answer-input');
  const answer = input.value.trim();
  if (!answer) { showToast('답변을 입력해주세요'); return; }

  const today = todayStr();
  const data  = loadData();
  data.entries[today] = {
    questionIndex: getQuestionIndex(today),
    answer:        answer,
    savedAt:       new Date().toISOString()
  };
  saveData(data);

  document.getElementById('save-btn').textContent   = '수정 저장';
  document.getElementById('saved-banner').style.display = 'flex';
  showToast('저장되었어요 ✓');
  renderBottomSheet(today, getQuestionIndex(today), getQuestion(today), data);
  renderHistory();
  renderStats();
}

function toggleSheet() {
  const sheet = document.getElementById('bottom-sheet');
  sheetOpen = !sheetOpen;
  if (sheetOpen) {
    sheet.classList.remove('sheet-collapsed');
    sheet.classList.add('sheet-expanded');
    document.getElementById('expand-btn-text').textContent = '접기';
  } else {
    sheet.classList.remove('sheet-expanded');
    sheet.classList.add('sheet-collapsed');
    document.getElementById('expand-btn-text').textContent = '펼치기';
  }
}

// ═══════════════════════════════════════════════
//  HISTORY
// ═══════════════════════════════════════════════

function renderHistory() {
  const data    = loadData();
  const entries = Object.entries(data.entries).sort((a, b) => b[0].localeCompare(a[0]));

  document.getElementById('history-subtitle').textContent = `총 ${entries.length}개의 답변`;

  const container = document.getElementById('history-content');

  if (entries.length === 0) {
    container.innerHTML = `
      <div class="no-past" style="padding-top:60px">
        <strong>📖</strong>
        아직 작성한 답변이 없어요<br>오늘 첫 번째 답변을 남겨보세요!
      </div>`;
    return;
  }

  const groups = {};
  entries.forEach(([date, entry]) => {
    const key = date.slice(0, 7);
    if (!groups[key]) groups[key] = [];
    groups[key].push([date, entry]);
  });

  const html = Object.entries(groups).map(([ym, items]) => {
    const [y, m] = ym.split('-').map(Number);
    const cards = items.map(([date, entry]) => {
      const day  = date.split('-')[2];
      const qIdx = entry.questionIndex;
      const q    = QUESTIONS[qIdx] || '';
      return `
        <div class="history-card" onclick="openHistoryDetail('${date}')">
          <div class="history-card-header">
            <span class="history-date">${parseInt(day, 10)}일 · 질문 #${qIdx + 1}</span>
          </div>
          <div class="history-q">${escapeHtml(q)}</div>
          <div class="history-answer">${escapeHtml(entry.answer)}</div>
        </div>`;
    }).join('');
    return `<div class="month-group"><div class="month-label">${y}년 ${m}월</div>${cards}</div>`;
  }).join('');

  container.innerHTML = html;
}

function openHistoryDetail(dateStr) {
  const data  = loadData();
  const entry = data.entries[dateStr];
  if (!entry) return;

  const qIdx = entry.questionIndex;
  const q    = QUESTIONS[qIdx];

  const related = Object.entries(data.entries)
    .filter(([d, e]) => d !== dateStr && e.questionIndex === qIdx)
    .sort((a, b) => b[0].localeCompare(a[0]));

  const relatedHtml = related.length > 0
    ? `<div style="margin-top:20px">
        <div class="past-answers-header" style="font-size:12px;color:var(--text-muted);margin-bottom:12px">
          같은 질문에 대한 다른 날의 답변
        </div>
        ${related.map(([d, e]) => `
          <div style="margin-bottom:14px">
            <div style="font-size:11px;color:var(--text-muted);margin-bottom:6px">${formatKorDate(d)}</div>
            <div class="past-answer-text">${escapeHtml(e.answer)}</div>
          </div>`).join('')}
      </div>`
    : '';

  showModal(`
    <div style="padding:20px">
      <div style="font-size:11px;color:var(--accent);font-weight:500;margin-bottom:8px">질문 #${qIdx + 1}</div>
      <div style="font-family:'Noto Serif KR',serif;font-size:17px;font-weight:600;line-height:1.5;margin-bottom:20px">${escapeHtml(q)}</div>
      <div style="font-size:11px;color:var(--text-muted);margin-bottom:10px">${formatKorDate(dateStr)}</div>
      <div class="past-answer-text" style="min-height:80px">${escapeHtml(entry.answer)}</div>
      ${relatedHtml}
    </div>
  `);
}

// ═══════════════════════════════════════════════
//  QUESTIONS LIST
// ═══════════════════════════════════════════════

function renderQuestions() {
  const today   = todayStr();
  const data    = loadData();
  const todayIdx = getQuestionIndex(today);

  const items = QUESTIONS.map((q, i) => {
    const isToday   = i === todayIdx;
    const hasAnswer = Object.values(data.entries).some(e => e.questionIndex === i);
    return `
      <div class="q-item" style="${isToday ? 'border:2px solid var(--accent);' : ''}">
        <div class="q-num">${i + 1}</div>
        <div class="q-text-item">${escapeHtml(q)}</div>
        ${hasAnswer ? '<div class="q-answered-dot"></div>' : ''}
      </div>`;
  }).join('');

  document.getElementById('questions-content').innerHTML = `<div class="q-grid">${items}</div>`;
}

// ═══════════════════════════════════════════════
//  STATS
// ═══════════════════════════════════════════════

function renderStats() {
  const data    = loadData();
  const entries = Object.entries(data.entries);
  const total   = entries.length;
  const today   = todayStr();
  const todayD  = dateStrToObj(today);

  // Streak
  let streak = 0;
  let d = new Date(todayD);
  while (true) {
    const ds = d.getFullYear() + '-'
      + String(d.getMonth() + 1).padStart(2, '0') + '-'
      + String(d.getDate()).padStart(2, '0');
    if (data.entries[ds]) { streak++; d.setDate(d.getDate() - 1); }
    else break;
  }

  const uniqueQs    = new Set(entries.map(([, e]) => e.questionIndex)).size;
  const startOfYear = new Date(todayD.getFullYear(), 0, 1);
  const dayOfYear   = Math.floor((todayD - startOfYear) / 86400000) + 1;
  const pct         = Math.round((total / Math.max(dayOfYear, 1)) * 100);

  document.getElementById('stats-subtitle').textContent = `${todayD.getFullYear()}년 기록`;

  const circumference = 2 * Math.PI * 36;

  document.getElementById('stats-content').innerHTML = `
    <div class="settings-section">
      <div class="settings-section-title">나의 기록</div>
      <div class="settings-card">
        <div class="progress-ring-wrap">
          <div class="progress-circle">
            <svg width="90" height="90" viewBox="0 0 90 90">
              <circle cx="45" cy="45" r="36" fill="none" stroke="var(--border)" stroke-width="7"/>
              <circle cx="45" cy="45" r="36" fill="none" stroke="var(--accent)" stroke-width="7"
                stroke-dasharray="${circumference}"
                stroke-dashoffset="${circumference * (1 - Math.min(pct, 100) / 100)}"
                stroke-linecap="round"/>
            </svg>
            <div class="progress-circle-text">
              <span class="progress-pct">${Math.min(pct, 100)}%</span>
              <span class="progress-sub">달성률</span>
            </div>
          </div>
          <div class="progress-label">${total}일 / 올해 ${dayOfYear}일 작성</div>
        </div>
        <div class="streak-row">
          <div class="streak-item">
            <span class="streak-num">${streak}</span>
            <span class="streak-text">연속 작성</span>
          </div>
          <div style="width:1px;background:var(--border);margin:4px 0"></div>
          <div class="streak-item">
            <span class="streak-num">${total}</span>
            <span class="streak-text">총 답변</span>
          </div>
          <div style="width:1px;background:var(--border);margin:4px 0"></div>
          <div class="streak-item">
            <span class="streak-num">${uniqueQs}</span>
            <span class="streak-text">다룬 질문</span>
          </div>
        </div>
      </div>
    </div>

    <div class="settings-section">
      <div class="settings-section-title">월별 기록</div>
      <div class="settings-card">${renderMonthlyGrid(data)}</div>
    </div>

    <div class="settings-section">
      <div class="settings-section-title">설정</div>
      <div class="settings-card">
        <div class="settings-row">
          <div class="settings-row-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8"  y1="2" x2="8"  y2="6"/>
              <line x1="3"  y1="10" x2="21" y2="10"/>
            </svg>
          </div>
          <div class="settings-row-label">다이어리 기간</div>
          <select id="years-select" onchange="saveYears(this.value)">
            <option value="1">1년</option>
            <option value="2">2년</option>
            <option value="3">3년</option>
          </select>
        </div>
        <div class="settings-row" style="cursor:pointer" onclick="confirmReset()">
          <div class="settings-row-icon" style="background:#FEE2E2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
              <path d="M10 11v6"/><path d="M14 11v6"/>
              <path d="M9 6V4h6v2"/>
            </svg>
          </div>
          <div class="settings-row-label" style="color:#EF4444">모든 데이터 초기화</div>
        </div>
      </div>
    </div>
  `;

  const settings = loadSettings();
  const sel = document.getElementById('years-select');
  if (sel) sel.value = String(settings.years || 2);
}

function renderMonthlyGrid(data) {
  const year   = new Date().getFullYear();
  const months = Array.from({ length: 12 }, (_, i) => {
    const key   = `${year}-${String(i + 1).padStart(2, '0')}`;
    const count = Object.keys(data.entries).filter(d => d.startsWith(key)).length;
    return { m: i + 1, count };
  });

  const cells = months.map(({ m, count }) => {
    const alpha   = count === 0 ? 0.1 : Math.min(0.2 + count / 31 * 0.8, 1);
    const bg      = count === 0 ? 'var(--border)' : `rgba(200, 132, 90, ${alpha})`;
    const txtColor = count > 15 ? 'white' : 'var(--text)';
    return `
      <div style="display:flex;flex-direction:column;align-items:center;gap:4px">
        <div style="width:36px;height:36px;border-radius:10px;background:${bg};
                    display:flex;align-items:center;justify-content:center;
                    font-size:13px;font-weight:600;color:${txtColor}">
          ${count || ''}
        </div>
        <div style="font-size:10px;color:var(--text-muted)">${m}월</div>
      </div>`;
  }).join('');

  return `<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:10px;padding:16px">${cells}</div>`;
}

function saveYears(v) {
  const settings = loadSettings();
  settings.years = parseInt(v, 10);
  saveSettings(settings);
  showToast(`${v}년 기간으로 설정되었어요`);
}

function confirmReset() {
  if (confirm('모든 답변 데이터를 삭제할까요?\n이 작업은 되돌릴 수 없어요.')) {
    localStorage.removeItem(STORAGE_KEY);
    showToast('데이터가 초기화되었어요');
    init();
  }
}

// ═══════════════════════════════════════════════
//  NAVIGATION
// ═══════════════════════════════════════════════

const VIEWS   = ['view-home', 'view-history', 'view-stats', 'view-questions'];
const NAV_MAP = { 'view-home': 'nav-home', 'view-history': 'nav-history', 'view-stats': 'nav-stats' };

function navigate(viewId) {
  VIEWS.forEach(v => document.getElementById(v).classList.toggle('active', v === viewId));

  Object.entries(NAV_MAP).forEach(([v, n]) => {
    document.getElementById(n)?.classList.toggle('active', v === viewId);
  });

  const hideNav = viewId === 'view-questions';
  document.getElementById('bottom-nav').style.display = hideNav ? 'none' : 'flex';

  if (viewId !== 'view-home' && sheetOpen) {
    sheetOpen = false;
    const sheet = document.getElementById('bottom-sheet');
    sheet.classList.remove('sheet-expanded');
    sheet.classList.add('sheet-collapsed');
    document.getElementById('expand-btn-text').textContent = '펼치기';
  }

  if (viewId === 'view-history')  renderHistory();
  if (viewId === 'view-stats')    renderStats();
  if (viewId === 'view-questions') renderQuestions();
}

// ═══════════════════════════════════════════════
//  MODAL
// ═══════════════════════════════════════════════

function showModal(html) {
  const overlay = document.createElement('div');
  overlay.style.cssText = `
    position:fixed;inset:0;background:rgba(0,0,0,0.4);z-index:500;
    display:flex;align-items:flex-end;justify-content:center;
    animation:fadeIn 0.2s ease;
  `;

  const sheet = document.createElement('div');
  sheet.style.cssText = `
    background:white;border-radius:24px 24px 0 0;width:100%;max-width:480px;
    max-height:80vh;overflow-y:auto;
    animation:slideUp 0.3s cubic-bezier(0.32,0.72,0,1);
  `;
  sheet.innerHTML = `
    <div style="display:flex;justify-content:flex-end;padding:14px 16px 0">
      <button onclick="this.closest('[data-overlay]').remove()"
              style="border:none;background:var(--border);width:28px;height:28px;
                     border-radius:50%;cursor:pointer;font-size:14px;color:var(--text-muted)">×</button>
    </div>
    ${html}
  `;

  overlay.setAttribute('data-overlay', '');
  overlay.appendChild(sheet);
  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
  document.body.appendChild(overlay);
}

// ═══════════════════════════════════════════════
//  TOAST
// ═══════════════════════════════════════════════

let toastTimer;

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
}

// ═══════════════════════════════════════════════
//  INIT
// ═══════════════════════════════════════════════

function init() {
  renderHome();
  renderHistory();
  renderStats();
}

init();

if (window.Telegram && window.Telegram.WebApp) {
  const tg = window.Telegram.WebApp;
  tg.expand();
  tg.setHeaderColor('#0a0a0c');
  tg.setBackgroundColor('#0a0a0c');
}

let state = JSON.parse(localStorage.getItem('darkDiaryState_v4')) || defaultState;
const save = () => localStorage.setItem('darkDiaryState_v4', JSON.stringify(state));

const toSec = str => { const p = str.trim().split(':'); return parseInt(p[0], 10) * 3600 + parseInt(p[1], 10) * 60; };
const fmtSec = sec => String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');

function updateTimer() {
  const now = new Date();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const lessons = state.schedule[days[now.getDay()]] || [];
  const curSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const stEl = document.getElementById('timerStatus'), lsEl = document.getElementById('timerLesson'), clEl = document.getElementById('timerClock');
  if (!lessons.length) { stEl.textContent = 'Сегодня выходной'; lsEl.textContent = 'Уроков нет'; clEl.textContent = 'Отдых'; return; }
  for (let i = 0; i < lessons.length; i++) {
    const parts = lessons[i].time.split(/[-—]/);
    if (parts.length < 2) continue;
    const start = toSec(parts[0]), end = toSec(parts[1]);
    if (curSec < start) { stEl.textContent = i === 0 ? 'До начала уроков' : 'Перемена • Далее:'; lsEl.textContent = lessons[i].name; clEl.textContent = fmtSec(start - curSec); return; }
    if (curSec >= start && curSec < end) { stEl.textContent = 'Сейчас идёт урок'; lsEl.textContent = lessons[i].name; clEl.textContent = fmtSec(end - curSec); return; }
  }
  stEl.textContent = 'Учебный день завершён'; lsEl.textContent = 'Все уроки прошли'; clEl.textContent = '✓';
}

function calcNeeded(grades, target) {
  const sum = grades.reduce((a, b) => a + b, 0);
  if (sum / grades.length >= target) return 'Цель достигнута ✓';
  return 'До ' + target.toFixed(2) + ' нужно пятёрок: ' + Math.ceil((target * grades.length - sum) / (5 - target));
}

function renderGrades() {
  const list = document.getElementById('subjectsList'); list.innerHTML = '';
  let tSum = 0, tCnt = 0;
  state.subjects.forEach((s, idx) => {
    const sum = s.grades.reduce((a, b) => a + b, 0), avg = s.grades.length ? sum / s.grades.length : 0;
    tSum += sum; tCnt += s.grades.length;
    const hint = !s.grades.length ? 'Добавь оценки' : (avg < 3.5 ? calcNeeded(s.grades, 3.5) : (avg < 4.5 ? calcNeeded(s.grades, 4.5) : 'Идёт на 5 (≥ 4.50)'));
    const card = document.createElement('div'); card.className = 'glass-card';
    card.innerHTML = `<div class="subject-header"><div class="subject-name">${s.name}</div><div class="subject-avg">${avg ? avg.toFixed(2) : '—'}</div></div><div class="grades-row"></div><div class="add-grade-bar"><div class="calc-hint">${hint}</div><div class="mini-btns"></div></div>`;
    card.querySelector('.subject-name').onclick = () => { if (confirm('Удалить предмет?')) { state.subjects.splice(idx, 1); save(); renderGrades(); } };
    const row = card.querySelector('.grades-row');
    if (!s.grades.length) row.innerHTML = '<span class="empty-msg">Оценок пока нет</span>';
    s.grades.forEach((g, gi) => { const p = document.createElement('div'); p.className = 'grade-pill g' + g; p.textContent = g; p.onclick = () => { state.subjects[idx].grades.splice(gi, 1); save(); renderGrades(); }; row.appendChild(p); });
    const btns = card.querySelector('.mini-btns');
    [5, 4, 3, 2].forEach(v => { const b = document.createElement('button'); b.className = 'mini-btn'; b.textContent = '+' + v; b.onclick = () => { state.subjects[idx].grades.push(v); save(); renderGrades(); }; btns.appendChild(b); });
    list.appendChild(card);
  });
  document.getElementById('overallAvg').textContent = tCnt ? (tSum / tCnt).toFixed(2) : '0.00';
}

function renderSchedule() {
  const items = state.schedule[document.getElementById('daySelect').value] || [], box = document.getElementById('scheduleList');
  box.innerHTML = items.length ? '' : '<div class="empty-msg">На этот день уроки не добавлены</div>';
  items.forEach((it, i) => { const r = document.createElement('div'); r.className = 'schedule-row'; r.innerHTML = `<div>${it.name}</div><div class="time-tag">${it.time}</div>`; r.onclick = () => { if (confirm('Удалить урок?')) { items.splice(i, 1); save(); renderSchedule(); } }; box.appendChild(r); });
}

function renderHw() {
  const box = document.getElementById('hwList'); box.innerHTML = state.hw.length ? '' : '<div class="empty-msg">Заданий пока нет</div>';
  state.hw.forEach((it, idx) => { const r = document.createElement('div'); r.className = 'hw-item'; r.innerHTML = `<div style="cursor:pointer;flex:1"><div class="${it.done ? 'hw-done' : ''}">${it.text}</div><div style="font-size:12px;color:var(--muted)">${it.date}</div></div><button class="mini-btn" style="margin-left:10px">✕</button>`; r.firstChild.onclick = () => { state.hw[idx].done = !state.hw[idx].done; save(); renderHw(); }; r.lastChild.onclick = () => { state.hw.splice(idx, 1); save(); renderHw(); }; box.appendChild(r); });
}

function renderStats() {
  const box = document.getElementById('chartsContainer'); box.innerHTML = state.subjects.length ? '' : '<div class="empty-msg">Нет предметов</div>';
  state.subjects.forEach(s => { const avg = s.grades.length ? s.grades.reduce((a, b) => a + b, 0) / s.grades.length : 0; box.innerHTML += `<div class="chart-bar-wrap"><div class="chart-label"><span>${s.name}</span><b>${avg.toFixed(2)}</b></div><div class="chart-track"><div class="chart-fill" style="width:${(avg / 5) * 100}%"></div></div></div>`; });
}

document.getElementById('btnAddSubj').onclick = () => { const n = prompt('Название предмета:'); if (n && n.trim()) { state.subjects.push({ uid: Date.now(), name: n.trim(), grades: [] }); save(); renderGrades(); } };
document.getElementById('daySelect').onchange = renderSchedule;
document.getElementById('btnAddLesson').onclick = () => { const d = document.getElementById('daySelect').value, n = prompt('Урок:'); if (!n) return; const t = prompt('Время:', '08:30 — 09:10') || ''; state.schedule[d].push({ name: n.trim(), time: t.trim() }); save(); renderSchedule(); };
document.getElementById('btnAddHw').onclick = () => { const t = document.getElementById('hwInput').value.trim(), d = document.getElementById('hwDate').value.trim() || 'Без срока'; if (!t) return; state.hw.unshift({ uid: Date.now(), text: t, date: d, done: false }); document.getElementById('hwInput').value = ''; document.getElementById('hwDate').value = ''; save(); renderHw(); };
document.getElementById('btnExport').onclick = () => { const c = JSON.stringify(state); navigator.clipboard ? navigator.clipboard.writeText(c).then(() => alert('Бэкап скопирован!')) : prompt('Скопируй:', c); };
document.getElementById('btnImport').onclick = () => { const c = prompt('Вставь код бэкапа:'); if (!c) return; try { const p = JSON.parse(c); if (p.subjects && p.schedule) { state = p; save(); renderGrades(); alert('Восстановлено!'); } } catch (e) { alert('Ошибка кода.'); } };

document.querySelectorAll('.nav-item').forEach(el => {
  el.onclick = () => {
    document.querySelectorAll('.tab, .nav-item').forEach(x => x.classList.remove('active'));
    const id = el.dataset.tab; document.getElementById('tab-' + id).classList.add('active'); el.classList.add('active');
    document.getElementById('pageTitle').textContent = el.dataset.title;
    if (id === 'stats') renderStats(); if (id === 'schedule') renderSchedule(); if (id === 'hw') renderHw();
  };
});

renderGrades(); updateTimer(); setInterval(updateTimer, 1000);

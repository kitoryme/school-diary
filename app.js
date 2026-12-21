if (window.Telegram && window.Telegram.WebApp) {
  const tg = window.Telegram.WebApp;
  tg.expand();
  tg.setHeaderColor('#0a0a0c');
  tg.setBackgroundColor('#0a0a0c');
}

const defaultState = {
  subjects: [
    { uid: 1, name: 'Алгебра', grades: [5, 5, 3, 3, 5, 5, 4, 4, 4] },
    { uid: 2, name: 'Англ. яз.', grades: [5, 5, 4, 4, 5, 5, 5, 5, 5, 5, 4, 5, 5, 5] },
    { uid: 3, name: 'Биология', grades: [5, 5, 5, 4, 5, 4, 5, 5, 3, 5, 4, 5, 5, 5, 5, 5, 5, 4, 4, 5, 5] },
    { uid: 4, name: 'География', grades: [4, 5, 4, 5, 5, 4, 5, 3, 5, 5, 5, 5, 4, 4, 5, 5, 4] },
    { uid: 5, name: 'География ИП', grades: [5] },
    { uid: 6, name: 'Геометрия', grades: [4, 4, 5, 4] },
    { uid: 7, name: 'Информатика', grades: [5, 5, 4, 5, 5, 5] },
    { uid: 8, name: 'История', grades: [5, 5, 2, 5, 5, 5, 4, 4, 3, 2, 4, 4, 5, 5] },
    { uid: 9, name: 'Литература', grades: [5, 5, 5, 5, 5, 5, 4, 5, 4, 5, 4, 5, 4] },
    { uid: 10, name: 'ОБЗР', grades: [4] },
    { uid: 11, name: 'Обществознание', grades: [4, 5, 4, 5, 5, 4] },
    { uid: 12, name: 'Русский язык', grades: [4, 5, 5, 5, 4, 5, 5, 5, 4, 4] },
    { uid: 13, name: 'ТВиС', grades: [5, 5, 5, 5] },
    { uid: 14, name: 'Труд', grades: [5, 5, 5, 5, 5, 5, 5, 4, 4, 4] },
    { uid: 15, name: 'Физика', grades: [5, 5, 5, 5, 4, 5, 5, 5, 4, 4, 5] },
    { uid: 16, name: 'Химия', grades: [5, 2, 4, 4, 5, 5, 5] }
  ],
  schedule: {
    Mon: [
      { time: '08:30 — 09:10', name: '1. КВД РОВ' },
      { time: '09:20 — 10:00', name: '2. Информатика' },
      { time: '10:10 — 10:50', name: '3. История' },
      { time: '11:00 — 11:40', name: '4. Алгебра' },
      { time: '11:55 — 12:35', name: '5. Литература' },
      { time: '12:50 — 13:30', name: '6. География' },
      { time: '13:40 — 14:20', name: '7. Русский язык' },
      { time: '14:30 — 15:10', name: '8. Труд' }
    ],
    Tue: [
      { time: '09:20 — 10:00', name: '2. Обществознание' },
      { time: '10:10 — 10:50', name: '3. Геометрия' },
      { time: '11:00 — 11:40', name: '4. Геометрия' },
      { time: '11:55 — 12:35', name: '5. Англ. яз.' },
      { time: '12:50 — 13:30', name: '6. Англ. яз.' },
      { time: '13:40 — 14:20', name: '7. Русский язык' },
      { time: '14:30 — 15:10', name: '8. Обществознание' }
    ],
    Wed: [
      { time: '10:10 — 10:50', name: '3. Физика' },
      { time: '11:00 — 11:40', name: '4. Экономика' },
      { time: '11:55 — 12:35', name: '5. Англ. яз.' },
      { time: '12:50 — 13:30', name: '6. Биология' },
      { time: '13:40 — 14:20', name: '7. Алгебра' },
      { time: '14:30 — 15:10', name: '8. Физкультура' }
    ],
    Thu: [
      { time: '08:30 — 09:10', name: '1. История' },
      { time: '09:20 — 10:00', name: '2. Литература' },
      { time: '10:10 — 10:50', name: '3. Химия' },
      { time: '11:00 — 11:40', name: '4. Физкультура' },
      { time: '11:55 — 12:35', name: '5. Биология' },
      { time: '12:50 — 13:30', name: '6. Физика' },
      { time: '13:40 — 14:20', name: '7. КВД РМГ' },
      { time: '14:30 — 15:10', name: '8. ОБЗР' }
    ],
    Fri: [
      { time: '09:20 — 10:00', name: '2. География' },
      { time: '10:10 — 10:50', name: '3. Литература' },
      { time: '11:00 — 11:40', name: '4. Обществознание' },
      { time: '11:55 — 12:35', name: '5. ТВиС' },
      { time: '12:50 — 13:30', name: '6. Литература' },
      { time: '13:40 — 14:20', name: '7. Биология' },
      { time: '14:30 — 15:10', name: '8. География ИП' }
    ],
    Sat: []
  },
  hw: []
};

let state = JSON.parse(localStorage.getItem('darkDiaryState_v2')) || defaultState;
const save = () => localStorage.setItem('darkDiaryState_v2', JSON.stringify(state));

function calcNeeded(grades, target) {
  const sum = grades.reduce((a, b) => a + b, 0);
  if (sum / grades.length >= target) return 'Цель достигнута ✓';
  const n = Math.ceil((target * grades.length - sum) / (5 - target));
  return 'До ' + target.toFixed(2) + ' нужно пятёрок: ' + n;
}

function renderGrades() {
  const list = document.getElementById('subjectsList');
  list.innerHTML = '';
  let tSum = 0, tCnt = 0;
  state.subjects.forEach((s, idx) => {
    const sum = s.grades.reduce((a, b) => a + b, 0);
    const avg = s.grades.length ? sum / s.grades.length : 0;
    tSum += sum; tCnt += s.grades.length;
    let hint = 'Добавь оценки';
    if (s.grades.length) hint = avg < 3.5 ? calcNeeded(s.grades, 3.5) : (avg < 4.5 ? calcNeeded(s.grades, 4.5) : 'Идёт на 5 (≥ 4.50)');
    const card = document.createElement('div');
    card.className = 'glass-card';
    card.innerHTML = `<div class="subject-header"><div class="subject-name">${s.name}</div><div class="subject-avg">${avg ? avg.toFixed(2) : '—'}</div></div><div class="grades-row"></div><div class="add-grade-bar"><div class="calc-hint">${hint}</div><div class="mini-btns"></div></div>`;
    card.querySelector('.subject-name').onclick = () => { if (confirm('Удалить предмет?')) { state.subjects.splice(idx, 1); save(); renderGrades(); } };
    const row = card.querySelector('.grades-row');
    if (!s.grades.length) row.innerHTML = '<span class="empty-msg">Оценок пока нет</span>';
    s.grades.forEach((g, gi) => {
      const p = document.createElement('div');
      p.className = 'grade-pill g' + g; p.textContent = g;
      p.onclick = () => { state.subjects[idx].grades.splice(gi, 1); save(); renderGrades(); };
      row.appendChild(p);
    });
    const btns = card.querySelector('.mini-btns');
    [5, 4, 3, 2].forEach(v => {
      const b = document.createElement('button');
      b.className = 'mini-btn'; b.textContent = '+' + v;
      b.onclick = () => { state.subjects[idx].grades.push(v); save(); renderGrades(); };
      btns.appendChild(b);
    });
    list.appendChild(card);
  });
  document.getElementById('overallAvg').textContent = tCnt ? (tSum / tCnt).toFixed(2) : '0.00';
}

function renderSchedule() {
  const day = document.getElementById('daySelect').value;
  const box = document.getElementById('scheduleList');
  const items = state.schedule[day] || [];
  box.innerHTML = items.length ? '' : '<div class="empty-msg">На этот день уроки не добавлены</div>';
  items.forEach((it, i) => {
    const r = document.createElement('div');
    r.className = 'schedule-row';
    r.innerHTML = `<div>${it.name}</div><div class="time-tag">${it.time}</div>`;
    r.onclick = () => { if (confirm('Удалить урок?')) { items.splice(i, 1); save(); renderSchedule(); } };
    box.appendChild(r);
  });
}

function renderHw() {
  const box = document.getElementById('hwList');
  box.innerHTML = state.hw.length ? '' : '<div class="empty-msg">Заданий пока нет</div>';
  state.hw.forEach((it, idx) => {
    const r = document.createElement('div');
    r.className = 'hw-item';
    r.innerHTML = `<div style="cursor:pointer;flex:1"><div class="${it.done ? 'hw-done' : ''}">${it.text}</div><div style="font-size:12px;color:var(--muted)">${it.date}</div></div><button class="mini-btn" style="margin-left:10px">✕</button>`;
    r.firstChild.onclick = () => { state.hw[idx].done = !state.hw[idx].done; save(); renderHw(); };
    r.lastChild.onclick = () => { state.hw.splice(idx, 1); save(); renderHw(); };
    box.appendChild(r);
  });
}

function renderStats() {
  const box = document.getElementById('chartsContainer');
  box.innerHTML = state.subjects.length ? '' : '<div class="empty-msg">Нет предметов</div>';
  state.subjects.forEach(s => {
    const avg = s.grades.length ? s.grades.reduce((a, b) => a + b, 0) / s.grades.length : 0;
    box.innerHTML += `<div class="chart-bar-wrap"><div class="chart-label"><span>${s.name}</span><b>${avg.toFixed(2)}</b></div><div class="chart-track"><div class="chart-fill" style="width:${(avg / 5) * 100}%"></div></div></div>`;
  });
}

document.getElementById('btnAddSubj').onclick = () => { const n = prompt('Название предмета:'); if (n && n.trim()) { state.subjects.push({ uid: Date.now(), name: n.trim(), grades: [] }); save(); renderGrades(); } };
document.getElementById('daySelect').onchange = renderSchedule;
document.getElementById('btnAddLesson').onclick = () => { const d = document.getElementById('daySelect').value, n = prompt('Урок:'); if (!n) return; const t = prompt('Время:', '08:30 — 09:10') || ''; state.schedule[d].push({ name: n.trim(), time: t.trim() }); save(); renderSchedule(); };
document.getElementById('btnAddHw').onclick = () => { const t = document.getElementById('hwInput').value.trim(), d = document.getElementById('hwDate').value.trim() || 'Без срока'; if (!t) return; state.hw.unshift({ uid: Date.now(), text: t, date: d, done: false }); document.getElementById('hwInput').value = ''; document.getElementById('hwDate').value = ''; save(); renderHw(); };

document.querySelectorAll('.nav-item').forEach(el => {
  el.onclick = () => {
    document.querySelectorAll('.tab, .nav-item').forEach(x => x.classList.remove('active'));
    const id = el.dataset.tab;
    document.getElementById('tab-' + id).classList.add('active');
    el.classList.add('active');
    document.getElementById('pageTitle').textContent = el.dataset.title;
    if (id === 'stats') renderStats();
    if (id === 'schedule') renderSchedule();
    if (id === 'hw') renderHw();
  };
});

renderGrades();

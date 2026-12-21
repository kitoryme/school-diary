if (window.Telegram && window.Telegram.WebApp) {
  const tg = window.Telegram.WebApp;
  tg.expand();
  tg.setHeaderColor('#0a0a0c');
  tg.setBackgroundColor('#0a0a0c');
}

const defaultState = {
  subjects: [
    { uid: 1, name: 'Алгебра', grades: [5, 4, 4, 5] },
    { uid: 2, name: 'Русский язык', grades: [4, 4, 5] },
    { uid: 3, name: 'Физика', grades: [5, 5, 4] }
  ],
  schedule: {
    Mon: [{ time: '08:30 - 09:15', name: 'Разговоры о важном' }, { time: '09:25 - 10:10', name: 'Алгебра' }],
    Tue: [], Wed: [], Thu: [], Fri: [], Sat: []
  },
  hw: [{ uid: 1, text: 'Физика: §12, задачи 1-3', date: 'На вторник', done: false }]
};

let state = JSON.parse(localStorage.getItem('darkDiaryState')) || defaultState;
const save = () => localStorage.setItem('darkDiaryState', JSON.stringify(state));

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
    r.innerHTML = `<div>${i + 1}. ${it.name}</div><div class="time-tag">${it.time}</div>`;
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
document.getElementById('btnAddLesson').onclick = () => { const d = document.getElementById('daySelect').value, n = prompt('Урок:'); if (!n) return; const t = prompt('Время:', '08:30 - 09:15') || ''; state.schedule[d].push({ name: n.trim(), time: t.trim() }); save(); renderSchedule(); };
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

/* ===================================================
   Life Dashboard — Vanilla JS
   =================================================== */

// ── Storage helpers ──────────────────────────────────
const store = {
  get: (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  },
  set: (key, val) => localStorage.setItem(key, JSON.stringify(val)),
};

// ── DOM refs ─────────────────────────────────────────
const $ = id => document.getElementById(id);

const clockEl       = $('clock');
const dateEl        = $('date-display');
const greetingEl    = $('greeting-text');
const nameInput     = $('name-input');
const saveNameBtn   = $('save-name-btn');

const timerDisplay  = $('timer-display');
const timerStart    = $('timer-start');
const timerStop     = $('timer-stop');
const timerReset    = $('timer-reset');

const taskInput     = $('task-input');
const addTaskBtn    = $('add-task-btn');
const taskError     = $('task-error');
const taskList      = $('task-list');

const linkLabel     = $('link-label');
const linkUrl       = $('link-url');
const addLinkBtn    = $('add-link-btn');
const linksContainer = $('links-container');

const themeToggle   = $('theme-toggle');

// ═══════════════════════════════════════════════════
// 1. GREETING & CLOCK
// ═══════════════════════════════════════════════════
const DAYS  = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const MONTHS = ['Januari','Februari','Maret','April','Mei','Juni',
                'Juli','Agustus','September','Oktober','November','Desember'];

function getGreetingWord(hour) {
  if (hour >= 5  && hour < 12) return 'Good Morning';
  if (hour >= 12 && hour < 18) return 'Good Afternoon';
  return 'Good Evening';
}

function updateClock() {
  const now  = new Date();
  const h    = String(now.getHours()).padStart(2, '0');
  const m    = String(now.getMinutes()).padStart(2, '0');
  const s    = String(now.getSeconds()).padStart(2, '0');

  clockEl.textContent = `${h}:${m}`;

  const day   = DAYS[now.getDay()];
  const date  = now.getDate();
  const month = MONTHS[now.getMonth()];
  const year  = now.getFullYear();
  dateEl.textContent = `${day}, ${date} ${month} ${year}`;

  const name = store.get('userName', '');
  const word = getGreetingWord(now.getHours());
  greetingEl.textContent = name ? `${word}, ${name}!` : `${word}!`;
}

function initGreeting() {
  const saved = store.get('userName', '');
  if (saved) nameInput.value = saved;
  updateClock();
  setInterval(updateClock, 1000);
}

saveNameBtn.addEventListener('click', () => {
  const name = nameInput.value.trim();
  store.set('userName', name);
  updateClock();
});

nameInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') saveNameBtn.click();
});

// ═══════════════════════════════════════════════════
// 2. FOCUS TIMER
// ═══════════════════════════════════════════════════
const TIMER_SECONDS = 25 * 60;
let timerRemaining = TIMER_SECONDS;
let timerInterval  = null;

function formatTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function renderTimer() {
  timerDisplay.textContent = formatTime(timerRemaining);
}

function timerTick() {
  timerRemaining--;
  renderTimer();
  if (timerRemaining <= 0) {
    clearInterval(timerInterval);
    timerInterval = null;
    timerStart.disabled = false;
    timerDisplay.classList.add('timer-done');
    setTimeout(() => timerDisplay.classList.remove('timer-done'), 3000);
  }
}

timerStart.addEventListener('click', () => {
  if (timerInterval) return;
  if (timerRemaining <= 0) return;
  timerStart.disabled = true;
  timerInterval = setInterval(timerTick, 1000);
});

timerStop.addEventListener('click', () => {
  if (!timerInterval) return;
  clearInterval(timerInterval);
  timerInterval = null;
  timerStart.disabled = false;
});

timerReset.addEventListener('click', () => {
  clearInterval(timerInterval);
  timerInterval = null;
  timerRemaining = TIMER_SECONDS;
  timerStart.disabled = false;
  timerDisplay.classList.remove('timer-done');
  renderTimer();
});

// ═══════════════════════════════════════════════════
// 3. TO-DO LIST
// ═══════════════════════════════════════════════════
let tasks = store.get('tasks', []); // [{id, name, done}]

function saveTasks() { store.set('tasks', tasks); }

function isDuplicate(name, excludeId = null) {
  return tasks.some(t =>
    t.name.toLowerCase() === name.toLowerCase() && t.id !== excludeId
  );
}

function showTaskError(msg) {
  taskError.textContent = msg;
  setTimeout(() => { taskError.textContent = ''; }, 3000);
}

function createTaskEl(task) {
  const li = document.createElement('li');
  li.className = 'task-item' + (task.done ? ' done' : '');
  li.dataset.id = task.id;

  // Check button
  const check = document.createElement('button');
  check.className = 'task-check';
  check.setAttribute('aria-label', 'Toggle selesai');
  check.textContent = task.done ? '✓' : '';
  check.addEventListener('click', () => toggleTask(task.id));

  // Name span
  const nameSpan = document.createElement('span');
  nameSpan.className = 'task-name';
  nameSpan.textContent = task.name;

  // Actions
  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const editBtn = document.createElement('button');
  editBtn.className = 'btn-edit';
  editBtn.textContent = '✏️';
  editBtn.setAttribute('aria-label', 'Edit tugas');
  editBtn.addEventListener('click', () => startEdit(task.id, li, nameSpan, actions));

  const delBtn = document.createElement('button');
  delBtn.className = 'btn-delete';
  delBtn.textContent = '🗑';
  delBtn.setAttribute('aria-label', 'Hapus tugas');
  delBtn.addEventListener('click', () => deleteTask(task.id));

  actions.append(editBtn, delBtn);
  li.append(check, nameSpan, actions);
  return li;
}

function startEdit(id, li, nameSpan, actions) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'task-edit-input';
  input.value = task.name;
  input.maxLength = 100;

  const confirm = document.createElement('button');
  confirm.className = 'btn-confirm';
  confirm.textContent = '✓';
  confirm.setAttribute('aria-label', 'Konfirmasi edit');

  const cancel = document.createElement('button');
  cancel.className = 'btn-cancel';
  cancel.textContent = '✕';
  cancel.setAttribute('aria-label', 'Batal edit');

  const saveEdit = () => {
    const newName = input.value.trim();
    if (!newName) return;
    if (isDuplicate(newName, id)) {
      input.style.borderColor = 'var(--danger)';
      return;
    }
    task.name = newName;
    saveTasks();
    renderTasks();
  };

  confirm.addEventListener('click', saveEdit);
  cancel.addEventListener('click', renderTasks);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') saveEdit();
    if (e.key === 'Escape') renderTasks();
  });

  nameSpan.replaceWith(input);
  actions.innerHTML = '';
  actions.append(confirm, cancel);
  input.focus();
  input.select();
}

function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  task.done = !task.done;
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
}

function renderTasks() {
  taskList.innerHTML = '';
  tasks.forEach(t => taskList.appendChild(createTaskEl(t)));
}

function addTask() {
  const name = taskInput.value.trim();
  if (!name) return;
  if (isDuplicate(name)) {
    showTaskError('Tugas dengan nama ini sudah ada.');
    return;
  }
  tasks.push({ id: Date.now().toString(), name, done: false });
  saveTasks();
  renderTasks();
  taskInput.value = '';
  taskInput.focus();
}

addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', e => { if (e.key === 'Enter') addTask(); });

// ═══════════════════════════════════════════════════
// 4. QUICK LINKS
// ═══════════════════════════════════════════════════
let links = store.get('quickLinks', []); // [{id, label, url}]

function saveLinks() { store.set('quickLinks', links); }

function renderLinks() {
  linksContainer.innerHTML = '';
  links.forEach(link => {
    const chip = document.createElement('div');
    chip.className = 'link-chip';

    const a = document.createElement('a');
    a.href = link.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = link.label;

    const del = document.createElement('button');
    del.className = 'del-link';
    del.textContent = '×';
    del.setAttribute('aria-label', `Hapus ${link.label}`);
    del.addEventListener('click', () => {
      links = links.filter(l => l.id !== link.id);
      saveLinks();
      renderLinks();
    });

    chip.append(a, del);
    linksContainer.appendChild(chip);
  });
}

function addLink() {
  const label = linkLabel.value.trim();
  const url   = linkUrl.value.trim();
  if (!label || !url) return;

  // Basic URL validation
  try { new URL(url); } catch { linkUrl.style.borderColor = 'var(--danger)'; return; }
  linkUrl.style.borderColor = '';

  links.push({ id: Date.now().toString(), label, url });
  saveLinks();
  renderLinks();
  linkLabel.value = '';
  linkUrl.value = '';
  linkLabel.focus();
}

addLinkBtn.addEventListener('click', addLink);
linkUrl.addEventListener('keydown', e => { if (e.key === 'Enter') addLink(); });

// ═══════════════════════════════════════════════════
// 5. LIGHT / DARK THEME
// ═══════════════════════════════════════════════════
function applyTheme(dark) {
  document.body.classList.toggle('dark', dark);
  themeToggle.textContent = dark ? '☀️' : '🌙';
}

themeToggle.addEventListener('click', () => {
  const isDark = !document.body.classList.contains('dark');
  store.set('theme', isDark ? 'dark' : 'light');
  applyTheme(isDark);
});

function initTheme() {
  const saved = store.get('theme', 'light');
  applyTheme(saved === 'dark');
}

// ═══════════════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════════════
initTheme();
initGreeting();
renderTasks();
renderLinks();

/* ============================================================
   APLIKACJA: nawigacja działów, lekcje, quiz, kroki, motyw
   ============================================================ */
const $ = id => document.getElementById(id);
let topic = 0, level = 1, cur, sel, done, shown, good = 0, total = 0, streak = 0;
let labCleanup = null;

const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---------- nawigacja: wszystkie tematy w jednej sekcji ---------- */
function renderNav() {
  const box = $('topics');
  box.innerHTML = '';
  TOPICS.forEach((t, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'nav-btn' + (i === topic ? ' on' : '');
    b.textContent = t.name;
    if (i === topic) b.setAttribute('aria-current', 'page');
    b.addEventListener('click', () => {
      selectTopic(i);
      const anchor = t.lesson ? $('lesson') : $('practice');
      const top = anchor.getBoundingClientRect().top;
      if (window.scrollY > 0 || top < 0) anchor.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    });
    box.appendChild(b);
  });
}

function renderLevels() {
  const box = $('levels');
  box.innerHTML = '';
  ['Łatwy', 'Średni', 'Trudny'].forEach((name, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = name;
    b.className = 'level-btn' + (i === level - 1 ? ' on' : '');
    b.setAttribute('aria-pressed', i === level - 1 ? 'true' : 'false');
    b.addEventListener('click', () => {
      level = i + 1;
      renderLevels();
      question();
    });
    box.appendChild(b);
  });
}

/* ---------- lekcja: tytuł, krótki lead i laboratorium ---------- */
function mountLesson(t) {
  const host = $('lab');
  if (labCleanup) {
    try { labCleanup(); } catch (e) { /* ignore */ }
    labCleanup = null;
  }
  host.innerHTML = '';
  if (!t.lesson) {
    $('lesson').hidden = true;
    return;
  }
  $('lesson').hidden = false;
  $('lessonTitle').textContent = t.name;
  $('lessonLead').innerHTML = t.lesson.lead || '';
  const build = LABS[t.lesson.lab];
  labCleanup = build ? (build(host) || null) : null;
}

function selectTopic(i, opts = {}) {
  topic = i;
  const t = TOPICS[i];
  if (opts.keepHash !== true) {
    const h = '#' + t.id;
    if (location.hash !== h) {
      try { history.replaceState(null, '', h); } catch (e) { location.hash = h; }
    }
  }
  renderNav();
  mountLesson(t);
  $('practiceTitle').textContent = 'Ćwiczenia: ' + t.name;
  question();
}

/* ---------- quiz i kroki rozwiązania ---------- */
function score() {
  $('score').textContent = `Dobrze: ${good} z ${total}. Seria: ${streak}.`;
}

function plainText(html) {
  return String(html)
    .replace(/<span class="f"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, '$1/$2')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&[a-z]+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function updateStepControls() {
  const count = cur ? cur.steps.length : 0;
  const allShown = shown >= count;
  $('stepCount').textContent = `${shown} z ${count} ${count === 1 ? 'kroku' : 'kroków'}`;
  $('one').disabled = allShown;
  $('one').textContent = allShown ? 'Wszystkie kroki pokazane' : shown === 0 ? 'Pokaż kolejny krok' : 'Następny krok';
  $('all').disabled = allShown;
  $('all').hidden = allShown || count <= 1;
  $('stepsEmpty').hidden = shown > 0 || count === 0;
}

function question() {
  cur = TOPICS[topic].make(level);
  sel = null; done = false; shown = 0;
  $('q').innerHTML = cur.q;
  $('sol').innerHTML = '';
  $('msg').textContent = '';
  $('check').disabled = true;
  $('check').hidden = false;
  $('next').textContent = 'Pomiń';
  updateStepControls();

  const box = $('opts');
  box.innerHTML = '';
  const widest = Math.max(...cur.opts.map(o => plainText(o).length));
  box.className = 'opts' + (widest >= 10 ? ' wide' : '');
  shuffle(cur.opts.map((h, i) => ({ h, ok: i == 0 }))).forEach(o => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = o.h;
    b.dataset.ok = o.ok ? '1' : '';
    b.onclick = () => {
      if (done) return;
      sel = b;
      [...box.children].forEach(c => c.classList.toggle('sel', c == b));
      $('check').disabled = false;
    };
    box.appendChild(b);
  });
}

function step() {
  const s = cur.steps[shown];
  if (!s) return;
  shown++;
  $('sol').insertAdjacentHTML('beforeend', `<li class="step"><small>${s.note}</small><div class="m">${s.m}</div>${s.pic || ''}</li>`);
  updateStepControls();
}

$('check').onclick = () => {
  if (!sel || done) return;
  done = true;
  total++;
  const ok = !!sel.dataset.ok;
  if (ok) { good++; streak++; } else streak = 0;
  [...$('opts').children].forEach(b => {
    b.classList.remove('sel');
    if (b.dataset.ok) b.classList.add('good');
    else if (b == sel) b.classList.add('wrong');
  });
  $('msg').textContent = ok ? '✓ Dobrze! Prześledź rozwiązanie krok po kroku.' : '✗ Jeszcze nie. Odsłoń kolejne kroki i sprawdź, gdzie jest błąd.';
  $('check').hidden = true;
  $('next').textContent = 'Następne pytanie';
  score();
  if (shown === 0) step();
  else updateStepControls();
};
$('next').onclick = question;
$('one').onclick = step;
$('all').onclick = () => { while (shown < cur.steps.length) step(); };

/* ---------- motyw jasny / ciemny ---------- */
const themeBtn = $('themeToggle');
function effectiveDark() {
  const t = document.documentElement.dataset.theme;
  if (t === 'dark') return true;
  if (t === 'light') return false;
  return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
}
function paintThemeButton() {
  const dark = effectiveDark();
  themeBtn.innerHTML = `<span aria-hidden="true">${dark ? '☀️' : '🌙'}</span>`;
  themeBtn.setAttribute('aria-label', dark ? 'Włącz jasny motyw' : 'Włącz ciemny motyw');
  themeBtn.title = dark ? 'Jasny motyw' : 'Ciemny motyw';
}
try {
  const saved = localStorage.getItem('zeszyt-theme');
  if (saved === 'dark' || saved === 'light') document.documentElement.dataset.theme = saved;
} catch (e) { /* localStorage może być niedostępny */ }
themeBtn.addEventListener('click', () => {
  const next = effectiveDark() ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('zeszyt-theme', next); } catch (e) { /* ignore */ }
  paintThemeButton();
});
if (window.matchMedia) {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  if (mq.addEventListener) mq.addEventListener('change', paintThemeButton);
}
paintThemeButton();

/* ---------- start i adresy z #działem (stary #modulo → #modul) ---------- */
const HASH_ALIASES = { modulo: 'modul' };
function topicFromHash() {
  let id = decodeURIComponent(location.hash.replace(/^#/, ''));
  let redirected = false;
  if (HASH_ALIASES[id]) { id = HASH_ALIASES[id]; redirected = true; }
  const idx = TOPICS.findIndex(t => t.id === id);
  return idx >= 0 ? { idx, redirected } : null;
}
window.addEventListener('hashchange', () => {
  const hit = topicFromHash();
  if (!hit) return;
  if (hit.redirected) {
    if (hit.idx !== topic) selectTopic(hit.idx, { keepHash: false });
    else {
      try { history.replaceState(null, '', '#modul'); } catch (e) { location.hash = 'modul'; }
    }
  } else if (hit.idx !== topic) {
    selectTopic(hit.idx, { keepHash: true });
  }
});

renderLevels();
score();
const start = topicFromHash();
selectTopic(start ? start.idx : 0, { keepHash: start ? !start.redirected : false });

/* ============================================================
   INTERAKTYWNE WIZUALIZACJE (laboratoria)
   Każde laboratorium buduje DOM wewnątrz przekazanego kontenera.
   ============================================================ */
const LABS = {};

/* ---------- pomocniki laboratoriów ---------- */
function labTabs(host, tabs) {
  host.innerHTML = '';
  const bar = document.createElement('div');
  bar.className = 'lab-tabs';
  bar.setAttribute('role', 'tablist');
  bar.setAttribute('aria-label', 'Widoki wizualizacji');
  const panel = document.createElement('div');
  panel.className = 'lab-panel';
  panel.setAttribute('role', 'tabpanel');
  let current = 0, cleanup = null;

  function show(i, focus) {
    if (cleanup) { try { cleanup(); } catch (e) { /* ignore */ } cleanup = null; }
    current = i;
    [...bar.children].forEach((b, j) => {
      b.setAttribute('aria-selected', j === i ? 'true' : 'false');
      b.tabIndex = j === i ? 0 : -1;
    });
    const tb = tabs[i];
    panel.setAttribute('aria-labelledby', 'labtab-' + tb.id);
    panel.innerHTML = '';
    cleanup = tb.render(panel) || null;
    if (focus) bar.children[i].focus();
  }

  tabs.forEach((tb, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'labtab-' + tb.id;
    b.setAttribute('role', 'tab');
    b.textContent = tb.label;
    b.onclick = () => show(i, false);
    b.onkeydown = e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const ni = (i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
        show(ni, true);
      }
    };
    bar.appendChild(b);
  });
  host.append(bar, panel);
  show(0, false);
  return () => { if (cleanup) { try { cleanup(); } catch (e) { /* ignore */ } } };
}

function stepsHTML(steps) {
  return '<div class="lsteps">' + steps.map(s =>
    `<div class="lstep"><div class="lm">${s.m}</div>${s.note ? `<small>${s.note}</small>` : ''}</div>`
  ).join('') + '</div>';
}

function pluralPl(n, one, few, many) {
  n = Math.abs(n);
  if (n === 1) return one;
  const d = n % 10, h = n % 100;
  if (d >= 2 && d <= 4 && !(h >= 12 && h <= 14)) return few;
  return many;
}

/* kwadraty k×k jako klocki (do pierwiastków i potęg) */
function miniSquaresHTML(count, k, maxGroups = 24) {
  const groups = Math.min(count, maxGroups);
  const w = Math.min(150, Math.max(22, k * 17));
  let html = '';
  for (let g = 0; g < groups; g++) {
    const cells = '<i></i>'.repeat(k * k);
    html += `<div class="mini-sq" style="grid-template-columns:repeat(${k},1fr);width:${w}px">${cells}</div>`;
  }
  if (count > groups) html += `<span class="mini-more">… i jeszcze ${count - groups}</span>`;
  return html;
}

/* ============================================================
   PROCENTY
   ============================================================ */
LABS.procenty = function (root) {
  return labTabs(root, [
    { id: 'pct-value', label: 'Procent z liczby', render: renderPctValue },
    { id: 'pct-price', label: 'Obniżka i podwyżka', render: renderPctPrice }
  ]);
};

function renderPctValue(panel) {
  panel.innerHTML = `
    <p class="viz-lead"><strong>100 klocków = całość (100%).</strong> Kliknij lub przeciągnij po klockach, aby zmienić procent.</p>
    <div class="pct-grid" id="pctGrid" aria-hidden="true">${Array.from({ length: 100 }, (_, i) => `<div class="pct-cell" data-i="${i}"></div>`).join('')}</div>
    <div class="pct-scale" aria-hidden="true"><span>0%</span><span>100%</span></div>
    <div class="controls">
      <div class="control">
        <label for="pctP">Procent <span class="muted">p</span></label>
        <output id="pctPOut" for="pctP">20%</output>
        <input id="pctP" type="range" min="0" max="100" step="1" value="20">
      </div>
      <div class="control">
        <label for="pctX">Liczba <span class="muted">x</span></label>
        <output id="pctXOut" for="pctX">250</output>
        <input id="pctX" type="range" min="0" max="1000" step="10" value="250">
      </div>
    </div>
    <div class="readout" id="pctOut"></div>`;

  const grid = panel.querySelector('#pctGrid');
  const cells = [...grid.children];
  const pIn = panel.querySelector('#pctP');
  const xIn = panel.querySelector('#pctX');
  const pOut = panel.querySelector('#pctPOut');
  const xOut = panel.querySelector('#pctXOut');
  const out = panel.querySelector('#pctOut');

  function update() {
    const p = +pIn.value, x = +xIn.value;
    cells.forEach((c, i) => c.classList.toggle('fill', i < p));
    const raw = p * x / 100;
    const y = roundDp(raw, 2);
    const exact = Math.abs(raw - y) < 1e-9;
    pOut.textContent = p + '%';
    xOut.textContent = String(x);
    const frac = p > 0 && p < 100 ? fracPair(p, 100) : null;
    let small;
    if (frac && frac[1] <= 20) {
      const div = x / frac[1];
      const calc = frac[0] === 1
        ? `${x} : ${frac[1]} = ${fmtPl(div, 2)}`
        : `(${x} : ${frac[1]}) · ${frac[0]} = ${fmtPl(div, 2)} · ${frac[0]} = ${fmtPl(div * frac[0], 2)}`;
      small = `${p}% = ${fracHTML(frac[0], frac[1])}, więc liczymy: ${calc}${exact ? '' : ' ≈ ' + fmtPl(y)}.<br>Zamalowano ${p} z 100 klocków, czyli ${p}% całości.`;
    } else {
      small = `Zamalowano ${p} z 100 klocków, czyli ${p}% całości. Każdy klocek to 1%, czyli ${fmtPl(x / 100, 2)}.<br>
      ${p}% · ${x} = ${p}/100 · ${x} = ${fmtPl(raw, 4)}${exact ? '' : ` ≈ ${fmtPl(y)}`}`;
    }
    out.innerHTML = `<div class="big">${p}% z ${x} = ${exact ? '' : '≈ '}${fmtPl(y)}</div><span class="small">${small}</span>`;
  }

  let dragging = false;
  const cellFromEvent = e => {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    return el && el.closest ? el.closest('.pct-cell') : null;
  };
  const onDown = e => {
    const c = e.target.closest('.pct-cell');
    if (!c) return;
    if (e.pointerType === 'mouse') { dragging = true; e.preventDefault(); }
    pIn.value = +c.dataset.i + 1;
    update();
  };
  const onMove = e => {
    if (!dragging) return;
    const c = cellFromEvent(e);
    if (c && grid.contains(c)) { pIn.value = +c.dataset.i + 1; update(); }
  };
  const onUp = () => { dragging = false; };
  grid.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  pIn.addEventListener('input', update);
  xIn.addEventListener('input', update);
  update();
  return () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
  };
}

function renderPctPrice(panel) {
  panel.innerHTML = `
    <p class="viz-lead"><strong>Cena przed i po zmianie.</strong> Wybierz obniżkę lub podwyżkę i ustaw suwaki.</p>
    <div class="seg" role="group" aria-label="Rodzaj zmiany ceny">
      <button type="button" data-dir="down" aria-pressed="true">Obniżka</button>
      <button type="button" data-dir="up" aria-pressed="false">Podwyżka</button>
    </div>
    <div class="price-bars">
      <div class="pbar"><span>Przed</span><div class="track"><div class="fill" id="pctBarOld"></div></div><span id="pctOldVal" class="pbar-val">200 zł</span></div>
      <div class="pbar after"><span>Po</span><div class="track"><div class="fill" id="pctBarNew"></div></div><span id="pctNewVal" class="pbar-val">160 zł</span></div>
    </div>
    <div class="controls">
      <div class="control">
        <label for="pctPrice">Cena początkowa</label>
        <output id="pctPriceOut" for="pctPrice">200 zł</output>
        <input id="pctPrice" type="range" min="20" max="1000" step="10" value="200">
      </div>
      <div class="control">
        <label for="pctChange">Zmiana ceny</label>
        <output id="pctChangeOut" for="pctChange">20%</output>
        <input id="pctChange" type="range" min="0" max="100" step="1" value="20">
      </div>
    </div>
    <div class="readout" id="pctPriceReadout"></div>`;

  let dir = 'down';
  const dirBtns = [...panel.querySelectorAll('[data-dir]')];
  const priceIn = panel.querySelector('#pctPrice');
  const pIn = panel.querySelector('#pctChange');
  const priceOut = panel.querySelector('#pctPriceOut');
  const pOut = panel.querySelector('#pctChangeOut');
  const barOld = panel.querySelector('#pctBarOld');
  const barNew = panel.querySelector('#pctBarNew');
  const oldVal = panel.querySelector('#pctOldVal');
  const newVal = panel.querySelector('#pctNewVal');
  const out = panel.querySelector('#pctPriceReadout');

  function update() {
    const price = +priceIn.value, p = +pIn.value;
    const change = roundDp(price * p / 100, 2);
    const now = roundDp(price + (dir === 'up' ? 1 : -1) * change, 2);
    const max = Math.max(price, now, 1);
    barOld.style.width = (price / max * 100) + '%';
    barNew.style.width = (now / max * 100) + '%';
    oldVal.textContent = fmtPl(price) + ' zł';
    newVal.textContent = fmtPl(now) + ' zł';
    priceOut.textContent = price + ' zł';
    pOut.textContent = p + '%';
    const sign = dir === 'up' ? '+' : '−';
    const pctAfter = dir === 'up' ? 100 + p : 100 - p;
    out.innerHTML = `<div class="big">${p}% z ${price} zł = ${fmtPl(change)} zł</div>
      <span class="small">${dir === 'up' ? 'Podwyżka' : 'Obniżka'}: ${price} zł ${sign} ${fmtPl(change)} zł = ${fmtPl(now)} zł.
      Nowa cena to ${pctAfter}% dawnej ceny.${p === 0 ? ' Przy 0% cena się nie zmienia.' : ''}</span>`;
  }

  dirBtns.forEach(b => {
    b.addEventListener('click', () => {
      dir = b.dataset.dir;
      dirBtns.forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      update();
    });
  });
  priceIn.addEventListener('input', update);
  pIn.addEventListener('input', update);
  update();
}

/* ============================================================
   PIERWIASTKI
   ============================================================ */
LABS.pierwiastki = function (root) {
  return labTabs(root, [
    { id: 'root-square', label: 'Kwadrat i pole', render: renderRootSquare },
    { id: 'root-line', label: 'Pierwiastek na osi', render: renderRootLine },
    { id: 'root-simplify', label: 'Upraszczanie', render: renderRootSimplify }
  ]);
};

function renderRootSquare(panel) {
  panel.innerHTML = `
    <div class="seg" role="group" aria-label="Tryb wizualizacji">
      <button type="button" data-mode="side" aria-pressed="true">Bok → pole</button>
      <button type="button" data-mode="area" aria-pressed="false">Pole → bok</button>
    </div>
    <div class="viz-center"><svg id="rootSqSvg" class="viz-svg" viewBox="0 0 280 280" role="img" aria-label=""></svg></div>
    <div class="controls">
      <div class="control" id="rootSideCtl">
        <label for="rootSide">Bok kwadratu <span class="muted">n</span></label>
        <output id="rootSideOut" for="rootSide">5</output>
        <input id="rootSide" type="range" min="1" max="15" step="1" value="5">
      </div>
      <div class="control" id="rootAreaCtl" hidden>
        <label for="rootArea">Pole kwadratu <span class="muted">P</span></label>
        <output id="rootAreaOut" for="rootArea">50</output>
        <input id="rootArea" type="range" min="0" max="225" step="1" value="50">
      </div>
    </div>
    <div class="readout" id="rootSqOut"></div>`;

  let mode = 'side';
  const modeBtns = [...panel.querySelectorAll('[data-mode]')];
  const sideCtl = panel.querySelector('#rootSideCtl');
  const areaCtl = panel.querySelector('#rootAreaCtl');
  const sideIn = panel.querySelector('#rootSide');
  const areaIn = panel.querySelector('#rootArea');
  const sideOut = panel.querySelector('#rootSideOut');
  const areaOut = panel.querySelector('#rootAreaOut');
  const out = panel.querySelector('#rootSqOut');
  const svg = panel.querySelector('#rootSqSvg');
  const U = 16, N = 15, ORIG = 20;

  function drawSquare(side, label) {
    let grid = '';
    for (let i = 0; i <= N; i++) {
      const p = ORIG + i * U;
      grid += `<line x1="${ORIG}" y1="${p}" x2="${ORIG + N * U}" y2="${p}"/><line x1="${p}" y1="${ORIG}" x2="${p}" y2="${ORIG + N * U}"/>`;
    }
    let shape = '';
    const s = Math.max(0, Math.min(N, side));
    if (s > 0) {
      // w trybie "bok" wyrównujemy do siatki jednostkowej, w trybie "pole" centrujemy
      const offU = mode === 'side' ? Math.floor((N - s) / 2) : (N - s) / 2;
      const x = ORIG + offU * U, y = ORIG + offU * U, w = s * U;
      shape += `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${w.toFixed(2)}" fill="var(--c1-soft)" stroke="none"/>`;
      let inner = '';
      for (let i = 1; i < s; i++) {
        const p = x + i * U;
        inner += `<line x1="${p.toFixed(2)}" y1="${y.toFixed(2)}" x2="${p.toFixed(2)}" y2="${(y + w).toFixed(2)}"/><line x1="${x.toFixed(2)}" y1="${p.toFixed(2)}" x2="${(x + w).toFixed(2)}" y2="${p.toFixed(2)}"/>`;
      }
      shape += `<g stroke="var(--c1)" stroke-opacity=".4" stroke-width="1">${inner}</g>`;
      shape += `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${w.toFixed(2)}" fill="none" stroke="var(--c1)" stroke-width="3" rx="2"/>`;
    }
    svg.innerHTML = `<rect x="${ORIG}" y="${ORIG}" width="${N * U}" height="${N * U}" fill="var(--bg)" rx="4"/><g stroke="var(--grid)" stroke-width="1">${grid}</g>${shape}`;
    svg.setAttribute('aria-label', label);
  }

  function update() {
    if (mode === 'side') {
      const n = +sideIn.value, P = n * n;
      sideOut.textContent = String(n);
      drawSquare(n, `Kwadrat o boku ${n} i polu ${P}.`);
      out.innerHTML = `<div class="big">bok = ${n} → pole = ${n}<sup>2</sup> = ${P}</div>
        <span class="small">Pole kwadratu to bok · bok. Odwrotnie: jeśli znasz pole, bok to pierwiastek: √${P} = ${n}.</span>`;
    } else {
      const P = +areaIn.value;
      areaOut.textContent = String(P);
      const side = Math.sqrt(P);
      const rounded = roundDp(side, 2);
      const perfect = Number.isInteger(side);
      drawSquare(side, P === 0 ? 'Kwadrat o polu 0 — bok 0.' : `Kwadrat o polu ${P} i boku ${fmtPl(side, 2)}.`);
      if (P === 0) {
        out.innerHTML = `<div class="big">pole = 0 → bok = √0 = 0</div><span class="small">Kwadrat o polu 0 ma bok długości 0 (kwadrat zdegenerowany).</span>`;
      } else if (perfect) {
        out.innerHTML = `<div class="big">pole = ${P} → bok = √${P} = ${side}</div>
          <span class="small">Bo ${side}² = ${P}. Pole jest kwadratem liczby całkowitej.</span>`;
      } else {
        const lo = Math.floor(side), hi = lo + 1;
        const sign = Math.abs(side - rounded) < 1e-9 ? '=' : '≈';
        out.innerHTML = `<div class="big">pole = ${P} → bok = √${P} ${sign} ${fmtPl(side, 2)}</div>
          <span class="small">${lo}² = ${lo * lo} &lt; ${P} &lt; ${hi * hi} = ${hi}², więc ${lo} &lt; √${P} &lt; ${hi}. Bok leży między ${lo} a ${hi}.</span>`;
      }
    }
  }

  modeBtns.forEach(b => {
    b.addEventListener('click', () => {
      mode = b.dataset.mode;
      modeBtns.forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      sideCtl.hidden = mode !== 'side';
      areaCtl.hidden = mode !== 'area';
      update();
    });
  });
  sideIn.addEventListener('input', update);
  areaIn.addEventListener('input', update);
  update();
}

function renderRootLine(panel) {
  panel.innerHTML = `
    <p class="viz-lead"><strong>Gdzie na osi leży √n?</strong> Przesuń suwak i zobacz, między którymi liczbami całkowitymi jest pierwiastek.</p>
    <div class="viz-center"><svg id="rootLineSvg" class="viz-svg" viewBox="0 0 400 140" role="img" aria-label=""></svg></div>
    <div class="controls">
      <div class="control">
        <label for="rootN">Liczba pod pierwiastkiem <span class="muted">n</span></label>
        <output id="rootNOut" for="rootN">30</output>
        <input id="rootN" type="range" min="1" max="50" step="1" value="30">
      </div>
    </div>
    <div class="readout" id="rootLineOut"></div>`;

  const nIn = panel.querySelector('#rootN');
  const nOut = panel.querySelector('#rootNOut');
  const svg = panel.querySelector('#rootLineSvg');
  const out = panel.querySelector('#rootLineOut');

  function update() {
    const n = +nIn.value;
    nOut.textContent = String(n);
    const s = Math.floor(Math.sqrt(n));
    const perfect = s * s === n;
    const lo = Math.max(0, s - 1);
    const maxTick = s + 2;
    const W = 400, padL = 30, padR = 30, y = 92;
    const X = v => padL + (v - lo) / (maxTick - lo) * (W - padL - padR);
    let ticks = '';
    for (let v = lo; v <= maxTick; v++) {
      const x = X(v).toFixed(1);
      ticks += `<line x1="${x}" y1="${y - 9}" x2="${x}" y2="${y + 9}" stroke="var(--ink)" stroke-width="2.5"/>
        <text x="${x}" y="${y + 34}" text-anchor="middle" class="ax-tick">${v}</text>`;
    }
    const exact = Math.sqrt(n);
    const markerX = X(exact).toFixed(1);
    const label = perfect ? `√${n} = ${s}` : `√${n} ≈ ${fmtPl(exact, 2)}`;
    // podświetlenie odcinka między s a s+1 (dla pierwiastków niedoskonałych)
    let band = '';
    if (!perfect) band = `<line x1="${X(s).toFixed(1)}" y1="${y}" x2="${X(s + 1).toFixed(1)}" y2="${y}" stroke="var(--c1)" stroke-opacity=".25" stroke-width="14" stroke-linecap="round"/>`;
    svg.innerHTML = `
      ${band}
      <line x1="${padL - 8}" y1="${y}" x2="${W - padR + 8}" y2="${y}" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>
      ${ticks}
      <line x1="${markerX}" y1="34" x2="${markerX}" y2="${y - 9}" stroke="var(--c1)" stroke-width="1.5" stroke-dasharray="4 4"/>
      <circle cx="${markerX}" cy="${y}" r="8.5" fill="var(--c1)" stroke="var(--card)" stroke-width="2.5"/>
      <text x="${markerX}" y="26" text-anchor="middle" class="root-marker-label">${label}</text>`;
    svg.setAttribute('aria-label', perfect ? `Oś liczbowa: pierwiastek z ${n} równa się ${s}.` : `Oś liczbowa: pierwiastek z ${n} leży między ${s} a ${s + 1}.`);
    if (perfect) {
      out.innerHTML = `<div class="big">√${n} = ${s}</div><span class="small">Bo ${s}² = ${n}. Pierwiastek z kwadratu liczby naturalnej jest liczbą całkowitą.</span>`;
    } else {
      out.innerHTML = `<div class="big">√${n} ≈ ${fmtPl(exact, 2)}</div>
        <span class="small">${s}² = ${s * s} &lt; ${n} &lt; ${(s + 1) * (s + 1)} = ${s + 1}², więc ${s} &lt; √${n} &lt; ${s + 1}. Punkt na osi leży między ${s} a ${s + 1}.</span>`;
    }
  }
  nIn.addEventListener('input', update);
  update();
}

/* ---------- Upraszczanie pierwiastków: czynniki pierwsze i pary ---------- */
function factorize(n) {
  const out = [];
  let x = n;
  for (let p = 2; p * p <= x; p++) {
    while (x % p === 0) { out.push(p); x /= p; }
  }
  if (x > 1) out.push(x);
  return out;
}
const PAIR_PALETTE = [
  { c: 'var(--c1)', s: 'var(--c1-soft)' },
  { c: 'var(--c2)', s: 'var(--c2-soft)' },
  { c: 'var(--c3)', s: 'var(--c3-soft)' }
];
const LEFT_COLOR = { c: 'var(--c5)', s: 'var(--c5-soft)' };

function simplifyModel(n) {
  const factors = factorize(n);
  const counts = new Map();
  factors.forEach(p => counts.set(p, (counts.get(p) || 0) + 1));
  let ci = 0;
  const pairs = [], leftover = [], flat = [];
  for (const [p, c] of [...counts.entries()].sort((a, b) => a[0] - b[0])) {
    const full = Math.floor(c / 2), rem = c % 2;
    let col = null;
    if (full > 0) { col = PAIR_PALETTE[ci % PAIR_PALETTE.length]; ci++; }
    for (let j = 0; j < full; j++) {
      pairs.push({ p, col });
      flat.push({ p, col, pair: true }, { p, col, pair: true });
    }
    for (let j = 0; j < rem; j++) {
      leftover.push(p);
      flat.push({ p, col: LEFT_COLOR, pair: false });
    }
  }
  const k = pairs.reduce((a, pr) => a * pr.p, 1);
  const m = leftover.reduce((a, p) => a * p, 1);
  return { n, factors, pairs, leftover, flat, k, m };
}
function factorTile(p, col, extra = '') {
  return `<span class="factor ${extra}" style="--pc:${col.c};--ps:${col.s}">${p}</span>`;
}
function radHTML(inner, color) {
  return `<span class="rad"${color ? ` style="color:${color}"` : ''}>${inner}</span>`;
}
function spanC(text, col) {
  return `<span class="cf" style="color:${col.c}">${text}</span>`;
}

function renderRootSimplify(panel) {
  const TITLES = ['Rozkład na czynniki pierwsze', 'Grupujemy pary', 'Wyłączamy pary przed pierwiastek', 'Wynik'];
  panel.innerHTML = `
    <p class="viz-lead"><strong>Skąd bierze się liczba przed pierwiastkiem?</strong> Rozłóż liczbę na czynniki pierwsze, połącz je w pary i wyłącz przed znak √.</p>
    <div class="controls">
      <div class="control">
        <label for="simpN">Liczba pod pierwiastkiem <span class="muted">n</span></label>
        <output id="simpNOut" for="simpN">72</output>
        <input id="simpN" type="range" min="2" max="200" step="1" value="72">
      </div>
    </div>
    <div class="simp-stage" id="simpStage" aria-hidden="true"></div>
    <div class="row simp-nav">
      <button type="button" id="simpPrev" class="btn-small">◀ Wstecz</button>
      <button type="button" id="simpNext" class="go btn-small">Dalej ▶</button>
      <span class="simp-count" id="simpCount">Krok 1 z 4</span>
    </div>
    <div class="readout" id="simpOut"></div>`;

  const nIn = panel.querySelector('#simpN');
  const nOut = panel.querySelector('#simpNOut');
  const stage = panel.querySelector('#simpStage');
  const out = panel.querySelector('#simpOut');
  const prevBtn = panel.querySelector('#simpPrev');
  const nextBtn = panel.querySelector('#simpNext');
  const count = panel.querySelector('#simpCount');
  let step = 0;

  function renderStage(m) {
    const n = m.n;
    if (step === 0) {
      const tiles = m.flat.map((f, i) => (i ? '<span class="op-dot">·</span>' : '') + factorTile(f.p, f.col)).join('');
      stage.innerHTML = `<div class="simp-decomp"><span class="simp-num">${n}</span><span class="op-dot">=</span><span class="simp-factors">${tiles}</span></div>`;
      return;
    }
    if (step === 1) {
      const items = [];
      m.pairs.forEach(pr => items.push(`<span class="pair-box" style="--pc:${pr.col.c};--ps:${pr.col.s}">${factorTile(pr.p, pr.col)}${factorTile(pr.p, pr.col)}</span>`));
      m.leftover.forEach(p => items.push(factorTile(p, LEFT_COLOR)));
      stage.innerHTML = `<div class="simp-decomp"><span class="simp-num">${n}</span><span class="op-dot">=</span><span class="simp-factors">${items.join('<span class="op-dot">·</span>')}</span></div>`;
      return;
    }
    if (step === 2) {
      let flows = '';
      m.pairs.forEach(pr => {
        flows += `<div class="extract-flow"><span class="mini-pair">${factorTile(pr.p, pr.col, 'sm')}${factorTile(pr.p, pr.col, 'sm')}</span><span class="flow-arrow">→</span>${factorTile(pr.p, pr.col)}</div>`;
      });
      if (!flows) flows = `<div class="extract-empty">Brak par — nic nie wychodzi przed pierwiastek.</div>`;
      const under = m.leftover.length
        ? `<span class="rad-big">√</span><span class="rad-under-tiles">${m.leftover.map(p => factorTile(p, LEFT_COLOR)).join('')}</span>`
        : `<span class="rad-big">√</span><span class="under-one">1</span><span class="under-empty">nic nie zostaje</span>`;
      stage.innerHTML = `<div class="simp-extract">
        <div class="extract-block"><div class="extract-label">Pary dają czynniki przed pierwiastkiem:</div><div class="extract-flows">${flows}</div></div>
        <div class="extract-block"><div class="extract-label">Pod pierwiastkiem zostaje:</div><div class="rad-under">${under}</div></div>
      </div>`;
      return;
    }
    let main, chain;
    if (m.k === 1) {
      main = radHTML(n);
      chain = '<span class="simp-result-note">Już w najprostszej postaci — żaden czynnik nie tworzy pary.</span>';
    } else if (m.m === 1) {
      main = `${radHTML(n)} = ${m.k}`;
      chain = `${m.pairs.map(pr => spanC(pr.p, pr.col)).join(' · ')} = ${m.k}`;
    } else {
      main = `${radHTML(n)} = ${m.k}${radHTML(m.m, 'var(--c5)')}`;
      chain = `${m.pairs.map(pr => spanC(pr.p, pr.col)).join(' · ')} · ${radHTML(spanC(m.leftover.join('·'), LEFT_COLOR), 'var(--c5)')} = ${m.k}${radHTML(m.m, 'var(--c5)')}`;
    }
    stage.innerHTML = `<div class="simp-result"><div class="simp-result-main">${main}</div><div class="simp-chain">${chain}</div></div>`;
  }

  function renderReadout(m) {
    const n = m.n;
    let big = '', small = '';
    if (step === 0) {
      big = `${n} = ${m.factors.join(' · ')}`;
      small = m.factors.length === 1
        ? `${n} jest liczbą pierwszą — ma tylko jeden czynnik pierwszy. Kolory od razu pokazują, które czynniki połączą się w pary.`
        : `Rozkładamy ${n} na czynniki pierwsze (kolory pokazują, które czynniki połączą się w pary).`;
    } else if (step === 1) {
      const parts = [];
      m.pairs.forEach(pr => parts.push(`(${spanC(pr.p, pr.col)} · ${spanC(pr.p, pr.col)})`));
      m.leftover.forEach(p => parts.push(spanC(p, LEFT_COLOR)));
      big = `${n} = ${parts.join(' · ')}`;
      if (m.pairs.length === 0) {
        small = `Żaden czynnik nie powtarza się dwa razy, więc nie ma pary do wyłączenia.`;
      } else {
        const leftoverNote = m.leftover.length === 0
          ? 'Wszystkie czynniki są w parach.'
          : m.leftover.length === 1
            ? 'Nieużyty czynnik zostaje pod pierwiastkiem.'
            : 'Nieużyte czynniki zostają pod pierwiastkiem.';
        small = `${n} = ${m.factors.join(' · ')}. Identyczne czynniki łączymy w pary: każda para to kwadrat (p·p = p²). ${leftoverNote}`;
      }
    } else if (step === 2) {
      const lhs = [];
      m.pairs.forEach(pr => lhs.push(spanC(`√(${pr.p}·${pr.p})`, pr.col)));
      if (m.leftover.length) lhs.push(spanC(`√${m.leftover.length > 1 ? '(' + m.leftover.join('·') + ')' : m.leftover[0]}`, LEFT_COLOR));
      const rhs = [];
      m.pairs.forEach(pr => rhs.push(spanC(pr.p, pr.col)));
      if (m.leftover.length) rhs.push(`√${spanC(m.leftover.length > 1 ? '(' + m.leftover.join('·') + ')' : m.leftover[0], LEFT_COLOR)}`);
      if (!m.pairs.length) {
        big = `${spanC(`√${n}`, LEFT_COLOR)}`;
        small = `Brak par — pierwiastek jest już w najprostszej postaci.`;
      } else {
        big = `√${n} = ${lhs.join(' · ')} = ${rhs.join(' · ')}`;
        small = `Każda para (p·p) daje jeden czynnik p przed pierwiastkiem: √(p·p) = p. Pod pierwiastkiem zostaje tylko to, co nie ma pary.`;
      }
    } else {
      if (m.k === 1) {
        big = `√${n}`;
        small = `${n} nie ma żadnej pary czynników pierwszych, więc √${n} jest już w najprostszej postaci.`;
      } else if (m.m === 1) {
        big = `√${n} = ${m.k}`;
        small = `Wszystkie czynniki są w parach: ${m.pairs.map(pr => `${pr.p}·${pr.p}`).join(' i ')}. Z każdej pary wychodzi jeden czynnik: ${m.pairs.map(pr => pr.p).join(' · ')} = ${m.k}.`;
      } else {
        big = `√${n} = ${m.k}√${m.m}`;
        const pairTxt = m.pairs.length === 1
          ? `Z pary wychodzi czynnik ${m.pairs[0].p} — to on stoi przed pierwiastkiem.`
          : `Z par wychodzą czynniki ${m.pairs.map(pr => pr.p).join(' · ')} = ${m.k} — to one stoją przed pierwiastkiem.`;
        const leftTxt = m.leftover.length === 1
          ? `Pod pierwiastkiem zostaje ${m.m} (czynnik bez pary).`
          : `Pod pierwiastkiem zostaje ${m.m} — iloczyn ${m.leftover.length} czynników bez pary (${m.leftover.join(' · ')} = ${m.m}).`;
        small = `${pairTxt} ${leftTxt}`;
      }
    }
    out.innerHTML = `<div class="simp-step-title">Krok ${step + 1} z 4 · ${TITLES[step]}</div><div class="big">${big}</div><span class="small">${small}</span>`;
  }

  function update() {
    const n = +nIn.value;
    nOut.textContent = String(n);
    const m = simplifyModel(n);
    renderStage(m);
    renderReadout(m);
    prevBtn.disabled = step === 0;
    nextBtn.disabled = step === 3;
    nextBtn.textContent = step === 3 ? 'Wynik pokazany' : 'Dalej ▶';
    count.textContent = `Krok ${step + 1} z 4`;
  }

  nIn.addEventListener('input', update);
  prevBtn.addEventListener('click', () => { if (step > 0) { step--; update(); } });
  nextBtn.addEventListener('click', () => { if (step < 3) { step++; update(); } });
  update();
}

/* ============================================================
   POTĘGI
   ============================================================ */
LABS.potegi = function (root) {
  return labTabs(root, [
    { id: 'pow-growth', label: 'Wzrost aⁿ', render: renderPowGrowth },
    { id: 'pow-neg', label: 'Ujemny wykładnik', render: renderPowNeg },
    { id: 'pow-frac', label: 'Wykładnik ułamkowy', render: renderPowFrac }
  ]);
};

function renderPowGrowth(panel) {
  panel.innerHTML = `
    <div class="controls">
      <div class="control">
        <label for="powA">Podstawa <span class="muted">a</span></label>
        <output id="powAOut" for="powA">2</output>
        <input id="powA" type="range" min="2" max="5" step="1" value="2">
      </div>
      <div class="control">
        <label for="powN">Wykładnik <span class="muted">n</span></label>
        <output id="powNOut" for="powN">4</output>
        <input id="powN" type="range" min="0" max="8" step="1" value="4">
      </div>
    </div>
    <div class="row viz-actions">
      <button type="button" id="powPlay" class="go btn-small">▶ Animuj wzrost</button>
      <span class="muted small">Każdy słupek to kolejna potęga: a⁰, a¹, a², …</span>
    </div>
    <div class="viz-center"><svg id="powSvg" class="viz-svg" viewBox="0 0 400 245" role="img" aria-label=""></svg></div>
    <div class="readout" id="powOut"></div>`;

  const aIn = panel.querySelector('#powA'), nIn = panel.querySelector('#powN');
  const aOut = panel.querySelector('#powAOut'), nOut = panel.querySelector('#powNOut');
  const svg = panel.querySelector('#powSvg'), out = panel.querySelector('#powOut');
  const playBtn = panel.querySelector('#powPlay');
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) playBtn.hidden = true;
  let timer = null;

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
    playBtn.textContent = '▶ Animuj wzrost';
  }

  function drawBars(a, n) {
    const W = 400, H = 245, left = 30, right = 390, base = 210, top = 26;
    const xs = Array.from({ length: n + 1 }, (_, i) => a ** i);
    const maxV = xs[xs.length - 1];
    const slot = (right - left) / (n + 1);
    const bw = Math.min(30, slot * 0.62);
    const showAll = String(maxV).length <= 4;
    let bars = '';
    xs.forEach((v, i) => {
      const h = Math.max(2, v / maxV * 150);
      const cx = left + slot * (i + 0.5);
      const y = base - h;
      const last = i === n;
      bars += `<rect x="${(cx - bw / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${last ? 'var(--c2)' : 'var(--c1)'}" opacity="${last ? 1 : 0.78}"/>`;
      if (showAll || last) {
        bars += `<text x="${cx.toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" class="bar-val${String(v).length > 4 ? ' long' : ''}">${v}</text>`;
      }
      bars += `<text x="${cx.toFixed(1)}" y="${base + 18}" text-anchor="middle" class="bar-idx">${i}</text>`;
    });
    svg.innerHTML = `<line x1="24" y1="${base}" x2="392" y2="${base}" stroke="var(--grid)" stroke-width="2"/>${bars}`;
    svg.setAttribute('aria-label', `Wykres słupkowy potęg ${a} do potęgi 0..${n}; najwyższy słupek ma wartość ${xs[xs.length - 1]}.`);
  }

  function paint(a, n) {
    aOut.textContent = String(a);
    nOut.textContent = String(n);
    const v = a ** n;
    drawBars(a, n);
    let small;
    if (n === 0) small = `${a}⁰ = 1 — każda niezerowa liczba do potęgi 0 daje 1.`;
    else if (n === 1) small = `${a}¹ = ${a} — pierwsza potęga to ta sama liczba.`;
    else small = `Mnożymy przez ${a} ${n} razy: ${Array(n).fill(a).join(' · ')} = ${v}. Każdy następny słupek jest ${a} razy wyższy od poprzedniego.`;
    out.innerHTML = `<div class="big">${a}<sup>${n}</sup> = ${v}</div><span class="small">${small}</span>`;
  }

  function read() { return { a: +aIn.value, n: +nIn.value }; }

  aIn.addEventListener('input', () => { stop(); const { a, n } = read(); paint(a, n); });
  nIn.addEventListener('input', () => { stop(); const { a, n } = read(); paint(a, n); });
  playBtn.addEventListener('click', () => {
    if (timer) { stop(); return; }
    let { a, n } = read();
    if (n >= 8) { n = 0; nIn.value = '0'; paint(a, n); }
    playBtn.textContent = '■ Zatrzymaj';
    timer = setInterval(() => {
      let cur = read();
      if (cur.n >= 8) { stop(); return; }
      cur.n++;
      nIn.value = String(cur.n);
      paint(cur.a, cur.n);
      if (cur.n >= 8) stop();
    }, 560);
  });
  paint(+aIn.value, +nIn.value);
  return () => { if (timer) clearInterval(timer); };
}

function renderPowNeg(panel) {
  panel.innerHTML = `
    <p class="viz-lead"><strong>Ujemny wykładnik = odwrotność.</strong> Każdy kolejny krok dzieli wartość przez podstawę a.</p>
    <div class="controls">
      <div class="control">
        <label for="negA">Podstawa <span class="muted">a</span></label>
        <output id="negAOut" for="negA">2</output>
        <input id="negA" type="range" min="2" max="5" step="1" value="2">
      </div>
      <div class="control">
        <label for="negN">Wykładnik <span class="muted">−n</span></label>
        <output id="negNOut" for="negN">−3</output>
        <input id="negN" type="range" min="1" max="5" step="1" value="3">
      </div>
    </div>
    <div class="fbar-list" id="negRows" aria-hidden="true"></div>
    <div class="readout" id="negOut"></div>`;

  const aIn = panel.querySelector('#negA'), nIn = panel.querySelector('#negN');
  const aOut = panel.querySelector('#negAOut'), nOut = panel.querySelector('#negNOut');
  const rows = panel.querySelector('#negRows'), out = panel.querySelector('#negOut');

  function update() {
    const a = +aIn.value, n = +nIn.value, D = a ** n;
    aOut.textContent = String(a);
    nOut.textContent = '−' + n;
    let html = '';
    for (let k = 0; k <= n; k++) {
      const den = a ** k;
      const val = 1 / den;
      const width = Math.max(val * 100, 0.7);
      const label = k === 0 ? `${a}<sup>0</sup>` : `${a}<sup>−${k}</sup>`;
      const frac = k === 0 ? '1' : fracHTML(1, den);
      html += `<div class="fbar-row${k === n ? ' current' : ''}">
        <span class="fbar-label">${label}</span>
        <div class="fbar-track"><div class="fbar-fill" style="width:${width.toFixed(3)}%"></div></div>
        <span class="fbar-val">${frac}</span>
      </div>`;
    }
    rows.innerHTML = html;
    const exactDec = 1 / D;
    const rounded6 = roundDp(exactDec, 6);
    const sign = Math.abs(rounded6 - exactDec) < 1e-12 ? '=' : '≈';
    const decPlain = fmtPl(rounded6, 6);
    out.innerHTML = `<div class="big">${a}<sup>−${n}</sup> = 1/${a}<sup>${n}</sup> = ${fracHTML(1, D)}</div>
      <span class="small">${a}<sup>${n}</sup> = ${D}, więc ${a}<sup>−${n}</sup> = 1/${D} ${sign} ${decPlain}. To liczba dodatnia — ujemny wykładnik nie oznacza znaku minus przed potęgą!</span>`;
  }
  aIn.addEventListener('input', update);
  nIn.addEventListener('input', update);
  update();
}

function renderPowFrac(panel) {
  panel.innerHTML = `
    <p class="viz-lead"><strong>Wykładnik ułamkowy to pierwiastek i potęga.</strong> a<sup>p/q</sup> = (<sup>q</sup>√a)<sup>p</sup>.</p>
    <div class="seg" role="group" aria-label="Stopień pierwiastka">
      <button type="button" data-q="2" aria-pressed="true">pierwiastek kwadratowy (q = 2)</button>
      <button type="button" data-q="3" aria-pressed="false">pierwiastek sześcienny (q = 3)</button>
    </div>
    <div class="viz-center" id="fexpLayers" aria-hidden="true"></div>
    <div class="controls">
      <div class="control">
        <label for="fexpK">Liczba k, z której liczymy pierwiastek</label>
        <output id="fexpKOut" for="fexpK">3</output>
        <input id="fexpK" type="range" min="2" max="6" step="1" value="3">
      </div>
      <div class="control">
        <label for="fexpP">Licznik wykładnika <span class="muted">p</span></label>
        <output id="fexpPOut" for="fexpP">1</output>
        <input id="fexpP" type="range" min="1" max="3" step="1" value="1">
      </div>
    </div>
    <div class="readout" id="fexpOut"></div>`;

  let q = 2;
  const qBtns = [...panel.querySelectorAll('[data-q]')];
  const kIn = panel.querySelector('#fexpK'), pIn = panel.querySelector('#fexpP');
  const kOut = panel.querySelector('#fexpKOut'), pOut = panel.querySelector('#fexpPOut');
  const layers = panel.querySelector('#fexpLayers'), out = panel.querySelector('#fexpOut');

  function update() {
    const k = +kIn.value, p = +pIn.value;
    const base = k ** q, res = k ** p;
    kOut.textContent = String(k);
    pOut.textContent = String(p);
    const rootSign = q === 2 ? '√' : '∛';
    if (q === 2) {
      layers.innerHTML = `<div class="layers">${miniSquaresHTML(1, k, 1)}</div>
        <p class="viz-caption">Kwadrat o boku ${k} ma pole ${k}² = ${base}. Z pola wracamy do boku: √${base} = ${k}.</p>`;
    } else {
      const layersTxt = `${k} ${pluralPl(k, 'warstwa', 'warstwy', 'warstw')}`;
      const perLayerTxt = `${k * k} ${pluralPl(k * k, 'klocek', 'klocki', 'klocków')}`;
      const totalTxt = `${base} ${pluralPl(base, 'klocek', 'klocki', 'klocków')}`;
      layers.innerHTML = `<div class="layers">${miniSquaresHTML(k, k, k)}</div>
        <p class="viz-caption">Sześcian o krawędzi ${k} to ${layersTxt} po ${k}² = ${perLayerTxt}, czyli razem ${k}³ = ${totalTxt}. Z objętości wracamy do krawędzi: ∛${base} = ${k}.</p>`;
    }
    const resPart = p === 1 ? `${k}` : `${k}<sup>${p}</sup> = ${res}`;
    out.innerHTML = `<div class="big">${base}<sup>${p}/${q}</sup> = (${rootSign}${base})<sup>${p}</sup> = ${resPart}</div>
      <span class="small">Bo ${k}<sup>${q}</sup> = ${base}, więc ${rootSign}${base} = ${k}.${p === 1 ? '' : ` Następnie podnosimy ${k} do potęgi ${p}: ${k}<sup>${p}</sup> = ${res}.`} Ta sama zasada: a<sup>p/q</sup> = <sup>q</sup>√(a<sup>p</sup>) (dla a &gt; 0).</span>`;
  }

  qBtns.forEach(b => {
    b.addEventListener('click', () => {
      q = +b.dataset.q;
      qBtns.forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      kIn.max = q === 2 ? '6' : '5';
      pIn.max = q === 2 ? '3' : '2';
      if (+kIn.value > +kIn.max) kIn.value = kIn.max;
      if (+pIn.value > +pIn.max) pIn.value = pIn.max;
      update();
    });
  });
  kIn.addEventListener('input', update);
  pIn.addEventListener('input', update);
  update();
}

/* ============================================================
   LOGARYTMY – analogia logarytm ⇔ potęga (bez wykresów)
   ============================================================ */
const LOG_BASES = [
  { v: 0.5, r: [1, 2], t: '0,5' },
  { v: 1, r: [1, 1], t: '1' },
  { v: 2, r: [2, 1], t: '2' },
  { v: 3, r: [3, 1], t: '3' },
  { v: 4, r: [4, 1], t: '4' },
  { v: 5, r: [5, 1], t: '5' },
  { v: 10, r: [10, 1], t: '10' }
];
const LOG_PRESETS = [
  { b: 2, y: 3, label: 'log₂ 8 = 3' },
  { b: 3, y: 2, label: 'log₃ 9 = 2' },
  { b: 5, y: -1, label: 'log₅ 0,2 = −1' },
  { b: 0, y: 3, label: 'log₀,₅ 1/8 = 3' },
  { b: 6, y: -2, label: 'log₁₀ 0,01 = −2' }
];
function ratPow(baseRat, exp) {
  let [num, den] = baseRat;
  if (exp < 0) { [num, den] = [den, num]; exp = -exp; }
  return fracPair(num ** exp, den ** exp);
}
function ratTokenText([n, d]) {
  if (d === 1) return numStr(n);
  if ([2, 4, 5, 10, 20, 25, 50, 100].includes(d)) return fmtPl(n / d, 2);
  return (n < 0 ? MINUS : '') + Math.abs(n) + '/' + d;
}

LABS.logarytmy = function (root) {
  root.innerHTML = `
    <div class="lab-panel log-lab">
      <div class="controls log-controls">
        <div class="control">
          <label for="logA">Podstawa <span class="muted">a</span></label>
          <output id="logAOut" for="logA">a = 2</output>
          <input id="logA" type="range" min="0" max="6" step="1" value="2">
        </div>
        <div class="control">
          <label for="logY">Wynik logarytmu <span class="muted">y</span> (wykładnik)</label>
          <output id="logYOut" for="logY">y = 3</output>
          <input id="logY" type="range" min="-2" max="4" step="1" value="3">
        </div>
      </div>
      <div class="log-presets" id="logPresets" role="group" aria-label="Przykłady">
        ${LOG_PRESETS.map((p, i) => `<button type="button" class="chip-btn" data-preset="${i}">${p.label}</button>`).join('')}
      </div>
      <p class="log-question" id="logQuestion"></p>
      <div class="log-analogy" id="logAnalogy"></div>
      <div class="log-mapping" id="logMapping"></div>
      <div class="readout" id="logOut"></div>
    </div>`;

  const aIn = root.querySelector('#logA'), yIn = root.querySelector('#logY');
  const aOut = root.querySelector('#logAOut'), yOut = root.querySelector('#logYOut');
  const analogy = root.querySelector('#logAnalogy'), mapping = root.querySelector('#logMapping');
  const question = root.querySelector('#logQuestion'), out = root.querySelector('#logOut');
  const presetBtns = [...root.querySelectorAll('[data-preset]')];

  function tok(kind, val, extra = '') {
    return `<span class="token tok-${kind}${extra ? ' ' + extra : ''}">${val}</span>`;
  }

  function update() {
    const bi = +aIn.value, y = +yIn.value;
    const baseObj = LOG_BASES[bi];
    const aTxt = baseObj.t, yTxt = numStr(y);
    aOut.textContent = 'a = ' + aTxt;
    yOut.textContent = 'y = ' + yTxt;
    aIn.setAttribute('aria-valuetext', 'a = ' + aTxt);
    yIn.setAttribute('aria-valuetext', 'y = ' + yTxt);
    presetBtns.forEach((b, i) => {
      const p = LOG_PRESETS[i];
      b.setAttribute('aria-pressed', p.b === bi && p.y === y ? 'true' : 'false');
    });

    if (Math.abs(baseObj.v - 1) < 1e-9) {
      question.textContent = 'Wybierz poprawną podstawę logarytmu.';
      analogy.innerHTML = `<div class="log-warning" role="alert">
        <strong>a = 1 — logarytm nie istnieje!</strong>
        <span>Podstawa logarytmu musi być dodatnia i różna od 1. Dla a = 1 mamy 1<sup>y</sup> = 1 dla każdego y, więc nie da się jednoznacznie wyznaczyć wykładnika.</span>
      </div>`;
      mapping.innerHTML = '';
      out.innerHTML = `<div class="big warn-text">log<sub>1</sub> x nie istnieje</div><span class="small">Zmień podstawę suwakiem lub wybierz przykład — dozwolone są a &gt; 0 i a ≠ 1.</span>`;
      return;
    }

    const xRat = ratPow(baseObj.r, y);
    const xTxt = ratTokenText(xRat);
    question.innerHTML = `Pytanie: do której potęgi podnieść <strong>${aTxt}</strong>, aby otrzymać <strong>${xTxt}</strong>?`;

    analogy.innerHTML = `
      <div class="log-pair anim">
        <div class="log-card">
          <div class="log-card-title">Zapis logarytmiczny</div>
          <div class="log-eq" aria-label="logarytm o podstawie ${aTxt} z ${xTxt} równa się ${yTxt}">
            <span class="log-fn">log</span>${tok('a', aTxt, 'tok-base')}${tok('x', xTxt)}<span class="log-eq-sign">=</span>${tok('y', yTxt)}
          </div>
        </div>
        <div class="log-link" aria-hidden="true">
          <span class="log-link-icon">⇔</span>
          <span>to samo<br>równanie</span>
        </div>
        <div class="log-card">
          <div class="log-card-title">Zapis potęgowy</div>
          <div class="log-eq" aria-label="${aTxt} do potęgi ${yTxt} równa się ${xTxt}">
            ${tok('a', aTxt)}${tok('y', yTxt, 'tok-exp')}<span class="log-eq-sign">=</span>${tok('x', xTxt)}
          </div>
        </div>
      </div>`;

    const rows = [
      { cls: 'a', val: aTxt, from: 'podstawa', to: 'podstawa' },
      { cls: 'y', val: yTxt, from: 'wynik logarytmu', to: 'wykładnik potęgi' },
      { cls: 'x', val: xTxt, from: 'liczba logarytmowana', to: 'wynik potęgi' }
    ];
    mapping.innerHTML = `<div class="log-map-title">Co gdzie przechodzi?</div>` + rows.map((r, i) =>
      `<div class="log-map-row map-${r.cls}" style="animation-delay:${(i * 0.07).toFixed(2)}s">
        <span class="token sm tok-${r.cls}">${r.val}</span>
        <span class="map-text"><strong>${r.from}</strong> <span class="map-arrow">→</span> <strong>${r.to}</strong></span>
      </div>`).join('');

    out.innerHTML = `<div class="big">log<sub>${aTxt}</sub> ${xTxt} = ${yTxt}</div>
      <span class="small">Bo ${aTxt}<sup>${yTxt}</sup> = ${xTxt}. Logarytm zwraca wykładnik, do którego trzeba podnieść podstawę, aby otrzymać liczbę logarytmowaną.</span>`;
  }

  aIn.addEventListener('input', update);
  yIn.addEventListener('input', update);
  presetBtns.forEach(b => b.addEventListener('click', () => {
    const p = LOG_PRESETS[+b.dataset.preset];
    aIn.value = String(p.b);
    yIn.value = String(p.y);
    update();
  }));
  update();
};

/* ============================================================
   MODUŁ LICZBY (WARTOŚĆ BEZWZGLĘDNA)
   ============================================================ */
const MOD_GEOM = { W: 520, left: 24, right: 496, axisY: 96, arrowY: 54 };
const modX = v => MOD_GEOM.left + (v + 10) / 20 * (MOD_GEOM.right - MOD_GEOM.left);

function modAxisSVG() {
  const { left, right, axisY } = MOD_GEOM;
  let s = `<line x1="${left - 10}" y1="${axisY}" x2="${right + 10}" y2="${axisY}" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>`;
  for (let v = -10; v <= 10; v++) {
    const x = modX(v).toFixed(1), major = v % 2 === 0;
    s += `<line x1="${x}" y1="${axisY - (major ? 11 : 6)}" x2="${x}" y2="${axisY + (major ? 11 : 6)}" stroke="var(--ink)" stroke-width="${major ? 2.4 : 1.5}"/>`;
    if (major) s += `<text x="${x}" y="${axisY + 36}" text-anchor="middle" class="mod-axis-label">${v < 0 ? MINUS + Math.abs(v) : v}</text>`;
  }
  return s;
}
function modArrowSVG(x1, x2) {
  const y = MOD_GEOM.arrowY;
  const a = Math.min(x1, x2), b = Math.max(x1, x2);
  if (b - a < 0.5) return '';
  return `<line x1="${a.toFixed(1)}" y1="${y}" x2="${b.toFixed(1)}" y2="${y}" stroke="var(--c2)" stroke-width="4" stroke-linecap="round"/>
    <path d="M ${a.toFixed(1)} ${y} L ${(a + 9).toFixed(1)} ${y - 6} L ${(a + 9).toFixed(1)} ${y + 6} Z" fill="var(--c2)"/>
    <path d="M ${b.toFixed(1)} ${y} L ${(b - 9).toFixed(1)} ${y - 6} L ${(b - 9).toFixed(1)} ${y + 6} Z" fill="var(--c2)"/>`;
}
function modDistLabelSVG(text) {
  return `<text x="${MOD_GEOM.W / 2}" y="26" text-anchor="middle" class="mod-dist-label">${text}</text>`;
}
function modPointSVG(v, color, r = 8) {
  const x = modX(v).toFixed(1);
  return `<circle cx="${x}" cy="${MOD_GEOM.axisY}" r="${r}" fill="${color}" stroke="var(--card)" stroke-width="2.5"/>`;
}
function modPointLabelSVG(v, color) {
  const x = Math.max(22, Math.min(MOD_GEOM.W - 22, modX(v))).toFixed(1);
  return `<text x="${x}" y="82" text-anchor="middle" class="mod-point-label" style="fill:${color}">${numStr(v)}</text>`;
}
function axisClickValue(svg, e) {
  const r = svg.getBoundingClientRect();
  const vx = (e.clientX - r.left) / r.width * MOD_GEOM.W;
  const raw = (vx - MOD_GEOM.left) / (MOD_GEOM.right - MOD_GEOM.left) * 20 - 10;
  return Math.max(-10, Math.min(10, Math.round(raw)));
}

LABS.modul = function (root) {
  return labTabs(root, [
    { id: 'mod-zero', label: 'Odległość od 0', render: renderModZero },
    { id: 'mod-between', label: 'Odległość |a − b|', render: renderModBetween },
    { id: 'mod-solve', label: 'Równania i nierówności', render: renderModSolve }
  ]);
};

function renderModZero(panel) {
  panel.innerHTML = `
    <p class="viz-lead"><strong>Moduł to odległość od zera.</strong> Przesuń suwak lub kliknij na osi liczbowej.</p>
    <div class="viz-center"><svg id="modZeroSvg" class="viz-svg modul-svg clickable-axis" viewBox="0 0 520 170" role="img" aria-label=""></svg></div>
    <div class="controls">
      <div class="control">
        <label for="modZeroX">Liczba <span class="muted">x</span></label>
        <output id="modZeroXOut" for="modZeroX">x = −5</output>
        <input id="modZeroX" type="range" min="-10" max="10" step="1" value="-5">
      </div>
    </div>
    <div class="readout" id="modZeroOut"></div>`;

  const xIn = panel.querySelector('#modZeroX'), xOut = panel.querySelector('#modZeroXOut');
  const svg = panel.querySelector('#modZeroSvg'), out = panel.querySelector('#modZeroOut');
  const { axisY, arrowY } = MOD_GEOM;

  function update() {
    const x = +xIn.value, d = Math.abs(x);
    xOut.textContent = 'x = ' + numStr(x);
    let inner = modArrowSVG(modX(0), modX(x)) + modDistLabelSVG(`odległość = ${d}`) + modAxisSVG();
    if (x !== 0) inner += `<circle cx="${modX(0).toFixed(1)}" cy="${axisY}" r="4.5" fill="var(--ink)"/>`;
    inner += modPointSVG(x, 'var(--c1)');
    inner += modPointLabelSVG(x, 'var(--c1)');
    svg.innerHTML = inner;
    svg.setAttribute('aria-label', `Oś liczbowa od −10 do 10. Zaznaczono liczbę ${numStr(x)}. Odległość od zera wynosi ${d}.`);
    const small = x < 0
      ? `Liczba ${numStr(x)} leży ${d} ${pluralPl(d, 'jednostkę', 'jednostki', 'jednostek')} od zera — moduł zmienia znak na dodatni.`
      : x === 0 ? 'Zero leży w odległości 0 od zera.'
      : `Liczba ${x} leży ${d} ${pluralPl(d, 'jednostkę', 'jednostki', 'jednostek')} od zera — moduł jej nie zmienia.`;
    out.innerHTML = `<div class="big">|${numStr(x)}| = ${d}</div><span class="small">${small}</span>`;
  }
  xIn.addEventListener('input', update);
  svg.addEventListener('click', e => { xIn.value = String(axisClickValue(svg, e)); update(); });
  update();
}

function renderModBetween(panel) {
  panel.innerHTML = `
    <p class="viz-lead"><strong>|a − b| to odległość między liczbami a i b.</strong> Przesuń suwaki lub kliknij na osi (bliższa liczba się przesunie).</p>
    <div class="viz-center"><svg id="modBetweenSvg" class="viz-svg modul-svg clickable-axis" viewBox="0 0 520 170" role="img" aria-label=""></svg></div>
    <div class="controls">
      <div class="control">
        <label for="modBetweenA">Pierwsza liczba <span class="muted">a</span></label>
        <output id="modBetweenAOut" for="modBetweenA">a = 3</output>
        <input id="modBetweenA" type="range" min="-10" max="10" step="1" value="3">
      </div>
      <div class="control">
        <label for="modBetweenB">Druga liczba <span class="muted">b</span></label>
        <output id="modBetweenBOut" for="modBetweenB">b = −5</output>
        <input id="modBetweenB" type="range" min="-10" max="10" step="1" value="-5">
      </div>
    </div>
    <div class="readout" id="modBetweenOut"></div>`;

  const aIn = panel.querySelector('#modBetweenA'), bIn = panel.querySelector('#modBetweenB');
  const aOut = panel.querySelector('#modBetweenAOut'), bOut = panel.querySelector('#modBetweenBOut');
  const svg = panel.querySelector('#modBetweenSvg'), out = panel.querySelector('#modBetweenOut');
  const { axisY } = MOD_GEOM;

  function update() {
    const a = +aIn.value, b = +bIn.value, d = Math.abs(a - b), diff = a - b;
    aOut.textContent = 'a = ' + numStr(a);
    bOut.textContent = 'b = ' + numStr(b);
    let inner = modArrowSVG(modX(a), modX(b)) + modDistLabelSVG(`odległość = ${d}`) + modAxisSVG();
    if (a !== 0 && b !== 0) inner += `<circle cx="${modX(0).toFixed(1)}" cy="${axisY}" r="4" fill="var(--ink)" opacity=".55"/>`;
    inner += modPointSVG(a, 'var(--c1)') + modPointLabelSVG(a, 'var(--c1)');
    inner += modPointSVG(b, 'var(--c3)') + modPointLabelSVG(b, 'var(--c3)');
    svg.innerHTML = inner;
    svg.setAttribute('aria-label', `Oś liczbowa: odległość między ${numStr(a)} i ${numStr(b)} wynosi ${d}.`);
    const small = a === b
      ? 'Liczby są równe, więc ich odległość na osi wynosi 0.'
      : `Odległość między ${numStr(a)} i ${numStr(b)} na osi liczbowej wynosi ${d} ${pluralPl(d, 'jednostkę', 'jednostki', 'jednostek')}.`;
    out.innerHTML = `<div class="big">|${numStr(a)} − ${par(b)}| = |${numStr(diff)}| = ${d}</div><span class="small">${small}</span>`;
  }
  aIn.addEventListener('input', update);
  bIn.addEventListener('input', update);
  svg.addEventListener('click', e => {
    const v = axisClickValue(svg, e);
    const a = +aIn.value, b = +bIn.value;
    if (Math.abs(v - a) <= Math.abs(v - b)) aIn.value = String(v); else bIn.value = String(v);
    update();
  });
  update();
}

function renderModSolve(panel) {
  panel.innerHTML = `
    <p class="viz-lead"><strong>Równania i nierówności z modułem.</strong> Wybierz znak i suwakiem zmień liczbę a. Oś pokazuje wszystkie rozwiązania.</p>
    <div class="seg mod-rel-seg" role="group" aria-label="Znak">
      <button type="button" data-rel="=" aria-pressed="false" aria-label="równa się">=</button>
      <button type="button" data-rel="&lt;" aria-pressed="true" aria-label="mniejsze niż">&lt;</button>
      <button type="button" data-rel="≤" aria-pressed="false" aria-label="mniejsze lub równe">≤</button>
      <button type="button" data-rel="&gt;" aria-pressed="false" aria-label="większe niż">&gt;</button>
      <button type="button" data-rel="≥" aria-pressed="false" aria-label="większe lub równe">≥</button>
    </div>
    <div class="controls">
      <div class="control">
        <label for="modSolveA">Liczba <span class="muted">a</span></label>
        <output id="modSolveAOut" for="modSolveA">a = 2</output>
        <input id="modSolveA" type="range" min="-3" max="8" step="0.5" value="2">
      </div>
    </div>
    <div class="viz-center"><svg id="modSolveSvg" class="viz-svg modul-svg" viewBox="0 0 520 170" role="img" aria-label=""></svg></div>
    <div class="readout" id="modSolveOut"></div>`;

  let rel = '<';
  const relBtns = [...panel.querySelectorAll('[data-rel]')];
  const aIn = panel.querySelector('#modSolveA'), aOut = panel.querySelector('#modSolveAOut');
  const svg = panel.querySelector('#modSolveSvg'), out = panel.querySelector('#modSolveOut');
  const { axisY } = MOD_GEOM;
  const A = v => fmtPl(v, 2);

  function update() {
    const a = +aIn.value;
    aOut.textContent = 'a = ' + A(a);
    let bands = [], markers = [], solHTML = '', solPlain = '', note = '';
    if (a > 0) {
      const L = A(-a), R = A(a);
      const openInt = `x ∈ (${L}; ${R})`, closedInt = `x ∈ [${L}; ${R}]`;
      const outOpen = `x ∈ (−∞; ${L}) ∪ (${R}; ∞)`, outClosed = `x ∈ (−∞; ${L}] ∪ [${R}; ∞)`;
      if (rel === '=') {
        markers = [{ v: -a, open: false }, { v: a, open: false }];
        solHTML = solPlain = `x = ${L} lub x = ${R}`;
        note = `Odległość od zera równa ${R}: dwie liczby po przeciwnych stronach zera.`;
      } else if (rel === '<') {
        bands = [[-a, a]]; markers = [{ v: -a, open: true }, { v: a, open: true }];
        solHTML = solPlain = openInt;
        note = `Odległość mniejsza niż ${R} — liczby między ${L} a ${R}, końce nienależące.`;
      } else if (rel === '≤') {
        bands = [[-a, a]]; markers = [{ v: -a, open: false }, { v: a, open: false }];
        solHTML = solPlain = closedInt;
        note = `Odległość mniejsza lub równa ${R} — liczby między ${L} a ${R} wraz z końcami.`;
      } else if (rel === '>') {
        bands = [[-10, -a], [a, 10]]; markers = [{ v: -a, open: true }, { v: a, open: true }];
        solHTML = solPlain = outOpen;
        note = `Odległość większa niż ${R} — liczby na zewnątrz przedziału od ${L} do ${R}, końce nienależące.`;
      } else {
        bands = [[-10, -a], [a, 10]]; markers = [{ v: -a, open: false }, { v: a, open: false }];
        solHTML = solPlain = outClosed;
        note = `Odległość większa lub równa ${R} — liczby na zewnątrz przedziału od ${L} do ${R} wraz z końcami.`;
      }
    } else if (a === 0) {
      if (rel === '=') { markers = [{ v: 0, open: false }]; solHTML = solPlain = 'x = 0'; note = '|x| = 0 tylko dla x = 0.'; }
      else if (rel === '<') { solHTML = solPlain = 'brak rozwiązań'; note = '|x| ≥ 0, więc |x| < 0 nie jest możliwe dla żadnej liczby.'; }
      else if (rel === '≤') { markers = [{ v: 0, open: false }]; solHTML = solPlain = 'x = 0'; note = '|x| ≤ 0 oznacza |x| = 0, czyli x = 0.'; }
      else if (rel === '>') { bands = [[-10, 10]]; markers = [{ v: 0, open: true }]; solHTML = 'x ≠ 0'; solPlain = 'x ≠ 0, czyli x ∈ (−∞; 0) ∪ (0; ∞)'; note = '|x| > 0 dla każdej liczby oprócz zera.'; }
      else { bands = [[-10, 10]]; solHTML = solPlain = 'x ∈ ℝ'; note = '|x| ≥ 0 jest prawdziwe dla każdej liczby rzeczywistej.'; }
    } else {
      const neg = A(a);
      if (rel === '=') { solHTML = solPlain = 'brak rozwiązań'; note = `|x| ≥ 0, a ${neg} < 0 — moduł nie może być równy liczbie ujemnej.`; }
      else if (rel === '<' || rel === '≤') { solHTML = solPlain = 'brak rozwiązań'; note = `Moduł jest zawsze ≥ 0, więc nie może być ${rel === '<' ? 'mniejszy' : 'mniejszy lub równy'} od liczby ujemnej ${neg}.`; }
      else { bands = [[-10, 10]]; solHTML = solPlain = 'x ∈ ℝ'; note = `Każda odległość jest ≥ 0 > ${neg}, więc nierówność |x| ${rel} ${neg} spełnia każda liczba rzeczywista.`; }
    }

    let inner = '';
    bands.forEach(([v1, v2]) => {
      const x1 = modX(Math.max(-10, Math.min(10, v1))).toFixed(1);
      const x2 = modX(Math.max(-10, Math.min(10, v2))).toFixed(1);
      inner += `<line x1="${x1}" y1="${axisY}" x2="${x2}" y2="${axisY}" stroke="var(--c1)" stroke-opacity=".26" stroke-width="18"/>`;
    });
    inner += modAxisSVG();
    markers.forEach(m => {
      const x = modX(m.v).toFixed(1);
      inner += `<circle cx="${x}" cy="${axisY}" r="8.5" fill="${m.open ? 'var(--card)' : 'var(--c1)'}" stroke="var(--c1)" stroke-width="3"/>`;
    });
    svg.innerHTML = inner;
    const kindWord = rel === '=' ? 'Równanie' : 'Nierówność';
    svg.setAttribute('aria-label', `Oś liczbowa. ${kindWord} |x| ${rel} ${A(a)}. Rozwiązanie: ${solPlain}.`);
    out.innerHTML = `<div class="big">|x| ${rel} ${A(a)} &nbsp;→&nbsp; ${solHTML}</div><span class="small">${note}</span>`;
  }

  relBtns.forEach(b => b.addEventListener('click', () => {
    rel = b.dataset.rel;
    relBtns.forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    update();
  }));
  aIn.addEventListener('input', update);
  update();
}

/* ============================================================
   RÓWNANIA I NIERWÓNOŚCI LINIOWE – waga, oś, operacje na stronach
   ============================================================ */
const RQ0 = [0, 1], RQ1 = [1, 1];
function rAdd(p, q) { return fracPair(p[0] * q[1] + q[0] * p[1], p[1] * q[1]); }
function rSub(p, q) { return fracPair(p[0] * q[1] - q[0] * p[1], p[1] * q[1]); }
function rMul(p, q) { return fracPair(p[0] * q[0], p[1] * q[1]); }
function rDiv(p, q) { if (!q || q[0] === 0) return null; return fracPair(p[0] * q[1], p[1] * q[0]); }
function rNeg(p) { return [-p[0], p[1]]; }
function rAbs(p) { return [Math.abs(p[0]), p[1]]; }
function rNum(p) { return p[0] / p[1]; }
function rIsZero(p) { return p[0] === 0; }
function rCmp(p, q) { const d = p[0] * q[1] - q[0] * p[1]; return d < 0 ? -1 : d > 0 ? 1 : 0; }
function rPlain(p) { return fracPlain(p[0], p[1]); }
function rHTML(p) { return fracHTML(p[0], p[1]); }
function rPar(p) { return p[0] < 0 ? '(' + rPlain(p) + ')' : rPlain(p); }
function rParse(str) {
  if (str == null) return null;
  let t = String(str).trim().replace('−', '-').replace(',', '.');
  if (!/^[-+]?(\d+(\.\d*)?|\.\d+)$/.test(t)) return null;
  let neg = false;
  if (t[0] === '-' || t[0] === '+') { neg = t[0] === '-'; t = t.slice(1); }
  const parts = t.split('.');
  const whole = parts[0] || '0';
  const dec = parts[1] || '';
  let num = parseInt(whole + dec, 10);
  if (neg) num = -num;
  return fracPair(num, 10 ** dec.length);
}
function rHoldsZero(sym, B) {
  const c = rCmp(RQ0, B);
  return sym === '<' ? c < 0 : sym === '≤' ? c <= 0 : sym === '>' ? c > 0 : c >= 0;
}
function ratCoefHTML(A) {
  if (A[0] === 1 && A[1] === 1) return 'x';
  if (A[0] === -1 && A[1] === 1) return '−x';
  return rHTML(A) + 'x';
}
function linRatHTML(A, B) {
  let s = '';
  if (!rIsZero(A)) s = ratCoefHTML(A);
  if (!rIsZero(B)) {
    if (!s) s = rHTML(B);
    else s += (B[0] < 0 ? ' − ' : ' + ') + rHTML([Math.abs(B[0]), B[1]]);
  }
  return s || '0';
}

LABS.rownania = function (root) {
  root.innerHTML = `
    <div class="lab-panel eq-lab">
      <div class="eq-top">
        <div class="seg" role="group" aria-label="Tryb: równanie lub nierówność">
          <button type="button" data-mode="eq" aria-pressed="true">Równanie (=)</button>
          <button type="button" data-mode="ineq" aria-pressed="false">Nierówność</button>
        </div>
        <div class="seg" id="eqRelSeg" role="group" aria-label="Znak nierówności" hidden>
          <button type="button" data-rel="&lt;" aria-pressed="true" aria-label="mniejsze niż">&lt;</button>
          <button type="button" data-rel="≤" aria-pressed="false" aria-label="mniejsze lub równe">≤</button>
          <button type="button" data-rel="&gt;" aria-pressed="false" aria-label="większe niż">&gt;</button>
          <button type="button" data-rel="≥" aria-pressed="false" aria-label="większe lub równe">≥</button>
        </div>
      </div>

      <div class="controls eq-sliders">
        <div class="control">
          <label for="eqA">Współczynnik <span class="muted">a</span></label>
          <output id="eqAOut" for="eqA">a = 2</output>
          <input id="eqA" type="range" min="-5" max="5" step="1" value="2">
        </div>
        <div class="control">
          <label for="eqB">Wyraz wolny <span class="muted">b</span></label>
          <output id="eqBOut" for="eqB">b = 3</output>
          <input id="eqB" type="range" min="-10" max="10" step="1" value="3">
        </div>
        <div class="control">
          <label for="eqC">Prawa strona <span class="muted">c</span></label>
          <output id="eqCOut" for="eqC">c = 7</output>
          <input id="eqC" type="range" min="-10" max="10" step="1" value="7">
        </div>
      </div>

      <div class="eq-balance">
        <div class="scale-legend" id="eqScaleLegend"></div>
        <div class="viz-center"><svg id="eqScale" class="viz-svg" viewBox="0 0 360 170" role="img" aria-label=""></svg></div>
        <div class="eq-x-row">
          <div class="control eq-x-control">
            <label for="eqX">Sprawdź wartość <span class="muted">x</span> na wadze</label>
            <output id="eqXOut" for="eqX">x = 2</output>
            <input id="eqX" type="range" min="-25" max="25" step="any" value="2">
          </div>
          <button type="button" id="eqSolveBtn" class="btn-small">Ustaw x = rozwiązanie</button>
        </div>
        <p id="eqStatus" class="eq-status" role="status"></p>
      </div>

      <div class="ops-panel">
        <h3 class="ops-title">Co zrobimy z obiema stronami?</h3>
        <div class="eq-sides" aria-live="polite">
          <div class="side-card side-l" id="sideL"><span class="side-label">lewa strona</span><strong id="sideLTxt"></strong></div>
          <div class="side-rel" id="sideRel" aria-hidden="true">=</div>
          <div class="side-card side-r" id="sideR"><span class="side-label">prawa strona</span><strong id="sideRTxt"></strong></div>
        </div>
        <div class="ops-actions">
          <button type="button" id="opSuggest" class="go btn-small ops-suggest"></button>
          <button type="button" id="opReset" class="btn-small">Od nowa</button>
        </div>
        <div class="ops-custom">
          <div class="seg" role="group" aria-label="Operacja na obu stronach">
            <button type="button" data-op="add" aria-pressed="true">Dodaj</button>
            <button type="button" data-op="sub" aria-pressed="false">Odejmij</button>
            <button type="button" data-op="mul" aria-pressed="false">Pomnóż</button>
            <button type="button" data-op="div" aria-pressed="false">Podziel</button>
          </div>
          <div class="op-k-row">
            <label for="opK">liczba</label>
            <input id="opK" type="number" inputmode="decimal" min="-12" max="12" step="0.5" value="1">
            <button type="button" id="opApply" class="btn-small">Wykonaj na obu stronach</button>
          </div>
        </div>
        <p class="ops-rule">Ta sama operacja po obu stronach. Przez 0 nie wolno dzielić ani mnożyć; przy nierówności mnożenie lub dzielenie przez liczbę ujemną odwraca znak.</p>
        <p id="opMsg" class="op-msg" role="status"></p>
        <ol id="opHistory" class="op-history" aria-label="Historia przekształceń"></ol>
      </div>

      <div class="eq-solution">
        <div class="viz-center"><svg id="eqLine" class="viz-svg" viewBox="0 0 400 130" role="img" aria-label=""></svg></div>
        <div class="readout" id="eqOut"></div>
      </div>
    </div>`;

  const aIn = root.querySelector('#eqA'), bIn = root.querySelector('#eqB'), cIn = root.querySelector('#eqC'), xIn = root.querySelector('#eqX');
  const aOut = root.querySelector('#eqAOut'), bOut = root.querySelector('#eqBOut'), cOut = root.querySelector('#eqCOut'), xOut = root.querySelector('#eqXOut');
  const relSeg = root.querySelector('#eqRelSeg');
  const modeBtns = [...root.querySelectorAll('[data-mode]')];
  const relBtns = [...root.querySelectorAll('[data-rel]')];
  const opBtns = [...root.querySelectorAll('[data-op]')];
  const scaleSvg = root.querySelector('#eqScale');
  const lineSvg = root.querySelector('#eqLine');
  const legend = root.querySelector('#eqScaleLegend');
  const status = root.querySelector('#eqStatus');
  const out = root.querySelector('#eqOut');
  const solveBtn = root.querySelector('#eqSolveBtn');
  const sideL = root.querySelector('#sideL'), sideR = root.querySelector('#sideR'), sideRel = root.querySelector('#sideRel');
  const sideLTxt = root.querySelector('#sideLTxt'), sideRTxt = root.querySelector('#sideRTxt');
  const suggestBtn = root.querySelector('#opSuggest'), resetBtn = root.querySelector('#opReset');
  const opK = root.querySelector('#opK'), opApply = root.querySelector('#opApply');
  const opMsg = root.querySelector('#opMsg'), historyEl = root.querySelector('#opHistory');

  let mode = 'eq', sym = '<', x = 2, xRat = fracPair(2, 1), rel = '=', op = 'add';
  let sides = null, history = [], suggest = null, solveTarget = null;

  const cloneSide = s => ({ a: [...s.a], b: [...s.b] });
  const close = (u, v) => Math.abs(u - v) < 1e-9;
  function num2(v) {
    const s = fmtPl(v, 2);
    return s.length > 8 ? v.toExponential(2).replace('.', ',') : s;
  }
  function ratShow(p) {
    if (p[1] === 1) return numStr(p[0]);
    let d = p[1], twos = 0, fives = 0;
    while (d % 2 === 0) { d /= 2; twos++; }
    while (d % 5 === 0) { d /= 5; fives++; }
    if (d === 1 && Math.max(twos, fives) <= 4) return fmtPl(rNum(p), Math.max(twos, fives));
    return fracPlain(p[0], p[1]);
  }
  function ratValTxt(p) {
    const s = ratShow(p);
    return s.length <= 12 ? s : fmtPl(rNum(p), 2);
  }
  function setMsg(type, html) {
    opMsg.className = 'op-msg' + (type ? ' ' + type : '');
    opMsg.innerHTML = html;
  }

  /* ---------- rysowanie wagi ---------- */
  function drawScale(lhs, rhs, L, R) {
    const diff = lhs - rhs;
    const theta = Math.abs(diff) < 1e-9 ? 0 : 0.30 * Math.tanh(diff / 8);
    const px0 = 180, py0 = 58, LE = 118, hang = 34;
    const lx = px0 - LE * Math.cos(theta), ly = py0 + LE * Math.sin(theta);
    const rx = px0 + LE * Math.cos(theta), ry = py0 - LE * Math.sin(theta);
    const pan = (cx, cy, fill, stroke, txt) => `
      <line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(cx - 28).toFixed(1)}" y2="${(cy + hang).toFixed(1)}" stroke="var(--muted)" stroke-width="2"/>
      <line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(cx + 28).toFixed(1)}" y2="${(cy + hang).toFixed(1)}" stroke="var(--muted)" stroke-width="2"/>
      <path d="M ${(cx - 34).toFixed(1)} ${(cy + hang).toFixed(1)} L ${(cx + 34).toFixed(1)} ${(cy + hang).toFixed(1)} Q ${(cx + 26).toFixed(1)} ${(cy + hang + 20).toFixed(1)} ${cx.toFixed(1)} ${(cy + hang + 20).toFixed(1)} Q ${(cx - 26).toFixed(1)} ${(cy + hang + 20).toFixed(1)} ${(cx - 34).toFixed(1)} ${(cy + hang).toFixed(1)} Z" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>
      <text x="${cx.toFixed(1)}" y="${(cy + hang + 13).toFixed(1)}" text-anchor="middle" class="pan-val">${txt}</text>`;
    scaleSvg.innerHTML = `
      <line x1="78" y1="152" x2="282" y2="152" stroke="var(--grid)" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 6"/>
      <polygon points="180,66 156,150 204,150" fill="var(--c1-soft)" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round"/>
      <line x1="${lx.toFixed(1)}" y1="${ly.toFixed(1)}" x2="${rx.toFixed(1)}" y2="${ry.toFixed(1)}" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/>
      <circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="5" fill="var(--ink)"/>
      <circle cx="${rx.toFixed(1)}" cy="${ry.toFixed(1)}" r="5" fill="var(--ink)"/>
      ${pan(lx, ly, 'var(--c1-soft)', 'var(--c1)', num2(lhs))}
      ${pan(rx, ry, 'var(--c2-soft)', 'var(--c2)', num2(rhs))}
      <circle cx="180" cy="58" r="7" fill="var(--ink)"/>`;
    const bal = Math.abs(diff) < 1e-9;
    const sc = bal ? 'w równowadze' : diff > 0 ? 'przechyla się na lewo (lewa strona cięższa)' : 'przechyla się na prawo (prawa strona cięższa)';
    scaleSvg.setAttribute('aria-label', `Waga: lewa strona ${num2(lhs)}, prawa strona ${num2(rhs)} — ${sc}.`);
    legend.innerHTML = `<span><i class="dot dot-c1"></i>lewa strona: ${linRatHTML(L.a, L.b)}</span><span><i class="dot dot-c2"></i>prawa strona: ${linRatHTML(R.a, R.b)}</span>`;
  }

  /* ---------- oś liczbowa z rozwiązaniem ---------- */
  function drawLine(opts) {
    const W = 400, left = 20, right = 380, ay = 72;
    const x0 = opts.x0;
    let Ra = 5;
    if (x0 !== undefined) Ra = Math.min(21, Math.max(5, Math.ceil(Math.abs(x0)) + 1));
    const steps = [1, 2, 4, 5, 10];
    const step = steps.find(s => 2 * Ra / s <= 8) || 10;
    const X = v => left + (v + Ra) / (2 * Ra) * (right - left);
    let inner = '';
    if (opts.kind === 'all') {
      inner += `<line x1="${left}" y1="${ay}" x2="${right}" y2="${ay}" stroke="var(--c1)" stroke-opacity=".28" stroke-width="14"/>`;
    } else if (opts.kind === 'ray') {
      const x0c = X(x0);
      const isLeft = opts.sym === '<' || opts.sym === '≤';
      const a = isLeft ? left : x0c, b = isLeft ? x0c : right;
      inner += `<line x1="${a.toFixed(1)}" y1="${ay}" x2="${b.toFixed(1)}" y2="${ay}" stroke="var(--c1)" stroke-opacity=".28" stroke-width="14"/>`;
    }
    inner += `<line x1="${left - 8}" y1="${ay}" x2="${right + 8}" y2="${ay}" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>`;
    for (let i = Math.ceil(-Ra / step); i <= Math.floor(Ra / step); i++) {
      const t = i * step, xx = X(t).toFixed(1);
      inner += `<line x1="${xx}" y1="${ay - 7}" x2="${xx}" y2="${ay + 7}" stroke="var(--ink)" stroke-width="2"/>`;
      inner += `<text x="${xx}" y="${ay + 30}" text-anchor="middle" class="nl-num">${t < 0 ? MINUS + Math.abs(t) : t}</text>`;
    }
    if (opts.kind === 'eq') {
      inner += `<circle cx="${X(x0).toFixed(1)}" cy="${ay}" r="8" fill="var(--c1)" stroke="var(--card)" stroke-width="2.5"/>`;
    } else if (opts.kind === 'ray') {
      const open = opts.sym === '<' || opts.sym === '>';
      inner += `<circle cx="${X(x0).toFixed(1)}" cy="${ay}" r="8.5" fill="${open ? 'var(--card)' : 'var(--c1)'}" stroke="var(--c1)" stroke-width="3"/>`;
    }
    const labelX = x0 !== undefined ? Math.max(66, Math.min(W - 66, X(x0))) : W / 2;
    inner += `<text x="${labelX}" y="30" text-anchor="middle" class="nl-label">${opts.label}</text>`;
    lineSvg.innerHTML = inner;
    lineSvg.setAttribute('aria-label', `Oś liczbowa: ${opts.aria || opts.label}.`);
  }

  /* ---------- rozwiązanie bieżącego równania/nierówności ---------- */
  function solveCurrent() {
    const A = rSub(sides.L.a, sides.R.a);
    const B = rSub(sides.R.b, sides.L.b);
    if (rIsZero(A)) {
      const all = mode === 'eq' ? rIsZero(B) : rHoldsZero(rel, B);
      return { kind: all ? 'all' : 'none', A, B };
    }
    const x0 = rDiv(B, A);
    let symOut = rel;
    if (mode === 'ineq' && A[0] < 0) symOut = flipRel(rel);
    return { kind: mode === 'eq' ? 'eq' : 'ray', A, B, x0, symOut };
  }

  function renderAll() {
    const a = +aIn.value, b = +bIn.value, c = +cIn.value;
    aOut.textContent = 'a = ' + numStr(a);
    bOut.textContent = 'b = ' + numStr(b);
    cOut.textContent = 'c = ' + numStr(c);
    x = rNum(xRat);
    xOut.textContent = 'x = ' + ratShow(xRat);

    const lvRat = rAdd(rMul(sides.L.a, xRat), sides.L.b);
    const rvRat = rAdd(rMul(sides.R.a, xRat), sides.R.b);
    const diffRat = rSub(lvRat, rvRat);
    const lv = rNum(lvRat), rv = rNum(rvRat);
    drawScale(lv, rv, sides.L, sides.R);

    sideLTxt.innerHTML = linRatHTML(sides.L.a, sides.L.b);
    sideRTxt.innerHTML = linRatHTML(sides.R.a, sides.R.b);
    sideRel.textContent = rel;

    // status wagi (dokładne porównanie liczb wymiernych)
    const xTxt = ratShow(xRat);
    if (mode === 'eq') {
      if (rIsZero(diffRat)) {
        status.className = 'eq-status ok';
        status.innerHTML = `✓ Równowaga! Dla x = ${xTxt} obie strony są równe: ${ratValTxt(lvRat)} = ${ratValTxt(rvRat)}.`;
      } else {
        status.className = 'eq-status';
        status.innerHTML = `Dla x = ${xTxt}: lewa strona = ${ratValTxt(lvRat)}, prawa strona = ${ratValTxt(rvRat)}. ${diffRat[0] > 0 ? 'Lewa strona jest cięższa' : 'Prawa strona jest cięższa'} o ${ratValTxt(rAbs(diffRat))}.`;
      }
    } else {
      const cmp = rCmp(lvRat, rvRat);
      const holds = rel === '<' ? cmp < 0 : rel === '≤' ? cmp <= 0 : rel === '>' ? cmp > 0 : cmp >= 0;
      const cmpSym = cmp < 0 ? '<' : cmp > 0 ? '>' : '=';
      status.className = 'eq-status ' + (holds ? 'ok' : 'bad');
      status.innerHTML = `${holds ? '✓' : '✗'} Dla x = ${xTxt}: lewa strona = ${ratValTxt(lvRat)}, prawa strona = ${ratValTxt(rvRat)}, czyli ${ratValTxt(lvRat)} ${cmpSym} ${ratValTxt(rvRat)} — nierówność ${holds ? 'jest spełniona' : 'nie jest spełniona'}.`;
    }

    // rozwiązanie, oś, wynik
    const sol = solveCurrent();
    let big = '', small = '', target = null, lineOpts;
    const decimalSuffix = p => p[1] === 1 ? '' : (ratShow(p).includes('/') ? ` ≈ ${fmtPl(rNum(p), 2)}` : ` = ${ratShow(p)}`);
    if (sol.kind === 'eq') {
      const xh = rHTML(sol.x0), xp = rPlain(sol.x0), xa = decimalSuffix(sol.x0);
      big = `x = ${xh}${xa}`;
      small = `Rozwiązanie równania. Sprawdź, że po podstawieniu obie strony są równe.`;
      lineOpts = { kind: 'eq', x0: rNum(sol.x0), label: `x = ${xp}`, aria: `rozwiązanie x = ${xp}` };
      target = sol.x0;
    } else if (sol.kind === 'ray') {
      const xh = rHTML(sol.x0), xp = rPlain(sol.x0), xa = decimalSuffix(sol.x0);
      big = intervalHTML(sol.symOut, xh);
      small = `Nierówność spełniona dla x ${sol.symOut} ${xh}${xa}.`;
      lineOpts = { kind: 'ray', sym: sol.symOut, x0: rNum(sol.x0), label: `x ${sol.symOut} ${xp}`, aria: `rozwiązanie x ${sol.symOut} ${xp}` };
      target = (sol.symOut === '<' || sol.symOut === '≤') ? rSub(sol.x0, RQ1) : rAdd(sol.x0, RQ1);
    } else if (sol.kind === 'all') {
      big = 'x ∈ ℝ';
      small = mode === 'eq' ? 'Tożsamość — każde x spełnia równanie.' : 'Nierówność spełnia każda liczba rzeczywista.';
      lineOpts = { kind: 'all', label: 'x ∈ ℝ', aria: 'cała oś, wszystkie liczby rzeczywiste' };
      target = RQ0;
    } else {
      big = 'brak rozwiązań';
      small = mode === 'eq' ? 'Równanie sprzeczne — żadne x go nie spełnia.' : 'Żadna liczba nie spełnia nierówności.';
      lineOpts = { kind: 'none', label: 'brak rozwiązań', aria: 'brak rozwiązań' };
      target = null;
    }
    drawLine(lineOpts);
    out.innerHTML = `<div class="big">${big}</div><span class="small">${small}</span>`;

    solveTarget = target;
    if (target === null) {
      solveBtn.disabled = true;
      solveBtn.textContent = 'Brak rozwiązania do pokazania';
    } else {
      solveBtn.disabled = false;
      if (mode === 'eq') solveBtn.textContent = 'Ustaw x = rozwiązanie';
      else if (sol.kind === 'all') solveBtn.textContent = 'Ustaw dowolne x (np. 0)';
      else solveBtn.textContent = 'Ustaw x spełniające nierówność';
    }

    // sugerowany krok
    const L = sides.L;
    let sug = null, sugLabel = '';
    if (!rIsZero(L.b)) {
      const k = L.b;
      const positive = k[0] > 0;
      const mag = positive ? k : rNeg(k);
      sug = { op: 'sub', k };
      sugLabel = `Sugerowany krok: ${positive ? 'Odejmij' : 'Dodaj'} ${rPlain(mag)} ${positive ? 'od' : 'do'} obu stron`;
    } else if (!rIsZero(L.a) && !(L.a[0] === 1 && L.a[1] === 1)) {
      const neg = L.a[0] < 0;
      sug = { op: 'div', k: L.a };
      sugLabel = `Sugerowany krok: Podziel obie strony przez ${rPar(L.a)}${mode === 'ineq' && neg ? ' — odwróć znak!' : ''}`;
    }
    suggest = sug;
    if (sug) {
      suggestBtn.disabled = false;
      suggestBtn.textContent = sugLabel;
    } else {
      suggestBtn.disabled = true;
      if (rIsZero(L.a) && rIsZero(L.b)) {
        suggestBtn.textContent = mode === 'eq'
          ? (rIsZero(sides.R.b) ? 'Gotowe! 0 = 0 (tożsamość)' : 'Współczynnik przy x to 0 — brak kroku')
          : 'Współczynnik przy x to 0 — sprawdź wynik na osi';
      } else if (L.a[0] === 1 && L.a[1] === 1) {
        suggestBtn.textContent = mode === 'eq'
          ? `Gotowe! x = ${rPlain(sides.R.b)}`
          : `Gotowe! x ${rel} ${rPlain(sides.R.b)}`;
      } else {
        suggestBtn.textContent = 'Brak sugerowanego kroku';
      }
    }

    // historia
    if (!history.length) {
      historyEl.innerHTML = `<li class="op-hist-empty">Historia pojawi się tutaj po pierwszej operacji.</li>`;
    } else {
      historyEl.innerHTML = history.map(h => `<li class="op-hist-item${h.flip ? ' flip' : ''}">
        <div class="op-hist-desc">${h.desc}</div>
        <div class="op-hist-eq">${linRatHTML(h.before.L.a, h.before.L.b)} ${h.beforeRel} ${linRatHTML(h.before.R.a, h.before.R.b)} <span class="op-hist-arrow">→</span> ${linRatHTML(h.after.L.a, h.after.L.b)} <span class="${h.flip ? 'op-hist-newrel' : ''}">${h.afterRel}</span> ${linRatHTML(h.after.R.a, h.after.R.b)}</div>
      </li>`).join('');
    }
  }

  function resetSides(clearMessage = true) {
    sides = {
      L: { a: fracPair(+aIn.value, 1), b: fracPair(+bIn.value, 1) },
      R: { a: [0, 1], b: fracPair(+cIn.value, 1) }
    };
    rel = mode === 'ineq' ? sym : '=';
    history = [];
    if (clearMessage) setMsg('', '');
    renderAll();
  }

  function applyOperation(opName, k) {
    if (!k) {
      setMsg('error', 'Wpisz poprawną liczbę.');
      return;
    }
    if (opName === 'div' && rIsZero(k)) {
      setMsg('error', '<strong>Nie wolno dzielić przez 0!</strong> Dzielenie którejkolwiek strony przez 0 jest zabronione — nie da się wykonać tej operacji.');
      return;
    }
    if (opName === 'mul' && rIsZero(k)) {
      setMsg('error', '<strong>Nie mnożymy przez 0!</strong> Po pomnożeniu obu stron przez 0 dostalibyśmy 0 = 0 i zgubilibyśmy informację o równaniu.');
      return;
    }
    if ((opName === 'add' || opName === 'sub') && rIsZero(k)) {
      setMsg('info', 'Dodanie lub odjęcie 0 niczego nie zmienia.');
      return;
    }
    if ((opName === 'mul' || opName === 'div') && k[0] === k[1] && k[1] !== 0) {
      setMsg('info', 'Mnożenie lub dzielenie przez 1 niczego nie zmienia.');
      return;
    }

    const before = { L: cloneSide(sides.L), R: cloneSide(sides.R), rel };
    let desc = '', flip = false;
    if (opName === 'add' || opName === 'sub') {
      const delta = opName === 'add' ? k : rNeg(k);
      const mag = delta[0] >= 0 ? delta : rNeg(delta);
      desc = `${delta[0] > 0 ? 'Dodajemy' : 'Odejmujemy'} ${rPlain(mag)} ${delta[0] > 0 ? 'do' : 'od'} obu stron`;
      sides = {
        L: { a: [...sides.L.a], b: rAdd(sides.L.b, delta) },
        R: { a: [...sides.R.a], b: rAdd(sides.R.b, delta) }
      };
    } else {
      const factor = opName === 'mul' ? k : rDiv(RQ1, k);
      desc = `${opName === 'mul' ? 'Mnożymy' : 'Dzielimy'} obie strony przez ${rPar(k)}`;
      if (mode === 'ineq' && k[0] < 0) {
        rel = flipRel(rel);
        flip = true;
        desc += ' — odwracamy znak nierówności';
      }
      const applyF = s => ({ a: rMul(s.a, factor), b: rMul(s.b, factor) });
      sides = { L: applyF(sides.L), R: applyF(sides.R) };
    }
    history.push({ desc, before, after: { L: cloneSide(sides.L), R: cloneSide(sides.R) }, beforeRel: before.rel, afterRel: rel, flip });
    renderAll();

    // animacje: podświetlenie obu stron i ewentualne odwrócenie znaku
    [sideL, sideR].forEach(el => { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); });
    if (flip) {
      sideRel.classList.remove('flip');
      void sideRel.offsetWidth;
      sideRel.classList.add('flip');
      setMsg('warn', `<strong>Uwaga!</strong> ${opName === 'mul' ? 'Mnożymy' : 'Dzielimy'} nierówność przez liczbę ujemną ${rPar(k)}, więc znak zmienia się z <strong>${before.rel}</strong> na <strong>${rel}</strong>.`);
    } else {
      sideRel.classList.remove('flip');
      setMsg('ok', `Ta sama operacja po obu stronach: ${desc}. ${mode === 'eq' ? 'Równanie pozostaje w równowadze.' : `Znak nierówności się nie zmienia (${rel}).`}`);
    }
  }

  // zdarzenia
  modeBtns.forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.mode;
    modeBtns.forEach(xb => xb.setAttribute('aria-pressed', xb === b ? 'true' : 'false'));
    relSeg.hidden = mode !== 'ineq';
    resetSides();
  }));
  relBtns.forEach(b => b.addEventListener('click', () => {
    sym = b.dataset.rel;
    relBtns.forEach(xb => xb.setAttribute('aria-pressed', xb === b ? 'true' : 'false'));
    if (mode === 'ineq') resetSides();
  }));
  [aIn, bIn, cIn].forEach(inp => inp.addEventListener('input', () => resetSides()));
  xIn.addEventListener('input', () => {
    const raw = +xIn.value;
    if (!Number.isFinite(raw)) return;
    const cents = Math.round(raw * 100);
    xRat = fracPair(cents, 100);
    const snapped = rNum(xRat);
    if (Math.abs(snapped - raw) > 1e-12) xIn.value = String(snapped);
    renderAll();
  });
  solveBtn.addEventListener('click', () => {
    if (!solveTarget) return;
    xRat = solveTarget;
    x = rNum(xRat);
    xIn.value = String(x);
    renderAll();
  });
  opBtns.forEach(b => b.addEventListener('click', () => {
    op = b.dataset.op;
    opBtns.forEach(xb => xb.setAttribute('aria-pressed', xb === b ? 'true' : 'false'));
  }));
  opApply.addEventListener('click', () => {
    const k = rParse(opK.value);
    if (!k) { setMsg('error', 'Wpisz poprawną liczbę (np. 3, −2, 0,5).'); return; }
    applyOperation(op, k);
  });
  opK.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); opApply.click(); } });
  suggestBtn.addEventListener('click', () => {
    if (!suggest) return;
    applyOperation(suggest.op, suggest.k);
  });
  resetBtn.addEventListener('click', () => resetSides());

  resetSides();
};

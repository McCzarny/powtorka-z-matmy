/* ============================================================
   Zeszyt w kratkę – wspólne pomocniki i stare działy quizu
   ============================================================ */
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[R(0, a.length - 1)];
const shuffle = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = R(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));

const MINUS = '−';
const numStr = n => String(n).replace('-', MINUS);
const par = n => (n < 0 ? '(' + numStr(n) + ')' : String(n));

/* liczba z polskim przecinkiem, bez zbędnych zer na końcu */
function roundDp(x, dp = 2) {
  const f = 10 ** dp;
  const r = Math.round(x * f) / f;
  return Object.is(r, -0) ? 0 : r;
}
function fmtPl(x, dp = 2) {
  let s = roundDp(x, dp).toFixed(dp);
  if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
  return s.replace('-', MINUS).replace('.', ',');
}

/* ułamki (nowe działy) – zwracają skróconą parę [licznik, mianownik] */
function fracPair(n, d = 1) {
  if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) return [NaN, 1];
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(Math.abs(n), d) || 1;
  return [n / g, d / g];
}
function fracHTML(n, d = 1) {
  const [a, b] = fracPair(n, d);
  if (!Number.isFinite(a)) return '?';
  if (b === 1) return numStr(a);
  return (a < 0 ? MINUS : '') + `<span class="f"><span>${Math.abs(a)}</span><span>${b}</span></span>`;
}
function fracPlain(n, d = 1) {
  const [a, b] = fracPair(n, d);
  if (b === 1) return numStr(a);
  return (a < 0 ? MINUS : '') + `${Math.abs(a)}/${b}`;
}

/* listy 4 unikalnych odpowiedzi: poprawna zawsze na indeksie 0 */
function numOpts(correct, candidates, fmt = v => numStr(v), min = -Infinity) {
  const out = [];
  const seen = new Set();
  const add = v => {
    if (typeof v !== 'number' || !Number.isFinite(v) || v < min - 1e-12) return;
    v = Math.round(v * 1e6) / 1e6;
    const k = String(v);
    if (seen.has(k)) return;
    seen.add(k);
    out.push(v);
  };
  add(correct);
  candidates.forEach(add);
  let k = 1;
  while (out.length < 4 && k < 200) {
    add(correct + k);
    add(correct - k);
    k++;
  }
  return out.slice(0, 4).map(fmt);
}
function fracOpts(correct, candidates, min = -Infinity) {
  const out = [];
  const seen = new Set();
  const add = p => {
    if (!p || !Number.isFinite(p[0]) || !Number.isFinite(p[1]) || p[1] === 0) return;
    const q = fracPair(p[0], p[1]);
    if (q[0] / q[1] < min - 1e-12) return;
    const k = q[0] + '/' + q[1];
    if (seen.has(k)) return;
    seen.add(k);
    out.push(q);
  };
  add(correct);
  candidates.forEach(add);
  let k = 1;
  while (out.length < 4 && k < 100) {
    add([correct[0] + k, correct[1]]);
    add([correct[0] - k, correct[1]]);
    add([correct[0], correct[1] + k]);
    k++;
  }
  return out.slice(0, 4).map(([n, d]) => fracHTML(n, d));
}
function textOpts(correct, candidates, fallback = []) {
  const out = [];
  const seen = new Set();
  const add = s => {
    if (typeof s !== 'string' || !s || seen.has(s)) return;
    seen.add(s);
    out.push(s);
  };
  add(correct);
  candidates.forEach(add);
  fallback.forEach(add);
  return out.slice(0, 4);
}

/* zapis wyrażenia liniowego ax + b z ładnym minusem */
function linStr(a, b) {
  let s = '';
  if (a !== 0) s = a === 1 ? 'x' : a === -1 ? MINUS + 'x' : numStr(a) + 'x';
  if (b !== 0) {
    if (!s) s = numStr(b);
    else s += (b > 0 ? ' + ' : ' ' + MINUS + ' ') + Math.abs(b);
  }
  if (!s) s = '0';
  return s;
}

/* ============================================================
   KOLEJNOŚĆ DZIAŁAŃ (kod z pierwotnej wersji strony)
   ============================================================ */
const SYM = { '+': '+', '-': '−', '*': '·', '/': ':', '^': '^' };
const PREC = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 3 };
const calc = (o, a, b) => (o == '+' ? a + b : o == '-' ? a - b : o == '*' ? a * b : o == '/' ? a / b : a ** b);
const val = n => (n.o ? calc(n.o, val(n.l), val(n.r)) : n.v);
function build(n, ops) {
  if (!n) return { v: R(2, 9) };
  const a = R(0, n - 1), o = pick(ops);
  let l = build(a, ops), r = build(n - 1 - a, ops);
  if (o == '/' && !l.o) { const d = val(r); l = { v: d * R(2, 9) }; }
  return { o, l, r };
}
const valid = n => {
  if (!n.o) return true;
  if (!valid(n.l) || !valid(n.r)) return false;
  const a = val(n.l), b = val(n.r), x = calc(n.o, a, b);
  return Number.isInteger(x) && x >= 0 && x <= 200 && !(n.o == '/' && b < 2) && !(n.o == '*' && (a < 2 || b < 2));
};
/* rysuje wyrażenie i zbiera działania gotowe do wykonania */
function draw(n, target, list = [], depth = 0) {
  if (!n.o) return String(n.v);
  const side = (c, right) => {
    const par = c.o && (n.o == '^' || PREC[c.o] < PREC[n.o] || (right && PREC[c.o] == PREC[n.o]));
    const s = draw(c, target, list, depth + (par ? 1 : 0));
    return par ? '(' + s + ')' : s;
  };
  const l = side(n.l, false);
  const s = n.o == '^' ? l + '<sup>' + n.r.v + '</sup>' : l + ' ' + SYM[n.o] + ' ' + side(n.r, true);
  if (!n.l.o && !n.r.o) list.push({ n, depth, order: list.length });
  return n === target ? '<span class="hl">' + s + '</span>' : s;
}
function orderSteps(tree) {
  const t = structuredClone(tree), steps = [];
  while (t.o) {
    const list = [];
    draw(t, null, list);
    list.sort((a, b) => b.depth - a.depth || PREC[b.n.o] - PREC[a.n.o] || a.order - b.order);
    const { n, depth } = list[0], a = n.l.v, b = n.r.v, x = calc(n.o, a, b);
    const what = { '^': 'potęga', '*': 'mnożenie', '/': 'dzielenie', '+': 'dodawanie', '-': 'odejmowanie' }[n.o];
    const work = n.o == '^' ? `${a}<sup>${b}</sup> = ${Array(b).fill(a).join(' · ')} = ${x}` : `${a} ${SYM[n.o]} ${b} = ${x}`;
    steps.push({ m: draw(t, n), note: (depth ? 'Najpierw nawias. ' : '') + `Teraz ${what}: ${work}` });
    delete n.o; delete n.l; delete n.r; n.v = x;
  }
  steps.push({ m: '= ' + t.v, note: 'Wynik' });
  return steps;
}
/* typowy błąd: liczenie od lewej do prawej */
function leftToRight(t) {
  const seq = [];
  (function walk(n) {
    if (!n.o || n.o == '^') { seq.push(val(n)); return; }
    walk(n.l); seq.push(n.o); walk(n.r);
  })(t);
  let x = seq[0];
  for (let i = 1; i < seq.length; i += 2) x = calc(seq[i], x, seq[i + 1]);
  return x;
}
function orderQuestion(level) {
  let t, s;
  do {
    t = build(Math.min(level + 1, 3), ['+', '-', '*', '/']);
    if (level == 3) {
      const p = {
        o: '^',
        l: pick([{ v: R(2, 5) }, { o: pick(['+', '-']), l: { v: R(2, 7) }, r: { v: R(1, 4) } }]),
        r: { v: 2 }
      };
      t = { o: pick(['+', '-', '*']), l: t.l, r: { o: pick(['+', '-']), l: p, r: t.r } };
    }
    s = draw(t);
  } while (!valid(t) || !/[·:<]/.test(s) || (level == 1 && s.includes('(')) || (level == 2 && !s.includes('(')) || (level == 3 && val(t) > 200));
  const x = val(t), wrong = [leftToRight(t)];
  const opts = [x, ...wrong.filter(w => Number.isInteger(w) && w >= 0 && w != x)];
  while (opts.length < 4) {
    const w = x + pick([-10, -6, -4, -2, -1, 1, 2, 3, 5, 10]);
    if (w >= 0 && !opts.includes(w)) opts.push(w);
  }
  return { q: s + ' = ?', opts: opts.map(String), steps: orderSteps(t) };
}

/* ============================================================
   UŁAMKI (kod z pierwotnej wersji strony)
   ============================================================ */
const F = (n, d) => `<span class="f"><span>${n}</span><span>${d}</span></span>`;
const simp = (n, d) => { const g = gcd(n, d) || 1; return [n / g, d / g]; };
const show = ([n, d]) => (d == 1 ? String(n) : n < d ? F(n, d) : n % d ? Math.floor(n / d) + F(n % d, d) : String(n / d));
const bar = (a, d, b = 0) => (d > 24 ? '' : Array.from({ length: Math.max(1, Math.ceil((a + b) / d)) }, (_, k) => '<div class="bar">' + Array.from({ length: d }, (_, i) => { const p = k * d + i; return `<i class="${p < a ? 'a' : p < a + b ? 'b' : ''}"></i>`; }).join('') + '</div>').join(''));
function fraction(level) {
  const d = R(2, level == 1 ? 6 : level == 2 ? 8 : 12);
  let n = R(1, d - 1);
  if (level == 3 && Math.random() < .6) n += d * R(1, 2);
  return simp(n, d);
}
function fracQuestion(op, level) {
  let A = fraction(level), B = fraction(level);
  if (level == 1 && (op == '+' || op == '-')) { const d = R(3, 10); A = [R(1, d - 1), d]; B = [R(1, d - 1), d]; }
  if (op == '-' && A[0] * B[1] < B[0] * A[1]) [A, B] = [B, A];
  const [a, b] = A, [c, d] = B;
  const steps = [], sym = { '+': '+', '-': '−', '*': '·', '/': ':' }[op];
  const q = `${show(A)} ${sym} ${show(B)}`;
  if (A[0] > b || c > d) steps.push({ m: `${F(a, b)} ${sym} ${F(c, d)}`, note: 'Liczby mieszane zamieniamy na ułamki niewłaściwe.' });
  let x, y, mist;
  if (op == '+' || op == '-') {
    const L = b * d / gcd(b, d), p = a * L / b, r = c * L / d;
    x = op == '+' ? p + r : p - r; y = L;
    steps.push({
      m: `${F(p, L)} ${sym} ${F(r, L)}`,
      note: b == d ? 'Mianowniki są takie same.' : `Sprowadzamy do wspólnego mianownika ${L}: pierwszy ułamek rozszerzamy przez ${L / b}, drugi przez ${L / d}.`,
      pic: bar(p, L) + bar(r, L)
    });
    steps.push({
      m: `${F(`${p} ${sym} ${r}`, L)} = ${F(x, L)}`,
      note: (op == '+' ? 'Dodajemy' : 'Odejmujemy') + ' liczniki, mianownik zostaje.',
      pic: op == '+' ? bar(p, L, r) : bar(x, L)
    });
    mist = [[op == '+' ? a + c : Math.abs(a - c), op == '+' ? b + d : Math.abs(b - d) || b], [op == '+' ? a + c : Math.abs(a - c), L]];
  } else {
    let e = c, f = d;
    if (op == '/') {
      e = d; f = c;
      steps.push({ m: `${F(a, b)} · <span class="hl">${F(e, f)}</span>`, note: 'Dzielenie to mnożenie przez odwrotność drugiego ułamka.' });
    }
    x = a * e; y = b * f;
    steps.push({ m: `${F(`${a} · ${e}`, `${b} · ${f}`)} = ${F(x, y)}`, note: 'Mnożymy licznik przez licznik, mianownik przez mianownik.' });
    mist = op == '/' ? [[a * c, b * d], [b * c, a * d]] : [[a * d, b * c], [a + c, b + d]];
  }
  const res = simp(x, y), g = gcd(x, y);
  if (g > 1 && x) steps.push({ m: `${F(x, y)} = ${show(res)}`, note: `Skracamy przez ${g}` + (res[0] > res[1] && res[1] > 1 ? ' i wyłączamy całości.' : '.') });
  else if (x > y && y > 1) steps.push({ m: `${F(x, y)} = ${show(res)}`, note: 'Wyłączamy całości.' });
  steps.push({ m: '= ' + show(res), note: 'Wynik' });
  const vals = [res], add = ([n, m]) => {
    if (vals.length < 4 && m > 0 && n >= 0) {
      const s = simp(n, m);
      if (!vals.some(v => v[0] * s[1] == s[0] * v[1])) vals.push(s);
    }
  };
  mist.forEach(add);
  while (vals.length < 4) add([res[0] + pick([-2, -1, 1, 2, 3]), res[1] + pick([0, 0, 1, 2])]);
  return { q: q + ' = ?', opts: vals.map(show), steps };
}

const OLD_TOPICS = [
  { id: 'kolejnosc', name: 'Kolejność działań', make: orderQuestion },
  { id: 'ulamki-dodawanie', name: 'Dodawanie ułamków', make: l => fracQuestion('+', l) },
  { id: 'ulamki-odejmowanie', name: 'Odejmowanie ułamków', make: l => fracQuestion('-', l) },
  { id: 'ulamki-mnozenie', name: 'Mnożenie ułamków', make: l => fracQuestion('*', l) },
  { id: 'ulamki-dzielenie', name: 'Dzielenie ułamków', make: l => fracQuestion('/', l) }
];

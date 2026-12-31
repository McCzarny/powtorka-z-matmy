/* ============================================================
   NOWE DZIAŁY – losowe zadania z rozwiązaniami krok po kroku
   Każdy generator zwraca {q, opts:[POPRAWNA, 3 błędne], steps}
   ============================================================ */

const rawF = (n, d) => F(n, d); // nieskrócony ułamek w kroku rozwiązania

/* ============================================================
   1. PROCENTY
   ============================================================ */
function nearWrongs(correct, pool, minRatio = 0.45, maxRatio = 2.05) {
  const seen = new Set([roundDp(correct, 2).toFixed(2)]);
  const out = [];
  for (const raw of shuffle(pool.slice())) {
    if (typeof raw !== 'number' || !Number.isFinite(raw)) continue;
    const v = roundDp(raw, 2);
    if (v <= 0 || v < correct * minRatio - 1e-9 || v > correct * maxRatio + 1e-9) continue;
    const key = v.toFixed(2);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(v);
    if (out.length === 3) break;
  }
  // awaryjnie: wartości blisko wyniku, gdyby pula nie dała trzech różnych liczb
  let step = Math.max(1, roundDp(correct * 0.08, 2));
  let guard = 0;
  while (out.length < 3 && guard++ < 60) {
    for (const v of [correct - step, correct + step]) {
      const vv = roundDp(v, 2);
      if (vv > 0 && Math.abs(vv - correct) > 1e-9 && !seen.has(vv.toFixed(2))) {
        seen.add(vv.toFixed(2));
        out.push(vv);
        if (out.length === 3) break;
      }
    }
    step = roundDp(step * 1.5, 2) || 1;
  }
  return out;
}

/* Różnorodne, realistyczne liczby — bez wielokrotności 100 */
const PCT_NUMBERS = [
  35, 36, 40, 45, 48, 50, 55, 60, 64, 65, 70, 72, 75, 80, 84, 85, 90, 95, 96,
  120, 125, 140, 150, 160, 175, 180, 210, 225, 240, 250, 270, 280, 320, 350,
  360, 375, 420, 440, 450, 480, 525, 540, 560, 625, 640, 720, 750, 840
];
/* Procenty, które są prostymi ułamkami zwykłymi */
const PCT_SIMPLE = [
  { p: 5, a: 1, b: 20 },
  { p: 10, a: 1, b: 10 },
  { p: 20, a: 1, b: 5 },
  { p: 25, a: 1, b: 4 },
  { p: 40, a: 2, b: 5 },
  { p: 50, a: 1, b: 2 },
  { p: 60, a: 3, b: 5 },
  { p: 75, a: 3, b: 4 },
  { p: 80, a: 4, b: 5 }
];
/* Procenty do rozkładu na 10% + 5%, 3 · 10%, 25% + 10%, 50% − 5% lub mnożenia przez ułamek dziesiętny */
const PCT_NON_SIMPLE = [
  { p: 15, kind: 'sum', parts: [10, 5] },
  { p: 30, kind: 'times10', times: 3 },
  { p: 70, kind: 'times10', times: 7 },
  { p: 35, kind: 'sum', parts: [25, 10] },
  { p: 45, kind: 'diff', from: 50, minus: 5 },
  { p: 55, kind: 'sum', parts: [50, 5] },
  { p: 12, kind: 'dec' }, { p: 14, kind: 'dec' }, { p: 16, kind: 'dec' }, { p: 18, kind: 'dec' },
  { p: 22, kind: 'dec' }, { p: 24, kind: 'dec' }, { p: 28, kind: 'dec' }, { p: 32, kind: 'dec' }, { p: 65, kind: 'dec' }
];
/* Procenty używane w pytaniu „Jakim procentem liczby A jest liczba B?” */
const PCT_WHAT = [
  { p: 10, a: 1, b: 10 }, { p: 20, a: 1, b: 5 }, { p: 25, a: 1, b: 4 }, { p: 30, a: 3, b: 10 }, { p: 40, a: 2, b: 5 },
  { p: 50, a: 1, b: 2 }, { p: 60, a: 3, b: 5 }, { p: 70, a: 7, b: 10 }, { p: 75, a: 3, b: 4 }, { p: 80, a: 4, b: 5 }
];

function pctPickX(pred) {
  const xs = PCT_NUMBERS.filter(pred);
  return xs.length ? pick(xs) : pick(PCT_NUMBERS);
}
function pctFractionWrongs(p, x, y, a, b) {
  const onePart = x / b;
  const onePct = x / 100;
  return [
    y + onePart, y - onePart,           // o jedną część ułamka
    y + p, y - p,                      // procent potraktowany jak kwota
    y + onePct, y - onePct,            // omyłka o 1 punkt procentowy
    x / (b - 1), x / (b + 1),          // zły mianownik ułamka
    x * a / (b - 1), x * a / (b + 1),
    x - y,                             // dopełnienie do 100%
    y * 1.1, y * 0.9
  ];
}

/* Ile wynosi p% liczby x — metoda ułamka zwykłego */
function percentOfSimple() {
  const { p, a, b } = pick(PCT_SIMPLE);
  const x = pctPickX(v => v % b === 0);
  const y = x * a / b;
  const wrongs = nearWrongs(y, pctFractionWrongs(p, x, y, a, b), 0.45, 2.05);
  const calc = a === 1
    ? `${fracHTML(a, b)} z ${x} = ${x} : ${b} = ${y}`
    : `${fracHTML(a, b)} z ${x} = (${x} : ${b}) · ${a} = ${x / b} · ${a} = ${y}`;
  const note = a === 1
    ? `Dzielimy liczbę przez mianownik ułamka (${b}): ${x} : ${b} = ${y}.`
    : `Najpierw dzielimy przez mianownik (${b}): ${x} : ${b} = ${x / b}, potem mnożymy przez licznik (${a}): ${x / b} · ${a} = ${y}.`;
  return {
    q: `Ile wynosi ${p}% liczby ${x}?`,
    opts: numOpts(y, wrongs, v => fmtPl(v)),
    steps: [
      { m: `${p}% = ${F(p, 100)} = ${fracHTML(a, b)}`, note: `Zamieniamy procent na ułamek i skracamy: ${p}% = ${p}/100 = ${fracHTML(a, b)}.` },
      { m: calc, note },
      { m: `= ${y}`, note: 'Wynik' }
    ]
  };
}

/* Ile wynosi p% liczby x — rozkład procentu lub ułamek dziesiętny */
function percentOfNonSimple() {
  const cfg = pick(PCT_NON_SIMPLE);
  const { p } = cfg;
  const x = pctPickX(cfg.kind === 'dec'
    ? (p === 65 ? v => v % 20 === 0 : v => v % 5 === 0)
    : v => v % 20 === 0);
  const y = roundDp(p * x / 100, 2);
  const pool = [
    y + x / 100, y - x / 100,        // o 1 punkt procentowy
    y + x / 20, y - x / 20,          // o 5 punktów procentowych
    y + x / 10, y - x / 10,          // o 10 punktów procentowych
    y + p, y - p,                    // procent jako kwota
    x - y,                           // dopełnienie do 100%
    roundDp(p * x / 10, 2),          // przesunięcie przecinka (10 razy za dużo)
    roundDp(p * x / 1000, 2),        // podzielone przez 1000
    roundDp(x * (p + 10) / 100, 2),
    roundDp(x * (p - 10) / 100, 2)
  ];
  const wrongs = nearWrongs(y, pool, 0.45, 2.05);
  const yTxt = fmtPl(y);
  let steps;
  if (cfg.kind === 'dec') {
    const dec = fmtPl(p / 100, 2);
    steps = [
      { m: `${p}% = ${p}/100 = ${dec}`, note: `Zamieniamy procent na ułamek dziesiętny: ${p}% = ${dec}.` },
      { m: `${dec} · ${x} = ${yTxt}`, note: `Mnożymy liczbę przez ułamek dziesiętny ${dec}: ${dec} · ${x} = ${yTxt}.` },
      { m: `= ${yTxt}`, note: 'Wynik' }
    ];
  } else if (cfg.kind === 'times10') {
    const ten = x / 10;
    steps = [
      { m: `10% z ${x} = ${x} : 10 = ${ten}`, note: '10% to dziesiąta część liczby — dzielimy przez 10.' },
      { m: `${p}% = ${cfg.times} · 10%`, note: `${p}% to ${cfg.times} razy więcej niż 10%.` },
      { m: `${p}% z ${x} = ${cfg.times} · ${ten} = ${yTxt}`, note: `Bierzemy ${cfg.times} dziesiątych części liczby: ${cfg.times} · ${ten} = ${yTxt}.` },
      { m: `= ${yTxt}`, note: 'Wynik' }
    ];
  } else {
    const parts = cfg.kind === 'sum' ? cfg.parts : [cfg.from, cfg.minus];
    const signSym = cfg.kind === 'sum' ? '+' : '−';
    const valOf = q => q === 50 ? x / 2 : q === 25 ? x / 4 : q === 10 ? x / 10 : q === 5 ? x / 20 : roundDp(x * q / 100, 2);
    const exprOf = q => q === 50 ? `${x} : 2` : q === 25 ? `${x} : 4` : q === 10 ? `${x} : 10` : `${x} : 20`;
    const noteOf = q => q === 50 ? '50% to połowa liczby (dzielimy przez 2)'
      : q === 25 ? '25% to ćwierć liczby (dzielimy przez 4)'
      : q === 10 ? '10% to dziesiąta część liczby (dzielimy przez 10)'
      : '5% to dwudziesta część liczby (dzielimy przez 20), czyli połowa z 10%';
    const vals = parts.map(valOf);
    const valTxt = vals.map(v => fmtPl(v));
    const combine = cfg.kind === 'sum' ? `${valTxt[0]} + ${valTxt[1]} = ${yTxt}` : `${valTxt[0]} − ${valTxt[1]} = ${yTxt}`;
    steps = [
      { m: `${p}% = ${parts[0]}% ${signSym} ${parts[1]}%`, note: cfg.kind === 'sum' ? `Rozkładamy ${p}% na dwie łatwe części: ${parts[0]}% + ${parts[1]}%.` : `Liczymy ${p}% jako różnicę: ${parts[0]}% − ${parts[1]}%.` },
      { m: `${parts[0]}% z ${x} = ${exprOf(parts[0])} = ${valTxt[0]} oraz ${parts[1]}% z ${x} = ${exprOf(parts[1])} = ${valTxt[1]}`, note: `${noteOf(parts[0])}, a ${noteOf(parts[1])}.` },
      { m: `${p}% z ${x} = ${combine}`, note: cfg.kind === 'sum' ? `Dodajemy obliczone części: ${valTxt[0]} + ${valTxt[1]} = ${yTxt}.` : `Odejmujemy mniejszą część od większej: ${valTxt[0]} − ${valTxt[1]} = ${yTxt}.` },
      { m: `= ${yTxt}`, note: 'Wynik' }
    ];
  }
  return { q: `Ile wynosi ${p}% liczby ${x}?`, opts: numOpts(y, wrongs, v => fmtPl(v)), steps };
}

/* Cena po obniżce lub podwyżce — mnożenie przez ułamek / współczynnik */
function percentPriceChange() {
  const p = pick([5, 10, 12, 15, 20, 25, 30, 35, 40, 45, 50]);
  const up = Math.random() < 0.5;
  const sign = up ? 1 : -1;
  const baseOk = PCT_NUMBERS.filter(v => (v * p) % 100 === 0);
  const nice = baseOk.filter(v => ((v + sign * v * p / 100) % 100) !== 0);
  const price = pick(nice.length ? nice : baseOk);
  const change = price * p / 100;
  const now = price + sign * change;
  const item = pick(['roweru', 'telewizora', 'plecaka', 'kurtki', 'książki', 'zegarka']);
  const pool = [
    price,                                     // pomylenie ceny przed/po
    price - sign * change,                     // zły kierunek zmiany
    price + sign * p,                          // procent jako złotówki
    price - sign * p,
    price + sign * roundDp(change / 10, 2),    // przesunięcie przecinka w kwocie zmiany
    price + sign * roundDp(change / 2, 2),     // połowa zmiany
    price + sign * roundDp(change * 2, 2),     // podwojona zmiana
    price + sign * roundDp(price / 100, 2),    // omyłka o 1% ceny
    price + sign * roundDp(price / 10, 2),     // omyłka o 10% ceny
    change                                     // podanie samej kwoty zmiany
  ];
  const wrongs = nearWrongs(now, pool, 0.45, 2.05);
  const factorNum = up ? 100 + p : 100 - p;
  const [fn, fd] = fracPair(factorNum, 100);
  let steps;
  if (fd <= 10) {
    steps = [
      { m: `${factorNum}% = ${fracHTML(fn, fd)}`, note: `${up ? 'Podwyżka' : 'Obniżka'} o ${p}%: nowa cena to ${factorNum}% starej ceny, czyli ułamek ${fracHTML(fn, fd)}.` },
      fn === 1
        ? { m: `${fracHTML(fn, fd)} · ${price} zł = ${price} : ${fd} = ${now} zł`, note: `Mnożymy cenę przez ułamek: dzielimy przez mianownik ${fd} — ${price} : ${fd} = ${now} zł.` }
        : { m: `${fracHTML(fn, fd)} · ${price} zł = (${price} : ${fd}) · ${fn} = ${price / fd} · ${fn} = ${now} zł`, note: `Mnożymy cenę przez ułamek: dzielimy przez mianownik ${fd}, potem mnożymy przez licznik ${fn}.` },
      { m: `= ${now} zł`, note: `Nowa cena jest ${up ? 'wyższa' : 'niższa'} o ${change} zł od starej (${price} zł).` }
    ];
  } else {
    const factor = fmtPl(factorNum / 100, 2);
    steps = [
      { m: `${factorNum}% = ${factor}`, note: `${up ? 'Podwyżka' : 'Obniżka'} o ${p}%: nowa cena to ${factorNum}% starej ceny, czyli mnożymy przez ${factor}.` },
      { m: `${factor} · ${price} zł = ${now} zł`, note: `Mnożymy cenę przez ułamek dziesiętny ${factor}.` },
      { m: `= ${now} zł`, note: `Nowa cena jest ${up ? 'wyższa' : 'niższa'} o ${change} zł od starej (${price} zł).` }
    ];
  }
  return {
    q: `Cena ${item} wynosiła ${price} zł. Cenę ${up ? 'podwyższono' : 'obniżono'} o ${p}%. Ile teraz kosztuje?`,
    opts: numOpts(now, wrongs, v => fmtPl(v) + ' zł', 0),
    steps
  };
}

/* Cena przed obniżką — dzielenie przez ułamek / mnożenie przez odwrotność */
function percentBeforeDiscount() {
  const p = pick([10, 15, 20, 25, 30, 35, 40, 45, 50]);
  const ok = v => (v * p) % 100 === 0 && (v * (100 - p)) % 100 === 0;
  const nice = PCT_NUMBERS.filter(v => ok(v) && ((v * (100 - p) / 100) % 100 !== 0));
  const before = pick(nice.length ? nice : PCT_NUMBERS.filter(ok));
  const after = before * (100 - p) / 100;
  const pool = [
    after,                                // pomylenie ceny przed/po
    after * (1 + p / 100),                // dodanie p% do ceny po obniżce
    after * (1 - p / 100),                // kolejna obniżka
    after * 100 / (100 + p),              // zły mianownik: 100 + p
    after * 100 / p,                      // dzielenie przez sam procent
    after + p, after - p                  // procenty jako złotówki
  ];
  const wrongs = nearWrongs(before, pool, 0.45, 1.15);
  const [fn, fd] = fracPair(100 - p, 100);
  let steps;
  if (fd <= 10) {
    steps = [
      { m: `${100 - p}% = ${fracHTML(fn, fd)}`, note: `Po obniżce o ${p}% zostaje ${100 - p}% ceny początkowej, czyli ${fracHTML(fn, fd)} · x = ${after} zł.` },
      { m: `x = ${after} : ${fracHTML(fn, fd)} = ${after} · ${fracHTML(fd, fn)} = ${before} zł`, note: `Dzielimy obie strony przez ułamek — dzielenie przez ułamek to mnożenie przez jego odwrotność ${fracHTML(fd, fn)}.` },
      { m: `= ${before} zł`, note: `Sprawdzenie: ${p}% z ${before} zł = ${before - after} zł, a ${before} − ${before - after} = ${after} zł.` }
    ];
  } else {
    const factor = fmtPl((100 - p) / 100, 2);
    steps = [
      { m: `${100 - p}% = ${factor}`, note: `Po obniżce o ${p}% zostaje ${100 - p}% ceny początkowej, czyli ${factor} · x = ${after} zł.` },
      { m: `x = ${after} : ${factor} = ${before} zł`, note: `Dzielimy cenę po obniżce przez współczynnik ${factor} — to dzielenie przez ułamek, czyli mnożenie przez odwrotność.` },
      { m: `= ${before} zł`, note: `Sprawdzenie: ${p}% z ${before} zł = ${before - after} zł, a ${before} − ${before - after} = ${after} zł.` }
    ];
  }
  return {
    q: `Po obniżce o ${p}% cena wynosi ${after} zł. Jaka była cena przed obniżką?`,
    opts: numOpts(before, wrongs, v => fmtPl(v) + ' zł', 0.01),
    steps
  };
}

/* Jakim procentem liczby A jest liczba B — skracanie ułamka */
function percentWhatPercent() {
  const cfg = pick(PCT_WHAT);
  const { p, a, b } = cfg;
  const A = pctPickX(v => v % b === 0 && v * a / b < v && (v * a / b) % 100 !== 0);
  const B = A * a / b;
  const pool = [100 - p, p / 2, p * 2, p + 10, p - 10, p + 5, p - 5, B / (A + B) * 100, B / (A - B) * 100, A / B * 100];
  const wrongs = nearWrongs(p, pool, 0.45, 2.0);
  return {
    q: `Jakim procentem liczby ${A} jest liczba ${B}?`,
    opts: numOpts(p, wrongs, v => fmtPl(v) + '%', 0),
    steps: [
      { m: `${B} : ${A} = ${fracHTML(B, A)}`, note: `Zapisujemy, jaką częścią liczby ${A} jest liczba ${B}: dzielimy ${B} przez ${A} i skracamy ułamek (przez ${gcd(B, A)}).` },
      { m: `${fracHTML(B, A)} = ${fmtPl(B / A, 2)} = ${p}%`, note: 'Zamieniamy ułamek na procent: mnożymy przez 100% (przesuwamy przecinek o dwa miejsca w prawo).' },
      { m: `= ${p}%`, note: 'Wynik' }
    ]
  };
}

/* p% pewnej liczby to y. Jaka to liczba? — metoda ułamka zwykłego */
function percentFindWholeSimple() {
  const { p, a, b } = pick(PCT_SIMPLE);
  const x = pctPickX(v => v % b === 0 && (v * a / b) % 100 !== 0);
  const y = x * a / b;
  const pool = [
    y * b / (a + 1), y * b / (a - 1),     // zły licznik ułamka
    y * (b - 1) / a, y * (b + 1) / a,     // zły mianownik ułamka
    y * a / b,                            // pomnożenie zamiast podzielenia
    y * p / 100,                          // procent z y zamiast całości
    y * b,                                // zapomniał podzielić przez licznik
    x * 1.1, x * 0.9,
    x + y, x - y
  ];
  const wrongs = nearWrongs(x, pool, 0.45, 2.05);
  const steps = [
    { m: `${p}% = ${fracHTML(a, b)}`, note: `Zamieniamy procent na ułamek: ${p}% = ${p}/100 = ${fracHTML(a, b)}.` },
    { m: `${fracHTML(a, b)} · x = ${y}`, note: `${p}% szukanej liczby to ${y}, więc ${fracHTML(a, b)} tej liczby równa się ${y}.` },
    a === 1
      ? { m: `x = ${b} · ${y} = ${x}`, note: `Skoro 1/${b} liczby to ${y}, cała liczba jest ${b} razy większa: ${y} · ${b} = ${x}.` }
      : { m: `x = (${y} : ${a}) · ${b} = ${y / a} · ${b} = ${x}`, note: `Z ${fracHTML(a, b)} liczby wyznaczamy całość: najpierw dzielimy ${y} przez licznik ${a} (tyle wynosi 1/${b} liczby), potem mnożymy przez mianownik ${b}.` },
    { m: `= ${x}`, note: `Sprawdzenie: ${p}% z ${x} = ${y}.` }
  ];
  return { q: `${p}% pewnej liczby to ${y}. Jaka to liczba?`, opts: numOpts(x, wrongs, v => fmtPl(v)), steps };
}

/* p% pewnej liczby to y. Jaka to liczba? — mnożenie przez odwrotność / dzielenie przez współczynnik */
function percentFindWholeDecimal() {
  const cfg = pick(PCT_NON_SIMPLE);
  const { p } = cfg;
  const x = pctPickX(v => (v * p) % 100 === 0 && ((v * p / 100) % 100 !== 0));
  const y = x * p / 100;
  const frac = fracPair(p, 100);
  const a = frac[0], b = frac[1];
  const pool = [
    y * b / (a + 1), y * b / (a - 1),     // zły licznik ułamka
    y * (b - 1) / a, y * (b + 1) / a,     // zły mianownik ułamka
    y * 100 / (p + 5), y * 100 / (p - 5), // zła stawka procentowa
    y * 100 / (100 - p),                  // pomylenie p z 100 − p
    y * p / 100,                          // procent z y zamiast całości
    x * 0.9, x * 1.1
  ];
  const wrongs = nearWrongs(x, pool, 0.45, 2.05);
  const dec = fmtPl(p / 100, 2);
  const inv = fracHTML(100, p);
  return {
    q: `${p}% pewnej liczby to ${y}. Jaka to liczba?`,
    opts: numOpts(x, wrongs, v => fmtPl(v)),
    steps: [
      { m: `${p}% = ${p}/100 = ${dec}`, note: `Zamieniamy procent na ułamek dziesiętny: ${p}% = ${dec}.` },
      { m: `${dec} · x = ${y}`, note: `${p}% szukanej liczby to ${y}, więc ${dec} · x = ${y}.` },
      { m: `x = ${y} : ${dec} = ${y} · ${inv} = ${x}`, note: `Dzielimy przez współczynnik ${dec} — dzielenie przez ułamek to mnożenie przez odwrotność ${inv}.` },
      { m: `= ${x}`, note: `Sprawdzenie: ${p}% z ${x} = ${y}.` }
    ]
  };
}

function percentQuestion(level) {
  if (level === 1) {
    return percentOfSimple();
  }
  if (level === 2) {
    const r = Math.random();
    if (r < 0.40) return percentOfNonSimple();
    if (r < 0.75) return percentPriceChange();
    return percentFindWholeSimple();
  }
  const r = Math.random();
  if (r < 0.30) return percentBeforeDiscount();
  if (r < 0.60) return percentWhatPercent();
  return Math.random() < 0.45 ? percentFindWholeSimple() : percentFindWholeDecimal();
}

/* ============================================================
   2. PIERWIASTKI
   ============================================================ */
function sqFree(n) {
  let k = 1, m = n;
  for (let i = 2; i * i <= m; i++) {
    while (m % (i * i) === 0) { k *= i; m /= i * i; }
  }
  return [k, m];
}
const radStr = (k, m) => (m === 1 ? numStr(k) : (k === 1 ? '' : numStr(k)) + '√' + m);

function rootQuestion(level) {
  if (level === 1) {
    if (Math.random() < 0.75) {
      const n = R(2, 20), v = n * n;
      return {
        q: `√${v} = ?`,
        opts: numOpts(n, [v, n * 2, n + 1, n - 1, Math.round(n / 2), n + 2, 2 * n - 1], numStr, 0),
        steps: [
          { m: `${n}<sup>2</sup> = ${n} · ${n} = ${v}`, note: 'Sprawdzamy, jaka liczba podniesiona do kwadratu daje liczbę pod pierwiastkiem.' },
          { m: `√${v} = ${n}`, note: `Pierwiastek kwadratowy to odwrotność podnoszenia do kwadratu. Wynik jest nieujemny: √${v} = ${n}, a nie −${n}.` },
          { m: `= ${n}`, note: 'Wynik' }
        ]
      };
    }
    const n = R(2, 10), v = n ** 3;
    return {
      q: `∛${v} = ?`,
      opts: numOpts(n, [n * n, 3 * n, n + 1, n - 1, n + 2, v], numStr, 0),
      steps: [
        { m: `${n}<sup>3</sup> = ${n} · ${n} · ${n} = ${v}`, note: 'Sprawdzamy, jaka liczba podniesiona do trzeciej potęgi daje liczbę pod pierwiastkiem.' },
        { m: `∛${v} = ${n}`, note: 'Pierwiastek sześcienny to odwrotność podnoszenia do sześcianu (może być ujemny, np. ∛(−8) = −2).' },
        { m: `= ${n}`, note: 'Wynik' }
      ]
    };
  }

  if (level === 2) {
    const m = pick([2, 3, 5, 6, 7, 10, 11]);
    let k;
    do { k = R(2, 6); } while (k * k * m > 400);
    const n = k * k * m;
    const correct = radStr(k, m);
    const cands = [
      `${2 * k}√${m}`, `${k * k}√${m}`, `${k}√${m * m}`, radStr(k + 1, m), radStr(k - 1, m),
      `√${n}`, `${k}√${m + 1}`, radStr(2 * k, m + 1), `${k + 1}√${m + 1}`
    ];
    return {
      q: `Zapisz w najprostszej postaci: √${n} = ?`,
      opts: textOpts(correct, cands, [`${k + 2}√${m}`, `√${n + m}`, `${k}√${m + 2}`]),
      steps: [
        { m: `${n} = ${k * k} · ${m} = ${k}<sup>2</sup> · ${m}`, note: `Szukamy największego kwadratu, który dzieli ${n}: to ${k * k} = ${k}².` },
        { m: `√${n} = √(${k * k} · ${m}) = √${k * k} · √${m} = ${k}√${m}`, note: 'Pierwiastek z iloczynu to iloczyn pierwiastków (dla liczb nieujemnych), a √(k²) = k.' },
        { m: `= ${correct}`, note: 'Wynik' }
      ]
    };
  }

  // poziom 3: dodawanie pierwiastków po uproszczeniu
  const m = pick([2, 3, 5, 6, 7]);
  const k1 = R(2, 5);
  let k2 = R(2, 5);
  if (k2 === k1) k2 = k1 === 5 ? 2 : k1 + 1;
  const n1 = k1 * k1 * m, n2 = k2 * k2 * m;
  const K = k1 + k2;
  const correct = `${K}√${m}`;
  const cands = [
    `√${n1 + n2}`, `${k1 * k2}√${m}`, `${K + 1}√${m}`, `${Math.abs(k1 - k2) || 1}√${m}`,
    `${K}√${m + 1}`, `${K}√${m * m}`, `${Math.max(k1, k2)}√${m}`
  ];
  return {
    q: `Oblicz: √${n1} + √${n2} = ?`,
    opts: textOpts(correct, cands, [`${K + 2}√${m}`, `${K}√${2 * m}`, `${K - 1}√${m}`]),
    steps: [
      { m: `√${n1} = √(${k1 * k1} · ${m}) = ${k1}√${m}`, note: `${n1} = ${k1 * k1} · ${m} = ${k1}² · ${m}, więc wyłączamy ${k1} przed pierwiastek.` },
      { m: `√${n2} = √(${k2 * k2} · ${m}) = ${k2}√${m}`, note: `${n2} = ${k2 * k2} · ${m} = ${k2}² · ${m}, więc wyłączamy ${k2} przed pierwiastek.` },
      { m: `√${n1} + √${n2} = ${k1}√${m} + ${k2}√${m} = ${K}√${m}`, note: 'Dodajemy liczby przed pierwiastkiem, a sam pierwiastek zostaje bez zmian.' },
      { m: `= ${correct}`, note: 'Wynik' }
    ]
  };
}

/* ============================================================
   3. POTĘGI
   ============================================================ */
const powHTML = (a, n) => `${numStr(a)}<sup>${n}</sup>`;
const powSigned = (a, e) => `${numStr(a)}<sup>${e < 0 ? MINUS + Math.abs(e) : e}</sup>`;
const powPair = (a, e) => (e >= 0 ? [a ** e, 1] : [1, a ** (-e)]);

function powerQuestion(level) {
  if (level === 1) {
    if (Math.random() < 0.22) {
      const a = R(2, 9);
      return {
        q: `Ile wynosi ${powHTML(a, 0)}?`,
        opts: numOpts(1, [0, a, a + 1, a * a, 2], numStr, 0),
        steps: [
          { m: `${powHTML(a, 0)} = 1`, note: 'Umowa: a⁰ = 1 dla każdej podstawy a ≠ 0. (Wyrażenie 0⁰ jest nieokreślone.)' },
          { m: '= 1', note: 'Wynik' }
        ]
      };
    }
    let a, n;
    do { a = R(2, 6); n = R(2, 4); } while (a ** n > 600);
    const v = a ** n;
    const chain = Array(n).fill(a).join(' · ');
    return {
      q: `Ile wynosi ${powHTML(a, n)}?`,
      opts: numOpts(v, [a * n, a + n, a ** (n - 1), a ** (n + 1), n ** a, v + 1, v - 1], numStr, 0),
      steps: [
        { m: `${powHTML(a, n)} = ${chain}`, note: `Potęga to iloczyn ${n} czynników równych ${a}.` },
        { m: `${chain} = ${v}`, note: 'Wykonujemy mnożenie od lewej do prawej.' },
        { m: `= ${v}`, note: 'Wynik' }
      ]
    };
  }

  if (level === 2) {
    const r = Math.random();
    const sub = r < 0.30 ? 'neg' : r < 0.55 ? 'prod' : r < 0.75 ? 'quot' : 'frac';

    if (sub === 'neg') {
      const a = R(2, 5), n = R(1, 4), D = a ** n;
      const correct = [1, D];
      const cands = [[-D, 1], [D, 1], [1, a * n], [1, D + 1], [1, D * 2], [1, D - 1], [1, Math.max(1, D - a)]];
      return {
        q: `Ile wynosi ${a}<sup>−${n}</sup>?`,
        opts: fracOpts(correct, cands, 0),
        steps: [
          { m: `${a}<sup>−${n}</sup> = 1/${powHTML(a, n)} = ${fracHTML(1, D)}`, note: `Ujemny wykładnik oznacza odwrotność: a⁻ⁿ = 1/aⁿ. Tutaj ${a}<sup>${n}</sup> = ${D}, więc wynik to 1/${D}, a nie −${D}.` },
          { m: `= ${fracHTML(1, D)}`, note: 'Wynik' }
        ]
      };
    }

    if (sub === 'prod') {
      let a, n1, n2;
      do { a = R(2, 5); n1 = R(1, 4); n2 = R(1, 4); } while (a ** (n1 + n2) > 1024 || n1 + n2 > 7);
      const e = n1 + n2, v = a ** e;
      return {
        q: `Ile wynosi ${powHTML(a, n1)} · ${powHTML(a, n2)}?`,
        opts: numOpts(v, [a ** (n1 * n2), a ** (e + 1), a ** (e - 1), a ** n1 + a ** n2, v + 1, v + a], numStr, 0),
        steps: [
          { m: `${a}<sup>${n1}</sup> · ${a}<sup>${n2}</sup> = ${a}<sup>${n1}+${n2}</sup> = ${powHTML(a, e)}`, note: 'Mnożąc potęgi o tej samej podstawie, dodajemy wykładniki (nie mnożymy!).' },
          { m: `${powHTML(a, e)} = ${Array(e).fill(a).join(' · ')} = ${v}`, note: 'Obliczamy otrzymaną potęgę.' },
          { m: `= ${v}`, note: 'Wynik' }
        ]
      };
    }

    if (sub === 'quot') {
      let a, n, k;
      do { a = R(2, 5); n = R(1, 3); k = R(1, 3); } while (a ** (n + k) > 1024 || n + k > 6);
      const m = n + k, v = a ** k;
      return {
        q: `Ile wynosi ${powHTML(a, m)} : ${powHTML(a, n)}?`,
        opts: numOpts(v, [a ** (m + n), a ** (k + 1), a ** Math.max(k - 1, 0), a ** m - a ** n, v + 1, v + a], numStr, 0),
        steps: [
          { m: `${a}<sup>${m}</sup> : ${a}<sup>${n}</sup> = ${a}<sup>${m}−${n}</sup> = ${powHTML(a, k)}`, note: 'Dzieląc potęgi o tej samej podstawie, odejmujemy wykładniki.' },
          { m: `${powHTML(a, k)} = ${Array(k).fill(a).join(' · ')} = ${v}`, note: 'Obliczamy otrzymaną potęgę.' },
          { m: `= ${v}`, note: 'Wynik' }
        ]
      };
    }

    // wykładnik ułamkowy
    const qn = pick([2, 3]);
    const k = qn === 2 ? R(2, 6) : R(2, 4);
    const p = R(1, qn === 2 ? 3 : 2);
    const base = k ** qn, v = k ** p;
    const rootSign = qn === 2 ? '√' : '∛';
    return {
      q: `Ile wynosi ${base}<sup>${p}/${qn}</sup>?`,
      opts: numOpts(v, [k * p, k * qn, v + 1, v - 1, base, k ** (p + 1), k ** (p - 1)], numStr, 0),
      steps: [
        { m: `${base}<sup>${p}/${qn}</sup> = (${rootSign}${base})<sup>${p}</sup> = ${k}<sup>${p}</sup>`, note: `a^(p/q) = (pierwiastek q-tego stopnia z a)^p. Pierwiastek ${qn === 2 ? 'kwadratowy' : 'sześcienny'} z ${base} to ${k}, bo ${k}<sup>${qn}</sup> = ${base}.` },
        p === 1
          ? { m: `${k}<sup>1</sup> = ${k}`, note: 'Każda liczba podniesiona do potęgi 1 to ona sama.' }
          : { m: `${k}<sup>${p}</sup> = ${Array(p).fill(k).join(' · ')} = ${v}`, note: 'Podnosimy wynik pierwiastkowania do potęgi p.' },
        { m: `= ${v}`, note: 'Wynik' }
      ]
    };
  }

  // poziom 3
  if (Math.random() < 0.55) {
    const a = R(2, 3);
    const [m, n] = pick([[2, 2], [2, 3], [3, 2]]);
    const p = R(1, 3), e = R(1, 4);
    const Q = m * n + p - e; // zawsze ≥ 1
    const mn = m * n, v = a ** e;
    const wrongs = [];
    const pushPow = exp => { if (Number.isInteger(exp) && exp >= 0 && exp <= 12) wrongs.push(a ** exp); };
    pushPow(e + 1); pushPow(e - 1); pushPow(mn + p + Q); pushPow(m + n + p - Q); pushPow(mn * p - Q); wrongs.push(a * e);
    return {
      q: `Ile wynosi (${powHTML(a, m)})<sup>${n}</sup> · ${a}<sup>${p}</sup> : ${a}<sup>${Q}</sup>?`,
      opts: numOpts(v, wrongs, numStr, 0),
      steps: [
        { m: `(${powHTML(a, m)})<sup>${n}</sup> = ${a}<sup>${m}·${n}</sup> = ${powHTML(a, mn)}`, note: 'Potęga potęgi: (aᵐ)ⁿ = a^(m·n) — mnożymy wykładniki.' },
        { m: `${powHTML(a, mn)} · ${a}<sup>${p}</sup> = ${a}<sup>${mn}+${p}</sup> = ${powHTML(a, mn + p)}`, note: 'Mnożenie potęg o tej samej podstawie: dodajemy wykładniki.' },
        { m: `${powHTML(a, mn + p)} : ${a}<sup>${Q}</sup> = ${a}<sup>${mn + p}−${Q}</sup> = ${powHTML(a, e)}`, note: 'Dzielenie potęg o tej samej podstawie: odejmujemy wykładniki.' },
        { m: `${powHTML(a, e)} = ${v}`, note: 'Wynik' }
      ]
    };
  } else {
    const a = R(2, 5), n = R(1, 3), m = R(1, 4);
    const e = m - n;
    const correct = powPair(a, e);
    const cands = [powPair(a, e + 1), powPair(a, e - 1), powPair(a, -(m + n)), powPair(a, -e), powPair(a, m + n), powPair(a, e + 2)];
    const correctHTML = fracHTML(correct[0], correct[1]);
    const steps = [
      { m: `${a}<sup>−${n}</sup> · ${a}<sup>${m}</sup> = ${a}<sup>−${n}+${m}</sup> = ${powSigned(a, e)}`, note: 'Mnożenie potęg o tej samej podstawie: dodajemy wykładniki.' }
    ];
    if (e < 0) {
      steps.push({ m: `${powSigned(a, e)} = ${fracHTML(1, a ** (-e))}`, note: 'Ujemny wykładnik oznacza odwrotność: a⁻ⁿ = 1/aⁿ.' });
    } else {
      steps.push({ m: `${powHTML(a, e)} = ${a ** e}`, note: e === 0 ? 'a⁰ = 1 dla a ≠ 0.' : 'Obliczamy potęgę.' });
    }
    steps.push({ m: `= ${correctHTML}`, note: 'Wynik' });
    return {
      q: `Ile wynosi ${a}<sup>−${n}</sup> · ${a}<sup>${m}</sup>?`,
      opts: fracOpts(correct, cands, 0),
      steps
    };
  }
}

/* ============================================================
   4. LOGARYTMY
   ============================================================ */
const logTxt = (a, arg) => `log<sub>${a}</sub> ${arg}`;

function logQuestion(level) {
  if (level === 1) {
    if (Math.random() < 0.18) {
      const a = pick([2, 3, 5, 10]);
      return {
        q: `Ile wynosi ${logTxt(a, '1')}?`,
        opts: numOpts(0, [1, a, -1, 2, a - 1, a + 1], numStr),
        steps: [
          { m: `${a}<sup>0</sup> = 1`, note: `Każda podstawa a > 0, a ≠ 1 podniesiona do potęgi 0 daje 1. Dlatego ${logTxt(a, '1')} = 0.` },
          { m: `= 0`, note: 'Wynik' }
        ]
      };
    }
    const a = pick([2, 3, 4, 5, 10]);
    let k;
    do { k = R(1, 4); } while (a ** k > 1000);
    const x = a ** k;
    return {
      q: `Ile wynosi ${logTxt(a, x)}?`,
      opts: numOpts(k, [a * k, x / a, x - a, k + 1, k - 1, k + 2, Math.round(x / a / 2)], numStr, 0),
      steps: [
        { m: `${a}<sup>?</sup> = ${x}`, note: `${logTxt(a, x)} to wykładnik potęgi, do której trzeba podnieść ${a}, aby otrzymać ${x}.` },
        { m: `${a}<sup>${k}</sup> = ${x}`, note: `${a} do potęgi ${k} daje ${x}.` },
        { m: `${logTxt(a, x)} = ${k}`, note: 'Wynik' }
      ]
    };
  }

  if (level === 2) {
    if (Math.random() < 0.5) {
      const a = R(2, 5), k = R(1, 3), D = a ** k;
      const arg = fracHTML(1, D);
      return {
        q: `Ile wynosi ${logTxt(a, `(${arg})`)}?`,
        opts: numOpts(-k, [k, -k + 1, -k - 1, -(k + 2), k + 1, a], numStr),
        steps: [
          { m: `${arg} = ${a}<sup>−${k}</sup>`, note: `Zapisujemy ułamek jako potęgę: 1/${a}<sup>${k}</sup> = ${a}<sup>−${k}</sup>.` },
          { m: `${logTxt(a, `${a}<sup>−${k}</sup>`)} = −${k}`, note: `Logarytm zwraca wykładnik potęgi o podstawie ${a}.` },
          { m: `= −${k}`, note: 'Wynik' }
        ]
      };
    }
    const b = R(2, 5), k = pick([2, 3]);
    const D = b ** k; // podstawa logarytmu = b^k, liczba logarytmowana = b
    return {
      q: `Ile wynosi ${logTxt(D, b)}?`,
      opts: fracOpts([1, k], [[k, 1], [1, k + 1], [1, k + 2], [-1, k], [1, k * 2], [k - 1, 1], [2, k + 1]], 0),
      steps: [
        { m: `${D} = ${b}<sup>${k}</sup> i ${b} = ${b}<sup>1</sup>`, note: `Podstawa logarytmu i liczba logarytmowana to potęgi liczby ${b}.` },
        { m: `${logTxt(`${b}<sup>${k}</sup>`, b)} = ${fracHTML(1, k)}`, note: `Pytamy: do jakiej potęgi podnieść ${b}<sup>${k}</sup>, aby otrzymać ${b}? Odpowiedź: ${fracHTML(1, k)}, bo (${b}<sup>${k}</sup>)<sup>1/${k}</sup> = ${b}.` },
        { m: `= ${fracHTML(1, k)}`, note: 'Wynik' }
      ]
    };
  }

  // poziom 3
  const r = Math.random();
  if (r < 0.40) {
    const a = pick([2, 3, 4, 5, 10]);
    let m = R(1, 3), n = R(1, 3);
    const isSum = Math.random() < 0.5;
    if (!isSum && m === n) n = m === 1 ? 2 : 1;
    const sym = isSum ? '+' : '−';
    const correct = isSum ? m + n : m - n;
    const wrongs = isSum
      ? [m * n, correct + 1, correct - 1, correct + 2, Math.abs(m - n), n - m]
      : [m + n, n - m, correct + 1, correct - 1, m * n, correct * 2];
    return {
      q: `Ile wynosi ${logTxt(a, a ** m)} ${sym} ${logTxt(a, a ** n)}?`,
      opts: numOpts(correct, wrongs, numStr),
      steps: [
        { m: `${logTxt(a, a ** m)} = ${m} i ${logTxt(a, a ** n)} = ${n}`, note: `Bo ${a}<sup>${m}</sup> = ${a ** m} oraz ${a}<sup>${n}</sup> = ${a ** n}.` },
        isSum
          ? { m: `${m} + ${n} = ${correct}`, note: `Korzystamy z log_a(x·y) = log_a x + log_a y: log<sub>${a}</sub>(${a ** m}·${a ** n}) = log<sub>${a}</sub> ${a}<sup>${m + n}</sup> = ${m + n}.` }
          : { m: `${m} − ${n} = ${correct}`, note: `Korzystamy z log_a(x/y) = log_a x − log_a y: log<sub>${a}</sub>(${a ** m} : ${a ** n}) = log<sub>${a}</sub> ${powSigned(a, correct)} = ${correct}.` },
        { m: `= ${correct}`, note: 'Wynik' }
      ]
    };
  }
  if (r < 0.75) {
    const a = pick([2, 3, 4, 5]);
    const m = pick([2, 3]), n = pick([2, 3]);
    const inner = a ** m, correct = m * n;
    return {
      q: `Ile wynosi ${logTxt(a, `(${inner}<sup>${n}</sup>)`)}?`,
      opts: numOpts(correct, [m + n, correct + 1, correct - 1, n ** m, m ** n, correct + 2], numStr),
      steps: [
        { m: `(${inner}<sup>${n}</sup>) = (${powHTML(a, m)})<sup>${n}</sup> = ${a}<sup>${m}·${n}</sup> = ${powHTML(a, correct)}`, note: 'Potęga potęgi: (aᵐ)ⁿ = a^(m·n). Zapisujemy liczbę logarytmowaną jako potęgę podstawy.' },
        { m: `${logTxt(a, `${a}<sup>${correct}</sup>`)} = ${correct}`, note: 'log_a a^k = k — logarytm zwraca wykładnik.' },
        { m: `= ${correct}`, note: 'Wynik' }
      ]
    };
  }
  const a = pick([2, 3, 5, 10]), b = R(1, 6);
  return {
    q: `Dla jakich x liczba ${logTxt(a, `(x − ${b})`)} ma sens?`,
    opts: [`x > ${b}`, `x ≥ ${b}`, `x < ${b}`, `x ≠ ${b}`],
    steps: [
      { m: `x − ${b} > 0`, note: `Liczba logarytmowana, czyli x − ${b}, musi być dodatnia: x − ${b} > 0, czyli x > ${b}. Podstawa też musi być > 0 i ≠ 1 — tutaj podstawa jest poprawna.` },
      { m: `x > ${b}`, note: `Dodajemy ${b} do obu stron. Dziedzina to x ∈ (${b}, ∞).` },
      { m: `x > ${b}`, note: 'Wynik' }
    ]
  };
}

/* ============================================================
   5. MODUŁ LICZBY (WARTOŚĆ BEZWZGLĘDNA)
   ============================================================ */
function unitsWord(n) {
  n = Math.abs(n);
  if (n === 1) return 'jednostkę';
  const d = n % 10, h = n % 100;
  if (d >= 2 && d <= 4 && !(h >= 12 && h <= 14)) return 'jednostki';
  return 'jednostek';
}

function modulEquation(a) {
  const q = `Rozwiąż równanie: |x| = ${numStr(a)}`;
  if (a > 0) {
    const neg = numStr(-a), pos = numStr(a);
    return {
      q,
      opts: [`x = ${neg} lub x = ${pos}`, `x = ${pos}`, `x = ${neg}`, 'brak rozwiązań'],
      steps: [
        { m: `|x| = ${pos}`, note: `Szukamy liczb, których odległość od 0 wynosi ${pos}. Na osi liczbowej są dwie takie liczby: ${neg} i ${pos}.` },
        { m: `x = ${neg} lub x = ${pos}`, note: `|${neg}| = ${pos} oraz |${pos}| = ${pos} — obie liczby leżą o ${pos} ${unitsWord(a)} od zera.` },
        { m: `x = ${neg} lub x = ${pos}`, note: 'Wynik' }
      ]
    };
  }
  if (a === 0) {
    return {
      q,
      opts: ['x = 0', 'brak rozwiązań', 'x = 1 lub x = −1', 'x = −1'],
      steps: [
        { m: '|x| = 0', note: 'Odległość od zera równa 0 ma tylko jedna liczba — samo zero.' },
        { m: 'x = 0', note: '|0| = 0, więc x = 0 jest jedynym rozwiązaniem.' },
        { m: 'x = 0', note: 'Wynik' }
      ]
    };
  }
  const neg = numStr(a), pos = numStr(-a);
  return {
    q,
    opts: ['brak rozwiązań', `x = ${neg} lub x = ${pos}`, `x = ${pos}`, `x = ${neg}`],
    steps: [
      { m: `|x| = ${neg}`, note: `Moduł jest zawsze nieujemny: |x| ≥ 0. Nie może więc być równy liczbie ujemnej ${neg}.` },
      { m: `|x| ≥ 0 > ${neg}`, note: 'Żadna liczba rzeczywista nie ma ujemnej odległości od zera — równanie jest sprzeczne.' },
      { m: 'brak rozwiązań', note: 'Wynik' }
    ]
  };
}

function modulIneqOptions(rel, a) {
  if (a > 0) {
    const L = numStr(-a), R = numStr(a);
    const openInt = `x ∈ (${L}, ${R})`;
    const closedInt = `x ∈ [${L}, ${R}]`;
    const outsideOpen = `x ∈ (−∞, ${L}) ∪ (${R}, ∞)`;
    const outsideClosed = `x ∈ (−∞, ${L}] ∪ [${R}, ∞)`;
    if (rel === '<') return [openInt, closedInt, outsideOpen, 'brak rozwiązań'];
    if (rel === '≤') return [closedInt, openInt, outsideClosed, 'brak rozwiązań'];
    if (rel === '>') return [outsideOpen, openInt, outsideClosed, closedInt];
    return [outsideClosed, closedInt, outsideOpen, openInt];
  }
  if (a === 0) {
    if (rel === '<') return ['brak rozwiązań', 'x = 0', 'x ∈ ℝ', 'x ≠ 0'];
    if (rel === '≤') return ['x = 0', 'brak rozwiązań', 'x ∈ ℝ', 'x ≠ 0'];
    if (rel === '>') return ['x ≠ 0', 'x ∈ ℝ', 'x = 0', 'brak rozwiązań'];
    return ['x ∈ ℝ', 'x ≠ 0', 'x = 0', 'brak rozwiązań'];
  }
  // a < 0
  const L = numStr(a), R = numStr(-a);
  const insideOpen = `x ∈ (${L}, ${R})`;
  const insideClosed = `x ∈ [${L}, ${R}]`;
  if (rel === '<') return ['brak rozwiązań', insideOpen, 'x ∈ ℝ', 'x = 0'];
  if (rel === '≤') return ['brak rozwiązań', insideClosed, 'x ∈ ℝ', 'x = 0'];
  if (rel === '>') return ['x ∈ ℝ', `x ∈ (−∞, ${L}) ∪ (${R}, ∞)`, 'brak rozwiązań', 'x ≠ 0'];
  return ['x ∈ ℝ', `x ∈ (−∞, ${L}] ∪ [${R}, ∞)`, 'brak rozwiązań', 'x ≠ 0'];
}

function modulInequality(rel, a) {
  const q = `Rozwiąż nierówność: |x| ${rel} ${numStr(a)}`;
  const opts = modulIneqOptions(rel, a);
  const correct = opts[0];
  const steps = [];
  if (a > 0) {
    const L = numStr(-a), R = numStr(a);
    const phrase = rel === '<' ? `mniejsza niż ${a}`
      : rel === '≤' ? `mniejsza lub równa ${a}`
      : rel === '>' ? `większa niż ${a}`
      : `większa lub równa ${a}`;
    steps.push({ m: `|x| ${rel} ${R}`, note: `Moduł to odległość od zera. Szukamy liczb, których odległość od 0 jest ${phrase}.` });
    let note2;
    if (rel === '<' || rel === '≤') {
      note2 = `Liczby bliżej zera niż ${a} leżą między ${L} a ${R}. ${rel === '<' ? 'Końce nie należą (znak <), więc nawiasy okrągłe.' : 'Końce należą (znak ≤), więc nawiasy domknięte.'}`;
    } else {
      note2 = `Liczby dalej od zera niż ${a} leżą na zewnątrz przedziału od ${L} do ${R}. ${rel === '>' ? 'Końce nie należą (znak >), więc nawiasy okrągłe.' : 'Końce należą (znak ≥), więc nawiasy domknięte.'}`;
    }
    steps.push({ m: correct, note: note2 });
    steps.push({ m: correct, note: 'Wynik' });
    return { q, opts, steps };
  }
  if (a === 0) {
    steps.push({ m: `|x| ${rel} 0`, note: `Moduł jest zawsze nieujemny: |x| ≥ 0. Sprawdzamy, kiedy |x| ${rel} 0.` });
    if (rel === '<') steps.push({ m: 'brak rozwiązań', note: '|x| ≥ 0, więc |x| < 0 nie zachodzi dla żadnej liczby — nierówność jest sprzeczna.' });
    if (rel === '≤') steps.push({ m: 'x = 0', note: '|x| ≤ 0 oznacza |x| = 0, bo moduł nie może być ujemny. Tak jest tylko dla x = 0.' });
    if (rel === '>') steps.push({ m: 'x ≠ 0', note: '|x| > 0 dla każdej liczby oprócz zera. Rozwiązanie: x ∈ (−∞, 0) ∪ (0, ∞), czyli x ≠ 0.' });
    if (rel === '≥') steps.push({ m: 'x ∈ ℝ', note: '|x| ≥ 0 jest prawdziwe dla każdej liczby rzeczywistej — również dla x = 0.' });
    steps.push({ m: correct, note: 'Wynik' });
    return { q, opts, steps };
  }
  // a < 0
  const neg = numStr(a), pos = numStr(-a);
  steps.push({ m: `|x| ${rel} ${neg}`, note: `Moduł jest zawsze nieujemny (|x| ≥ 0), a ${neg} jest liczbą ujemną.` });
  if (rel === '<' || rel === '≤') {
    steps.push({ m: 'brak rozwiązań', note: `Żadna odległość (≥ 0) nie jest ${rel === '<' ? 'mniejsza' : 'mniejsza lub równa'} od liczby ujemnej ${neg} — nierówność jest sprzeczna.` });
  } else {
    steps.push({ m: 'x ∈ ℝ', note: `Każda odległość jest ≥ 0, a 0 ${rel} ${neg}, więc nierówność |x| ${rel} ${neg} spełnia każda liczba rzeczywista.` });
  }
  steps.push({ m: correct, note: 'Wynik' });
  return { q, opts, steps };
}

function modulDistance(a, b) {
  const d = Math.abs(a - b);
  const expr = `${numStr(a)} − ${par(b)}`;
  const pool = [
    d + 1, d - 1,
    Math.abs(a) + Math.abs(b),
    Math.abs(a + b),
    Math.abs(Math.abs(a) - Math.abs(b)),
    d + 2, Math.abs(a), Math.abs(b), d * 2
  ];
  return {
    q: `Ile wynosi |${expr}|?`,
    opts: numOpts(d, pool, numStr, 0),
    steps: [
      { m: `|${expr}| = |${numStr(a - b)}|`, note: `Najpierw odejmujemy liczby pod modułem: ${expr} = ${numStr(a - b)}. Moduł różnicy to odległość między liczbami ${numStr(a)} i ${numStr(b)} na osi.` },
      { m: `|${numStr(a - b)}| = ${d}`, note: `Moduł liczby ${numStr(a - b)} to jej odległość od zera, czyli ${d} ${unitsWord(d)}. To zarazem odległość między ${numStr(a)} i ${numStr(b)}.` },
      { m: `= ${d}`, note: 'Wynik' }
    ]
  };
}

function modulQuestion(level) {
  if (level === 1) {
    if (Math.random() < 0.65) {
      const x = R(-15, 15);
      const correct = Math.abs(x);
      const wrongs = [x, -correct, correct + 1, correct - 1, correct + 2, correct - 2, 0];
      const q = `Ile wynosi |${numStr(x)}|?`;
      const steps = x < 0 ? [
        { m: `|${numStr(x)}|`, note: `Moduł to odległość liczby ${numStr(x)} od zera na osi liczbowej. Odległość jest zawsze nieujemna.` },
        { m: `|${numStr(x)}| = −(${numStr(x)}) = ${correct}`, note: 'Liczba jest ujemna, więc moduł zmienia jej znak na przeciwny.' },
        { m: `= ${correct}`, note: 'Wynik' }
      ] : x === 0 ? [
        { m: '|0|', note: 'Zero leży w odległości 0 od zera.' },
        { m: '|0| = 0', note: 'Moduł zera jest równy 0.' },
        { m: '= 0', note: 'Wynik' }
      ] : [
        { m: `|${x}|`, note: `Moduł to odległość liczby ${x} od zera. Liczba dodatnia leży ${x} ${unitsWord(x)} od zera.` },
        { m: `|${x}| = ${x}`, note: 'Liczba jest dodatnia, więc moduł jej nie zmienia.' },
        { m: `= ${x}`, note: 'Wynik' }
      ];
      return { q, opts: numOpts(correct, wrongs, numStr), steps };
    }
    let a = R(-9, 9), b = R(-9, 9);
    while (b === a) b = R(-9, 9);
    return modulDistance(a, b);
  }

  if (level === 2) {
    if (Math.random() < 0.72) {
      const a = pick([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12]);
      return modulEquation(a);
    }
    let a = R(-12, 12), b = R(-12, 12);
    while (b === a) b = R(-12, 12);
    return modulDistance(a, b);
  }

  // poziom 3
  if (Math.random() < 0.78) {
    const rel = pick(['<', '≤', '>', '≥']);
    const a = pick([-5, -4, -3, -2, -1, -1, 0, 0, 1, 2, 2, 3, 4, 5, 6, 7, 8]);
    return modulInequality(rel, a);
  }
  const a = pick([-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  return modulEquation(a);
}

/* ============================================================
   6. RÓWNANIA I NIERÓWNOŚCI LINIOWE
   ============================================================ */
const RELS = ['<', '≤', '>', '≥'];
const NZ5 = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5];
const flipRel = s => ({ '<': '>', '≤': '≥', '>': '<', '≥': '≤' })[s];
const relHolds = (x, y, s) => (s === '<' ? x < y : s === '≤' ? x <= y : s === '>' ? x > y : x >= y);
const intervalHTML = (s, xHTML) =>
  s === '<' ? `(−∞, ${xHTML})` : s === '≤' ? `(−∞, ${xHTML}]` : s === '>' ? `(${xHTML}, ∞)` : `[${xHTML}, ∞)`;

function factorParen(p, q) {
  const coef = p === 1 ? '' : p === -1 ? MINUS : numStr(p);
  if (q === 0) return coef + 'x';
  return `${coef}(x ${q < 0 ? MINUS : '+'} ${Math.abs(q)})`;
}
function addConst(expr, val) {
  if (val === 0) return expr;
  return `${expr} ${val > 0 ? '+' : MINUS} ${Math.abs(val)}`;
}
function ineqOpts(correctSym, x0Str) {
  const rest = RELS.filter(s => s !== correctSym);
  // najpierw wariant z odwróconym znakiem, potem pozostałe
  const ordered = [flipRel(correctSym), ...rest.filter(s => s !== flipRel(correctSym))];
  return [`x ${correctSym} ${x0Str}`, ...ordered.map(s => `x ${s} ${x0Str}`)];
}

function linearQuestion(level) {
  if (level === 1) {
    const x0 = R(-9, 9);
    const a = pick([-5, -4, -3, -2, -1, 1, 1, 2, 2, 3, 4, 5]);
    const b = pick([-10, -9, -8, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const c = a * x0 + b;
    const wrongs = [];
    if ((c + b) % a === 0) wrongs.push((c + b) / a); // błąd: dodanie b zamiast odjęcia
    if (c % a === 0) wrongs.push(c / a);             // błąd: pominięcie b
    wrongs.push(-x0, x0 + 1, x0 - 1, x0 + 2, x0 - 2);
    return {
      q: `Rozwiąż równanie: ${linStr(a, b)} = ${numStr(c)}`,
      opts: numOpts(x0, wrongs, v => `x = ${numStr(v)}`),
      steps: [
        { m: `${linStr(a, 0)} = ${numStr(c - b)}`, note: `${b > 0 ? `Odejmujemy ${b} od obu stron` : `Dodajemy ${Math.abs(b)} do obu stron`}: ${linStr(a, b)} ${b > 0 ? `− ${b}` : `+ ${Math.abs(b)}`} = ${numStr(c)} ${b > 0 ? `− ${b}` : `+ ${Math.abs(b)}`}, czyli ${linStr(a, 0)} = ${numStr(c - b)}.` },
        { m: `x = ${numStr(c - b)} : ${par(a)} = ${numStr(x0)}`, note: `Dzielimy obie strony przez ${par(a)} (liczba ${a < 0 ? 'ujemna' : 'dodatnia'}): x = ${numStr(c - b)} : ${par(a)} = ${numStr(x0)}.${a < 0 ? ' Dzielenie przez liczbę ujemną nie zmienia znaku równości.' : ''}` },
        { m: `x = ${numStr(x0)}`, note: `Sprawdzenie: dla x = ${numStr(x0)} lewa strona = ${a * x0 + b} = prawa strona.` }
      ]
    };
  }

  if (level === 2) {
    if (Math.random() < 0.5) {
      // ax + b = cx + d (rozwiązanie x0 jest całkowite z konstrukcji)
      const a = pick([-5, -4, -3, -2, -1, 1, 2, 2, 3, 3, 4, 5]);
      let c, x0, b, d, A, B;
      do {
        do { c = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]); } while (c === a);
        x0 = pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]);
        do { b = R(-8, 8); } while (b === 0);
        A = a - c;
        B = A * x0;
        d = B + b;
      } while (Math.abs(d) > 25);
      const wrongs = [-x0, x0 + 1, x0 - 1, x0 + 2, x0 - 2];
      if ((d + b) % (a - c) === 0 && (d + b) / (a - c) !== x0) wrongs.push((d + b) / (a - c));
      return {
        q: `Rozwiąż równanie: ${linStr(a, b)} = ${linStr(c, d)}`,
        opts: numOpts(x0, wrongs, v => `x = ${numStr(v)}`),
        steps: [
          { m: `${linStr(A, 0)} = ${numStr(B)}`, note: `Przenosimy wyrazy z x na lewą stronę, a liczby na prawą (od obu stron odejmujemy to samo): (${numStr(a)} − ${par(c)})x = ${par(d)} − ${par(b)}, czyli ${linStr(A, 0)} = ${numStr(B)}.` },
          { m: `x = ${numStr(B)} : ${par(A)} = ${numStr(x0)}`, note: `Dzielimy obie strony przez ${par(A)} (liczba ${A < 0 ? 'ujemna' : 'dodatnia'}): x = ${numStr(B)} : ${par(A)} = ${numStr(x0)}.${A < 0 ? ' W równaniu znak równości się nie zmienia.' : ''}` },
          { m: `x = ${numStr(x0)}`, note: `Sprawdzenie: lewa strona = ${a * x0 + b}, prawa strona = ${c * x0 + d}.` }
        ]
      };
    }
    // ax + b < c
    const sym = pick(RELS);
    const a = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
    let x0;
    do { x0 = R(-9, 9); } while (x0 === 0);
    let b;
    do { b = R(-10, 10); } while (b === 0);
    const c = a * x0 + b;
    const correctSym = a > 0 ? sym : flipRel(sym);
    return {
      q: `Rozwiąż nierówność: ${linStr(a, b)} ${sym} ${numStr(c)}`,
      opts: ineqOpts(correctSym, numStr(x0)),
      steps: [
        { m: `${linStr(a, 0)} ${sym} ${numStr(c - b)}`, note: `${b > 0 ? `Odejmujemy ${b} od obu stron` : `Dodajemy ${Math.abs(b)} do obu stron`}: ${linStr(a, b)} ${b > 0 ? `− ${b}` : `+ ${Math.abs(b)}`} ${sym} ${numStr(c)} ${b > 0 ? `− ${b}` : `+ ${Math.abs(b)}`}, czyli ${linStr(a, 0)} ${sym} ${numStr(c - b)}.` },
        {
          m: `x ${a < 0 ? `<span class="hl">${correctSym}</span>` : correctSym} ${numStr(x0)}`,
          note: a < 0 ? `Dzielimy obie strony przez ${par(a)} < 0 — liczba ujemna, więc znak nierówności się odwraca (${sym} → ${correctSym}).` : `Dzielimy obie strony przez ${par(a)} > 0 — liczba dodatnia, więc znak nierówności zostaje bez zmian (${sym}).`
        },
        { m: intervalHTML(correctSym, numStr(x0)), note: `To ${['<', '≤'].includes(correctSym) ? 'lewa' : 'prawa'} półprosta; ${['<', '>'].includes(correctSym) ? 'punkt otwarty (nawias okrągły)' : 'punkt domknięty (nawias kwadratowy)'}, bo znak to „${correctSym}”.` },
        { m: `x ${correctSym} ${numStr(x0)}`, note: 'Wynik' }
      ]
    };
  }

  // poziom 3
  const r = Math.random();
  if (r < 0.38) {
    // równanie z nawiasami po obu stronach
    let x0, p, s, q, t, r0, u;
    do {
      x0 = R(-5, 5);
      p = pick([-4, -3, -2, -1, 1, 2, 2, 3, 3, 4]);
      do { s = pick([-4, -3, -2, -1, 1, 2, 2, 3, 3, 4]); } while (s === p);
      q = pick(NZ5); t = pick(NZ5); r0 = R(-6, 6);
      u = p * (x0 + q) + r0 - s * (x0 + t);
    } while (Math.abs(u) > 20);
    const Lc = p * q + r0, Rc = s * t + u;
    const wrongs = [-x0, x0 + 1, x0 - 1, x0 + 2, x0 - 2];
    const lhs = addConst(factorParen(p, q), r0);
    const rhs = addConst(factorParen(s, t), u);
    return {
      q: `Rozwiąż równanie: ${lhs} = ${rhs}`,
      opts: numOpts(x0, wrongs, v => `x = ${numStr(v)}`),
      steps: [
        { m: `${linStr(p, Lc)} = ${linStr(s, Rc)}`, note: 'Wymnażamy nawiasy po obu stronach i porządkujemy wyrazy.' },
        { m: `${linStr(p - s, 0)} = ${numStr(Rc - Lc)}`, note: `Przenosimy x na lewą stronę, a liczby na prawą (odejmujemy to samo od obu stron): (${numStr(p)} − ${par(s)})x = ${par(Rc)} − ${par(Lc)}, czyli ${linStr(p - s, 0)} = ${numStr(Rc - Lc)}.` },
        { m: `x = ${numStr(Rc - Lc)} : ${par(p - s)} = ${numStr(x0)}`, note: `Dzielimy obie strony przez ${par(p - s)} (liczba ${p - s < 0 ? 'ujemna' : 'dodatnia'}): x = ${numStr(Rc - Lc)} : ${par(p - s)} = ${numStr(x0)}.${p - s < 0 ? ' W równaniu znak równości się nie zmienia.' : ''}` },
        { m: `x = ${numStr(x0)}`, note: 'Wynik' }
      ]
    };
  }
  if (r < 0.58) {
    // równanie tożsamościowe albo sprzeczne (współczynnik przy x się zeruje)
    const p = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
    const q = pick(NZ5), r0 = R(-8, 8);
    const isIdentity = Math.random() < 0.5;
    const s = p * q + r0 + (isIdentity ? 0 : pick([-3, -2, -1, 1, 2, 3]));
    const LHS = addConst(factorParen(p, q), r0);
    const RHS = linStr(p, s);
    const ALL = 'nieskończenie wiele rozwiązań (x ∈ ℝ)';
    const NONE = 'brak rozwiązań';
    const correct = isIdentity ? ALL : NONE;
    const extras = [];
    for (const v of [-q, 0, 1, -1, q, 2]) {
      const txt = `x = ${numStr(v)}`;
      if (!extras.includes(txt)) extras.push(txt);
    }
    const opts = [correct, isIdentity ? NONE : ALL, ...extras].slice(0, 4);
    const steps = [
      { m: `${linStr(p, p * q + r0)} = ${linStr(p, s)}`, note: 'Wymnażamy nawias po lewej stronie i porządkujemy.' },
      isIdentity
        ? { m: `0 = 0`, note: `Po odjęciu ${linStr(p, 0)} od obu stron zostaje zdanie zawsze prawdziwe: ${p * q + r0} = ${s}. Współczynnik przy x się skrócił (0·x) — nie dzielimy przez 0, tylko stwierdzamy tożsamość.` }
        : { m: `0 = ${numStr(s - (p * q + r0))}`, note: `Po odjęciu ${linStr(p, 0)} od obu stron zostaje zdanie sprzeczne: 0 = ${numStr(s - (p * q + r0))} ≠ 0. Współczynnik przy x się skrócił (0·x) — równanie nie ma rozwiązań.` },
      { m: isIdentity ? ALL : NONE, note: isIdentity ? 'Równanie tożsamościowe: każda liczba rzeczywista jest rozwiązaniem.' : 'Równanie sprzeczne: żadna liczba nie jest rozwiązaniem.' }
    ];
    return {
      q: `Rozwiąż równanie: ${LHS} = ${RHS}`,
      opts,
      steps
    };
  }
  // nierówność z nawiasem
  let sym, a, b, c, x0, d;
  do {
    sym = pick(RELS);
    a = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
    do { b = R(-4, 4); } while (b === 0);
    c = R(-6, 6);
    do { x0 = R(-6, 6); } while (x0 === 0);
    d = a * (x0 + b) + c;
  } while (Math.abs(d) > 24);
  const K = a * b + c;
  const correctSym = a > 0 ? sym : flipRel(sym);
  const wrongs = ineqOpts(correctSym, numStr(x0));
  return {
    q: `Rozwiąż nierówność: ${addConst(factorParen(a, b), c)} ${sym} ${numStr(d)}`,
    opts: wrongs,
    steps: [
      { m: `${linStr(a, K)} ${sym} ${numStr(d)}`, note: 'Wymnażamy nawias po lewej stronie i porządkujemy wyrazy.' },
      { m: `${linStr(a, 0)} ${sym} ${numStr(d - K)}`, note: K > 0 ? `Odejmujemy ${K} od obu stron: ${linStr(a, K)} ${sym} ${numStr(d)} − ${K}, czyli ${linStr(a, 0)} ${sym} ${numStr(d - K)}.` : K < 0 ? `Dodajemy ${Math.abs(K)} do obu stron: ${linStr(a, K)} ${sym} ${numStr(d)} + ${Math.abs(K)}, czyli ${linStr(a, 0)} ${sym} ${numStr(d - K)}.` : 'Liczba po lewej stronie już się skróciła — zostaje tylko wyraz z x.' },
      {
        m: `x ${a < 0 ? `<span class="hl">${correctSym}</span>` : correctSym} ${numStr(x0)}`,
        note: a < 0 ? `Dzielimy obie strony przez ${par(a)} < 0 — liczba ujemna, więc znak nierówności się odwraca (${sym} → ${correctSym}).` : `Dzielimy obie strony przez ${par(a)} > 0 — liczba dodatnia, więc znak nierówności zostaje bez zmian (${sym}).`
      },
      { m: intervalHTML(correctSym, numStr(x0)), note: 'Zapisujemy rozwiązanie w postaci przedziału.' },
      { m: `x ${correctSym} ${numStr(x0)}`, note: 'Wynik' }
    ]
  };
}

/* ============================================================
   LEKCJE: krótki lead + interaktywne laboratorium
   ============================================================ */
const NEW_TOPICS = [
  {
    id: 'procenty', name: 'Procenty', make: percentQuestion,
    lesson: {
      lab: 'procenty',
      lead: 'Procent to setna część całości — zamieniaj go na ułamki zwykłe lub dziesiętne. Sprawdź, jak liczysz procent z liczby i cenę po zmianie.'
    }
  },
  {
    id: 'pierwiastki', name: 'Pierwiastki', make: rootQuestion,
    lesson: {
      lab: 'pierwiastki',
      lead: '√a to bok kwadratu o polu a. Zobacz, jak z rozkładu na czynniki pierwsze wyłączamy pary przed znak pierwiastka.'
    }
  },
  {
    id: 'potegi', name: 'Potęgi', make: powerQuestion,
    lesson: {
      lab: 'potegi',
      lead: 'Potęga to wielokrotne mnożenie. Sprawdź wzrost aⁿ, ujemny wykładnik i wykładnik ułamkowy.'
    }
  },
  {
    id: 'logarytmy', name: 'Logarytmy', make: logQuestion,
    lesson: {
      lab: 'logarytmy',
      lead: 'log<sub>a</sub> x = y to to samo co a<sup>y</sup> = x. Zobacz, gdzie w obu zapisach „przechodzą” te same liczby.'
    }
  },
  {
    id: 'modul', name: 'Moduł liczby', make: modulQuestion,
    lesson: {
      lab: 'modul',
      lead: 'Moduł |x| to odległość liczby x od zera na osi liczbowej — zawsze nieujemna. Na przykład |−5| = 5, |3| = 3, |0| = 0.'
    }
  },
  {
    id: 'rownania', name: 'Równania i nierówności liniowe', make: linearQuestion,
    lesson: {
      lab: 'rownania',
      lead: 'Równanie to równowaga — tę samą operację wykonujesz na obu stronach. Przy nierówności pamiętaj o odwróceniu znaku przy mnożeniu lub dzieleniu przez liczbę ujemną.'
    }
  }
];

const TOPICS = [...NEW_TOPICS, ...OLD_TOPICS];

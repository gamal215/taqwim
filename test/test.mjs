import { toHijri, fromHijri, hijriMonthLength, monthGrid, occasionsOf, OCCASIONS, utcDate, isoOf } from '../src/all.js';
let pass = 0, fail = 0;
const eq = (a, b, m) => { if (a === b) pass++; else { fail++; console.log('FAIL', m, '|', a, '!=', b); } };
const ok = (c, m) => eq(!!c, true, m);
const DAY = 86400000;

// 1) دورة كاملة: كل يوم من ٢٠١٨ إلى ٢٠٣٠ يرجع لنفسه، والأيام متتالية
let prev = null, days = 0;
for (let t = Date.UTC(2018, 0, 1, 12); t <= Date.UTC(2030, 11, 31, 12); t += DAY) {
  const dt = new Date(t);
  const h = toHijri(dt);
  const back = fromHijri(h.y, h.m, h.d);
  eq(back && back.getTime(), t, 'دورة ' + isoOf(dt));
  ok(h.m >= 1 && h.m <= 12 && h.d >= 1 && h.d <= 30, 'نطاق');
  eq(h.weekday, dt.getUTCDay(), 'يوم الأسبوع');
  if (prev) ok((h.y === prev.y && h.m === prev.m && h.d === prev.d + 1) || (h.d === 1 && ((h.m === prev.m + 1 && h.y === prev.y) || (h.m === 1 && h.y === prev.y + 1))), 'تتابع ' + isoOf(dt));
  prev = h; days++;
}
ok(days > 4000, 'عدد الأيام');

// 2) أطوال الأشهر والسنوات
for (let y = 1440; y <= 1450; y++) {
  let yl = 0;
  for (let m = 1; m <= 12; m++) { const L = hijriMonthLength(y, m); ok(L === 29 || L === 30, `طول شهر ${y}/${m}`); yl += L; }
  ok(yl === 354 || yl === 355, `طول سنة ${y}: ${yl}`);
}

// 3) الإزاحة: offset=+1 يعني أن اليوم الهجري يسبق بيوم
{
  const dt = utcDate(2025, 3, 1);
  const a = toHijri(dt, 0), b = toHijri(dt, 1);
  ok(b.d === a.d + 1 || b.d === 1, 'offset');
  eq(isoOf(fromHijri(a.y, a.m, a.d, 0)), '2025-03-01', 'offset 0');
  eq(isoOf(fromHijri(b.y, b.m, b.d, 1)), '2025-03-01', 'offset 1 يعيد نفس اليوم');
}

// 4) شبكة الشهر
for (const [y, m] of [[1447, 9], [1447, 10], [1448, 1], [1448, 6]]) {
  const g = monthGrid(y, m);
  eq(g.weeks.length >= 4 && g.weeks.length <= 6, true, 'أسابيع');
  ok(g.weeks.every((w) => w.length === 7), 'سبعة أيام');
  const cells = g.weeks.flat().filter(Boolean);
  eq(cells.length, g.len, 'عدد الأيام');
  eq(g.weeks[0].findIndex(Boolean), new Date(g.first + 'T12:00:00Z').getUTCDay(), 'بداية الشهر في يومه');
}

// 5) المناسبات
for (const y of [1446, 1447, 1448]) {
  const oc = occasionsOf(y);
  eq(oc.length, OCCASIONS.length, 'كل المناسبات');
  ok(oc.every((o) => o.gregorian), 'لكل مناسبة تاريخ');
  const dates = oc.map((o) => o.gregorian);
  ok(dates.slice().sort().join() === dates.join(), 'مرتبة زمنيًا');
}
console.log(`نجح ${pass}، فشل ${fail}`);
process.exit(fail ? 1 : 0);

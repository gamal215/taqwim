// اختبارات القبطي والعطلات والمحتوى الزراعي.
import { toCoptic, fromCoptic, copticMonthStarts, toutStart, copticMonthLength, copticYearLength, copticEaster, shamElNessim, holidaysOf, COPTIC_INFO, COPTIC_MONTHS, SEASONS, AGRI_OCCASIONS, SOURCES, utcDate, isoOf, fromHijri } from '../src/all.js';
let pass = 0, fail = 0;
const eq = (a, b, m) => { if (a === b) pass++; else { fail++; console.log('FAIL', m, '|', a, '!=', b); } };
const ok = (c, m) => eq(!!c, true, m);
const DAY = 86400000;

// 1) الحساب القبطي يطابق Intl (coptic) يومًا بيوم من ٢٠١٩ إلى ٢٠٤٠ (نحو ٨٠٠٠ يوم)
const F = new Intl.DateTimeFormat('en-u-ca-coptic-nu-latn', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' });
let n = 0;
for (let t = Date.UTC(2019, 0, 1, 12); t <= Date.UTC(2040, 11, 31, 12); t += DAY) {
  const dt = new Date(t);
  const p = Object.fromEntries(F.formatToParts(dt).filter((x) => x.type !== 'literal').map((x) => [x.type, +x.value]));
  const c = toCoptic(dt);
  if (c.y !== p.year || c.m !== p.month || c.d !== p.day) eq(JSON.stringify(c), JSON.stringify(p), 'قبطي ' + isoOf(dt));
  else pass++;
  eq(fromCoptic(c.y, c.m, c.d).getTime(), t, 'عودة قبطي ' + isoOf(dt));
  n++;
}
ok(n > 7000, 'عدد الأيام');

// 2) أطوال السنوات والشهور
for (let y = 1735; y <= 1760; y++) {
  let s = 0; for (let m = 1; m <= 13; m++) s += copticMonthLength(y, m);
  eq(s, copticYearLength(y), 'طول سنة قبطية ' + y);
  ok(s === 365 || s === 366, 'سنة ٣٦٥ أو ٣٦٦');
  const st = copticMonthStarts(y);
  eq(st.length, 13, '١٣ شهرًا');
  ok(st.every((x, i) => i === 0 || x.start > st[i - 1].start), 'ترتيب البدايات');
}

// 3) مصادر خارجية (timeanddate.com ومقارنات رسمية) للفصح القبطي وشم النسيم
const EASTER = { 2023: '2023-04-16', 2024: '2024-05-05', 2025: '2025-04-20', 2026: '2026-04-12' };
for (const [y, e] of Object.entries(EASTER)) eq(isoOf(copticEaster(+y)), e, 'الفصح ' + y);
eq(isoOf(shamElNessim(2025)), '2025-04-21', 'شم النسيم ٢٠٢٥ (رئاسة الجمهورية ومجلس الوزراء)');
eq(isoOf(shamElNessim(2024)), '2024-05-06', 'شم النسيم ٢٠٢٤');
eq(toCoptic(utcDate(2027, 1, 7)).m, 4, 'ميلاد قبطي في كيهك'); eq(toCoptic(utcDate(2027, 1, 7)).d, 29, '٢٩ كيهك');
eq(isoOf(toutStart ? toutStart(1743) : new Date(0)).slice(5), '09-11', 'توت ١٧٤٣');
// 4) مواسم الغطاس والنقطة: ١١ طوبة = ١٩ يناير عادةً، و١١ بؤونة = ١٨ يونيو عادةً
eq(isoOf(fromCoptic(1742, 5, 11)), '2026-01-19', 'الغطاس ١٩ يناير ٢٠٢٦');
eq(isoOf(fromCoptic(1742, 10, 11)), '2026-06-18', 'نزول النقطة ١٨ يونيو ٢٠٢٦');

// 5) المحتوى الزراعي: اكتمال وإسناد
eq(COPTIC_INFO.length, 13, '١٣ شهرًا');
const SRC = new Set(SOURCES.map((s) => s.id));
for (const x of [...COPTIC_INFO, ...SEASONS, ...AGRI_OCCASIONS]) ok(x.src.split(',').every((s) => SRC.has(s)), 'مصدر معروف ' + (x.name || x.m));
ok(COPTIC_INFO.slice(0, 12).every((x) => x.proverb && x.farm && x.meaning), 'مثل وعمل ومعنى');
ok(SOURCES.every((s) => /^https:\/\//.test(s.url)), 'روابط https');
eq(COPTIC_MONTHS.length, 13, 'أسماء الشهور');
for (const o of AGRI_OCCASIONS) ok(o.m >= 1 && o.m <= 13 && o.d >= 1 && o.d <= 30, 'مناسبة زراعية صالحة');

// 6) العطلات: كل سنة فيها السبع الثابتة وشم النسيم والأعياد الهجرية
for (let y = 2024; y <= 2030; y++) {
  const h = holidaysOf(y);
  eq(h.filter((x) => x.kind === 'fixed').length, 7, 'ثابتة ' + y);
  ok(h.some((x) => x.name === 'عيد شم النسيم'), 'شم النسيم ' + y);
  ok(h.filter((x) => x.name.startsWith('عيد الفطر')).length >= 2, 'الفطر ' + y);
  ok(h.every((x) => x.date.startsWith(String(y))), 'السنة ' + y);
  const d = h.map((x) => x.date); ok(d.slice().sort().join() === d.join(), 'مرتبة ' + y);
}
// مقارنة أم القرى بتواريخ مصر المنشورة (timeanddate.com، مصدر ثانوي): ١٥ تاريخًا
const EG = [
  [9, 1, 1444, '2023-03-23'], [9, 1, 1445, '2024-03-11'], [9, 1, 1446, '2025-03-01'], [9, 1, 1447, '2026-02-19'],
  [10, 1, 1443, '2022-05-02'], [10, 1, 1444, '2023-04-21'], [10, 1, 1445, '2024-04-10'], [10, 1, 1446, '2025-03-31'], [10, 1, 1447, '2026-03-20'],
  [12, 10, 1443, '2022-07-09'], [12, 10, 1446, '2025-06-06'], [12, 10, 1447, '2026-05-27'],
  [3, 12, 1444, '2022-10-08'], [3, 12, 1447, '2025-09-04'], [3, 12, 1448, '2026-08-25'],
];
let same = 0, plus1 = 0, other = 0;
for (const [m, d, y, eg] of EG) {
  const uq = fromHijri(y, m, d), uq1 = fromHijri(y, m, d, -1);
  if (isoOf(uq) === eg) same++; else if (isoOf(uq1) === eg) plus1++; else other++;
}
console.log(`أم القرى مقابل مصر: متطابق ${same}، يتطابق بإزاحة −١: ${plus1}، غير ذلك: ${other}`);
eq(same, 13, 'عدد المتطابق'); eq(plus1, 2, 'عدد إزاحة −١'); eq(other, 0, 'لا غير');
console.log(`نجح ${pass}، فشل ${fail}`);
process.exit(fail ? 1 : 0);

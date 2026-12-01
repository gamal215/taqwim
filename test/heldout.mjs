// المحجوزة: تواريخ أم القرى المرجعية (من ذاكرة المؤلف لإعلانات التقويم الرسمي)
// كُتبت قبل تشغيل المحرك عليها، وشُغّلت مرة واحدة. أي اختلاف يُراجَع بمصدر ويُفصح عنه.
// (تواريخ ٢٠٢٤-٠٣-١١ و٢٠٢٤-٠٧-٠٧ و٢٠٢٤-٠٦-١٦ رأيتها في تجربة استكشاف قبل الكتابة، فهي خارج المحجوزة.)
import { toHijri, fromHijri, isoOf } from '../src/all.js';
const REF = [
  ['1447-01-01', '2025-06-26'],
  ['1446-09-01', '2025-03-01'],
  ['1446-10-01', '2025-03-30'],
  ['1446-12-10', '2025-06-06'],
  ['1447-09-01', '2026-02-18'],
  ['1445-01-01', '2023-07-19'],
  ['1446-01-10', '2024-07-16'],
  ['1446-03-12', '2024-09-15'],
  ['1447-10-01', '2026-03-20'],
];
let pass = 0, fail = 0;
for (const [h, g] of REF) {
  const [y, m, d] = h.split('-').map(Number);
  const got = fromHijri(y, m, d);
  const gi = got ? isoOf(got) : null;
  const back = toHijri(new Date(g + 'T12:00:00Z'));
  const okF = gi === g, okB = back.y === y && back.m === m && back.d === d;
  if (okF && okB) pass++; else { fail++; console.log('MISS', h, 'fromHijri', gi, 'want', g, 'toHijri', JSON.stringify(back)); }
}
console.log(`المحجوزة: ${pass}/${REF.length}`);
process.exit(fail ? 1 : 0);

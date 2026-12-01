// ---------- التقويم الهجري (أم القرى) عبر محرك المتصفح ----------
// لا جداول مضمّنة: التحويل من Intl في المتصفح أو Node (تقويم islamic-umalqura).
// أم القرى تقويم حسابي؛ قد يختلف يومًا عن إعلان الرؤية في بلدك (دار الإفتاء مثلًا)،
// لذا كل دالة تقبل offset بالأيام (-1 أو 0 أو +1) يضبطه المعلم.

const FMT = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',
  { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' });

export const HIJRI_MONTHS = ['مُحَرَّم', 'صَفَر', 'رَبِيع الأَوَّل', 'رَبِيع الآخِر', 'جُمَادَى الأُولَى', 'جُمَادَى الآخِرَة',
  'رَجَب', 'شَعْبَان', 'رَمَضَان', 'شَوَّال', 'ذُو القَعْدَة', 'ذُو الحِجَّة'];
export const GREG_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
export const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

const DAY = 86400000;
export const utcDate = (y, m, d) => new Date(Date.UTC(y, m - 1, d, 12));
export const isoOf = (dt) => dt.toISOString().slice(0, 10);

// ميلادي ← هجري. offset: عدد الأيام المضافة للتاريخ قبل التحويل (رؤية محلية).
export const toHijri = (dt, offset = 0) => {
  const t = new Date(dt.getTime() + offset * DAY);
  const p = Object.fromEntries(FMT.formatToParts(t).filter((x) => x.type !== 'literal').map((x) => [x.type, +x.value]));
  return { y: p.year, m: p.month, d: p.day, weekday: t.getUTCDay() };
};

// هجري ← ميلادي: تقدير حسابي ثم بحث ثنائي على مفتاح التاريخ الهجري (متزايد مع الأيام).
const keyOf = (h) => h.y * 10000 + h.m * 100 + h.d;
export const fromHijri = (y, m, d, offset = 0) => {
  const guess = Math.round((y - 1) * 354.367 + (m - 1) * 29.53 + (d - 1));
  const epoch = Date.UTC(622, 6, 16, 12);
  let lo = Math.floor(guess) - 150, hi = Math.floor(guess) + 150;
  const target = y * 10000 + m * 100 + d;
  const at = (n) => keyOf(toHijri(new Date(epoch + n * DAY), offset));
  if (at(lo) > target || at(hi) < target) return null;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (at(mid) < target) lo = mid + 1; else hi = mid;
  }
  return at(lo) === target ? new Date(epoch + lo * DAY) : null;
};

export const hijriMonthLength = (y, m, offset = 0) => (fromHijri(y, m, 30, offset) ? 30 : 29);

// مناسبات بتاريخها الهجري المعتاد. تعريف تعليمي، وليس حكمًا شرعيًا بثبوت الشهر.
export const OCCASIONS = [
  { m: 1, d: 1, name: 'رأس السنة الهجرية' },
  { m: 1, d: 10, name: 'يوم عاشوراء' },
  { m: 3, d: 12, name: 'المولد النبوي (بحسب التاريخ المعتاد)' },
  { m: 7, d: 27, name: 'الإسراء والمعراج (بحسب التاريخ المشهور)' },
  { m: 8, d: 15, name: 'ليلة النصف من شعبان (بحسب التاريخ المشهور)' },
  { m: 9, d: 1, name: 'أول رمضان' },
  { m: 10, d: 1, name: 'عيد الفطر' },
  { m: 12, d: 9, name: 'يوم عرفة' },
  { m: 12, d: 10, name: 'عيد الأضحى' },
];

export const occasionsOf = (y, offset = 0) => OCCASIONS.map((o) => {
  const g = fromHijri(y, o.m, o.d, offset);
  return { ...o, y, gregorian: g ? isoOf(g) : null, weekday: g ? g.getUTCDay() : null };
});

// شبكة شهر هجري: أسابيع من الأحد إلى السبت، كل خانة بتاريخها الميلادي.
export const monthGrid = (y, m, offset = 0) => {
  const len = hijriMonthLength(y, m, offset);
  const first = fromHijri(y, m, 1, offset);
  const lead = first.getUTCDay();
  const cells = Array(lead).fill(null);
  for (let d = 1; d <= len; d++) {
    const g = new Date(first.getTime() + (d - 1) * DAY);
    cells.push({ hd: d, gd: g.getUTCDate(), gm: g.getUTCMonth() + 1, gy: g.getUTCFullYear() });
  }
  while (cells.length % 7) cells.push(null);
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return { y, m, len, first: isoOf(first), weeks };
};

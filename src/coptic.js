// ---------- التقويم القبطي (المصري) ----------
// ١٣ شهرًا: اثنا عشر شهرًا من ٣٠ يومًا ثم النسيء (٥ أيام، و٦ في السنة الكبيسة).
// التحويل بالحساب (حتمي، صالح بين ١٩٠١ و٢٠٩٩م)، ويتحقق الاختبار منه يومًا بيوم
// من تقويم coptic في Intl بالمتصفح، فلا جدول مضمّن.
export const COPTIC_MONTHS = ['توت', 'بابه', 'هاتور', 'كيهك', 'طوبة', 'أمشير', 'برمهات', 'برمودة', 'بشنس', 'بؤونة', 'أبيب', 'مسرى', 'النسيء'];

const DAY = 86400000;
const isLeapG = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
// أول توت من السنة القبطية y يقع في ١١ سبتمبر، أو ١٢ سبتمبر إذا كانت السنة الميلادية التالية كبيسة.
export const toutStart = (cy) => {
  const g = cy + 283;
  return new Date(Date.UTC(g, 8, isLeapG(g + 1) ? 12 : 11, 12));
};
export const fromCoptic = (cy, m, d) => new Date(toutStart(cy).getTime() + ((m - 1) * 30 + (d - 1)) * DAY);
export const copticYearLength = (cy) => (isLeapG(cy + 284) ? 366 : 365);
export const copticMonthLength = (cy, m) => (m < 13 ? 30 : (copticYearLength(cy) === 366 ? 6 : 5));

export const toCoptic = (dt) => {
  const t = Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate(), 12);
  let cy = dt.getUTCFullYear() - 283;
  if (t < toutStart(cy).getTime()) cy--;
  const n = Math.round((t - toutStart(cy).getTime()) / DAY);
  return { y: cy, m: Math.floor(n / 30) + 1, d: (n % 30) + 1 };
};

// بدايات شهور السنة القبطية بتواريخها الميلادية.
export const copticMonthStarts = (cy) => COPTIC_MONTHS.map((name, i) => {
  const s = fromCoptic(cy, i + 1, 1);
  return { m: i + 1, name, start: s.toISOString().slice(0, 10), length: copticMonthLength(cy, i + 1) };
});

// عيد الفصح القبطي (الأرثوذكسي): حساب الفصح اليولياني ثم +١٣ يومًا (صالح ١٩٠٠–٢٠٩٩م).
export const copticEaster = (y) => {
  const a = y % 4, b = y % 7, c = y % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const x = d + e + 114;
  const month = Math.floor(x / 31), day = (x % 31) + 1;
  return new Date(Date.UTC(y, month - 1, day + 13, 12));
};
// شم النسيم: الاثنين التالي للفصح القبطي.
export const shamElNessim = (y) => new Date(copticEaster(y).getTime() + DAY);

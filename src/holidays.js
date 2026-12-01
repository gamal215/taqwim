// ---------- العطلات والأعياد الرسمية ----------
// القائمة من قرار وزير العمل ٢٩٤ لسنة ٢٠٢٥ (المصدر decree). تواريخ الأعياد الهجرية تُحسب من أم القرى
// مع إزاحة الرؤية؛ وشم النسيم من حساب الفصح القبطي؛ والباقي بتواريخ ميلادية ثابتة.
// لا تتضمن الأداة قرارات النقل (ترحيل الإجازة إلى الخميس مثلًا) لأنها تصدر سنويًا عن مجلس الوزراء.
import { fromHijri, isoOf, utcDate } from './hijri.js';
import { copticEaster, shamElNessim } from './coptic.js';

export const FIXED = [
  { m: 1, d: 7, name: 'عيد الميلاد المجيد' },
  { m: 1, d: 25, name: 'عيد ثورة ٢٥ يناير وعيد الشرطة' },
  { m: 4, d: 25, name: 'عيد تحرير سيناء' },
  { m: 5, d: 1, name: 'عيد العمال' },
  { m: 6, d: 30, name: 'عيد ثورة ٣٠ يونيو' },
  { m: 7, d: 23, name: 'عيد ثورة ٢٣ يوليو' },
  { m: 10, d: 6, name: 'عيد القوات المسلحة' },
];
const HIJRI_HOL = [
  { hm: 1, hd: 1, name: 'رأس السنة الهجرية' },
  { hm: 3, hd: 12, name: 'المولد النبوي الشريف' },
  { hm: 9, hd: 1, name: 'أول رمضان (ليس عطلة، للعلم)', obs: true },
  { hm: 10, hd: 1, name: 'عيد الفطر (اليوم الأول)' },
  { hm: 10, hd: 2, name: 'عيد الفطر (اليوم الثاني)' },
  { hm: 12, hd: 9, name: 'وقفة عرفة' },
  { hm: 12, hd: 10, name: 'عيد الأضحى (اليوم الأول)' },
  { hm: 12, hd: 11, name: 'عيد الأضحى (اليوم الثاني)' },
];

// كل عطلة وقعت في السنة الميلادية y. السنة الهجرية تُمسح من (y-579) إلى (y-577).
export const holidaysOf = (y, offset = 0) => {
  const out = FIXED.map((f) => ({ date: isoOf(utcDate(y, f.m, f.d)), name: f.name, kind: 'fixed' }));
  out.push({ date: isoOf(shamElNessim(y)), name: 'عيد شم النسيم', kind: 'coptic' });
  out.push({ date: isoOf(copticEaster(y)), name: 'عيد القيامة المجيد (الفصح القبطي، للعلم)', kind: 'coptic', obs: true });
  for (let hy = y - 580; hy <= y - 576; hy++) for (const h of HIJRI_HOL) {
    const g = fromHijri(hy, h.hm, h.hd, offset);
    if (g && g.getUTCFullYear() === y) out.push({ date: isoOf(g), name: h.name, kind: 'hijri', obs: !!h.obs });
  }
  return out.sort((a, b) => (a.date < b.date ? -1 : 1)).map((x) => ({ ...x, weekday: new Date(x.date + 'T12:00:00Z').getUTCDay() }));
};

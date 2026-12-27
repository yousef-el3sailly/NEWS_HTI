const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

const COLLOQUIAL_REPLACEMENTS: Array<[RegExp, string]> = [
  [/(?<=^|\s)(?:و)?(?:ال)?ميد\s*تيرم(?=$|\s)/g, "ميدتيرم"],
  [/(?<=^|\s)(?:و)?(?:ال)?ميدترم(?=$|\s)/g, "ميدتيرم"],
  [/(?<=^|\s)(?:و)?(?:ال)?ميد\s*ترم(?=$|\s)/g, "ميدتيرم"],
  [/(?<=^|\s)(?:و)?(?:ال)?ميد(?=$|\s)/g, "ميدتيرم"],
  [/(?<=^|\s)(?:و)?(?:ال)?فاينال(?=$|\s)/g, "فاينل"],
  [/(?<=^|\s)(?:و)?(?:ال)?فينال(?=$|\s)/g, "فاينل"],
  [/(?<=^|\s)(?:و)?(?:ال)?فاينل(?=$|\s)/g, "فاينل"],
  [/(?<=^|\s)(?:و)?(?:ال)?فلو\s*تشارت(?=$|\s)/g, "فلوتشارت"],
  [/(?<=^|\s)(?:و)?(?:ال)?فلو\s*شارت(?=$|\s)/g, "فلوتشارت"],
  [/(?<=^|\s)لوجستيات(?=$|\s)/g, "لوجيستيات"],
  [/(?<=^|\s)اللوجستيات(?=$|\s)/g, "اللوجيستيات"],
  [/(?<=^|\s)اليكترونيه(?=$|\s)/g, "الكترونيه"],
  [/(?<=^|\s)الاليكترونيه(?=$|\s)/g, "الالكترونيه"],
  [/(?<=^|\s)مايكرو(?=$|\s)/g, "اقتصاد جزئي"],
  [/(?<=^|\s)ميكرو(?=$|\s)/g, "اقتصاد جزئي"],
  [/(?<=^|\s)ماكرو(?=$|\s)/g, "اقتصاد كلي"],
  [/(?<=^|\s)تيمز(?=$|\s)/g, "teams"],
  [/(?<=^|\s)ايفون(?=$|\s)/g, "iphone"],
  [/(?<=^|\s)اندرويد(?=$|\s)/g, "android"],
  [/(?<=^|\s)(?:ال)?ريبورت(?=$|\s)/g, "تقرير"],
  [/(?<=^|\s)نوتس(?=$|\s)/g, "notes"],
  [/(?<=^|\s)سلايدز(?=$|\s)/g, "slides"],
  [/(?<=^|\s)سلايدات(?=$|\s)/g, "slides"],
  [/(?<=^|\s)(?:و)?(?:ال)?شيتات(?=$|\s)/g, "شيت"],
  [/(?<=^|\s)(?:و)?(?:ال)?شيت(?=$|\s)/g, "شيت"],
  [/(?<=^|\s)(?:و)?(?:ال)?مذكرات(?=$|\s)/g, "مذكره"],
  [/(?<=^|\s)(?:و)?(?:ال)?مذكره(?=$|\s)/g, "مذكره"],
  [/(?<=^|\s)(?:و)?(?:ال)?ملخصات(?=$|\s)/g, "ملخص"],
  [/(?<=^|\s)(?:و)?(?:ال)?ملخص(?=$|\s)/g, "ملخص"],
  [/(?<=^|\s)(?:و)?(?:ال)?تلخيصات(?=$|\s)/g, "ملخص"],
  [/(?<=^|\s)(?:و)?(?:ال)?تلخيص(?=$|\s)/g, "ملخص"],
  [/(?<=^|\s)(?:و)?(?:ال)?امتحانات(?=$|\s)/g, "امتحان"],
  [/(?<=^|\s)(?:و)?(?:ال)?امتحان(?=$|\s)/g, "امتحان"],
  [/(?<=^|\s)(?:و)?(?:ال)?اختبارات(?=$|\s)/g, "امتحان"],
  [/(?<=^|\s)(?:و)?(?:ال)?اختبار(?=$|\s)/g, "امتحان"],
  [/(?<=^|\s)(?:و)?(?:ال)?محاضرات(?=$|\s)/g, "محاضره"],
  [/(?<=^|\s)(?:و)?(?:ال)?محاضره(?=$|\s)/g, "محاضره"],
  [/(?<=^|\s)(?:و)?(?:ال)?مراجع(?=$|\s)/g, "مرجع"],
  [/(?<=^|\s)(?:و)?(?:ال)?مرجع(?=$|\s)/g, "مرجع"],
  [/(?<=^|\s)مصادر(?=$|\s)/g, "مصدر"],
  [/(?<=^|\s)ملفات(?=$|\s)/g, "ملف"],
  [/(?<=^|\s)لماده(?=$|\s)/g, "ماده"],
  [/(?<=^|\s)للماده(?=$|\s)/g, "ماده"],
  [/(?<=^|\s)بماده(?=$|\s)/g, "ماده"],
  [/(?<=^|\s)درجاتي(?=$|\s)/g, "درجات"],
  [/(?<=^|\s)الدرجات(?=$|\s)/g, "درجات"],
  [/(?<=^|\s)الايميل(?=$|\s)/g, "ايميل"],
  [/(?<=^|\s)افعل(?=$|\s)/g, "تفعيل"],
  [/(?<=^|\s)اسحب(?=$|\s)/g, "سحب"],
  [/(?<=^|\s)اسجل(?=$|\s)/g, "تسجيل"],
  [/(?<=^|\s)اذاكر(?=$|\s)/g, "مذاكره"],
  [/(?<=^|\s)الماده دي(?=$|\s)/g, "الماده"],
];

/**
 * Normalizes Arabic and English text for resilient matching:
 * strips diacritics/tatweel, unifies Alef/Yaa/Taa Marbuta/digits,
 * and maps common Egyptian colloquialisms & spelling variants.
 */
export function normalizeAssistantText(value: string): string {
  let normalized = value
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/\u0640/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/[ىئ]/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ة/g, "ه")
    .replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String(PERSIAN_DIGITS.indexOf(digit)))
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");

  for (const [pattern, replacement] of COLLOQUIAL_REPLACEMENTS) {
    normalized = normalized.replace(pattern, replacement);
  }

  return normalized.trim().replace(/\s+/g, " ");
}

/**
 * Strips common Arabic definite article and single-letter prepositions
 * (`ل`, `و`, `ب`) for token-level subject comparison.
 */
export function normalizeArabicToken(token: string): string {
  let t = token.trim();
  if (t.length > 4 && (t.startsWith("وال") || t.startsWith("بال") || t.startsWith("كال"))) {
    t = t.slice(3);
  } else if (t.length > 4 && t.startsWith("لل")) {
    t = t.slice(2);
  } else if (t.length > 3 && t.startsWith("ال")) {
    t = t.slice(2);
  }
  return t;
}

export function tokenizeNormalized(normalizedText: string): string[] {
  if (!normalizedText) return [];
  return normalizedText.split(" ").filter((token) => token.length > 0);
}

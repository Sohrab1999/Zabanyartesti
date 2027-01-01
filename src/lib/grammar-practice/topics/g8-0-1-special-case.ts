/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث `[g8-0-1]` (صفحات ۹۵ تا ۹۷ جزوه):
 * دو آوای متفاوت ترکیب‌های ch (chair/teacher در برابر mechanic/technology) و wh (when در برابر who) + حرف بزرگ و on برای روزها.
 */

import type { SpecialCaseModule } from "../types";

export const G8_0_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "g8-0-1-sc-digraphs-and-day-capital-on",
  titleFa: "مورد ویژه: دو آوای متفاوت ch و wh (ص ۹۵) و قانون دوگانهٔ روزهای هفته (ص ۹۶)",
  sourceRefFa: "کتاب پایه هشتم (Prospect 2 — درس ۰، صفحات ۹۵ تا ۹۷: جدول حروف ترکیبی و نکات روزها)",
  generalRuleFa:
    "در جدول حروف ترکیبی صفحهٔ ۹۵، ترکیب ch معمولاً صدای «چ» (teacher, chair) و ترکیب wh صدای «و» (when) می‌دهد؛ همچنین روزهای هفته در جمله با حرف اضافه و نام مشخص می‌آیند.",
  specialConditionFa:
    "شرط ویژهٔ منبع: (۱) در برخی کلمات علمی/فنی جدول مانند mechanic و technology ترکیب ch صدای «ک» می‌دهد و در who ترکیب wh صدای «ه» دارد؛ (۲) طبق نکتهٔ صفحهٔ ۹۶، اسامی روزهای هفته همیشه با حرف بزرگ آغاز می‌شوند و حرف اضافهٔ آن‌ها on است (نه in و نه at).",
  generalLabelFa: "آوای رایج ch («چ») و پیش از حذف خطای حرف اضافه:",
  specialLabelFa: "آوای استثنایی ch («ک») و قاعدهٔ قطعی on + حرف بزرگ روز:",
  comparisons: [
    {
      generalEn: "Teacher - chair / When",
      specialEn: "Mechanic - technology / Who",
      noteFa: "در صفحهٔ ۹۵ کتاب هر دو جفت کنار هم آمده‌اند: ch در chair صدای «چ» اما در mechanic صدای «ک» می‌دهد؛ wh در who صدای «ه» می‌دهد.",
      origin: "textbook",
    },
    {
      generalEn: "I go to school on Monday.",
      specialEn: "We have English class on Wednesday.",
      noteFa: "همیشه حرف اول روز هفته بزرگ نوشته می‌شود و حرف اضافهٔ آن on است (نه in Wednesday و نه on wednesday).",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g8-0-1-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Which ch word has the /k/ sound (unlike chair, teacher, cheese)?",
    promptFa: "در فهرست زیر کدام کلمه از نظر تلفظ ترکیب ch ناهماهنگ است و صدای «ک» دارد؟",
    cueHighlight: "در جدول صفحهٔ ۹۵: Teacher – chair (چ) در برابر Mechanic – technology (ک)",
    options: ["mechanic", "chair", "teacher", "cheese"],
    acceptedAnswers: ["mechanic"],
    optionErrorMap: {
      1: "g8-0-1-weekday-weekend-cultural-confusion",
      2: "g8-0-1-weekday-weekend-cultural-confusion",
      3: "g8-0-1-weekday-weekend-cultural-confusion",
    },
    correctReasonFa: "در واژهٔ mechanic (برگرفته از سطر ۱۷ جدول صفحهٔ ۹۵)، ترکیب ch صدای «ک» می‌دهد، نه «چ».",
    fullSentenceEn: "Mechanic and technology have the /k/ sound for ch.",
  },
  focusedHintFa:
    "جدول صفحهٔ ۹۵ دو سطر مجزا برای ch دارد: Teacher – chair (صدای چ) و Mechanic – technology (صدای ک). پس کلمهٔ ناهماهنگ mechanic است.",
  consolidationItems: [
    {
      id: "g8-0-1-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      caseSensitive: true,
      promptEn: "We have English class ___ Wednesday.",
      promptFa: "جای‌خالی را با حرف اضافهٔ درست پیش از روز هفته کامل کنید (in / on / at):",
      cueHighlight: "نکتهٔ صفحهٔ ۹۶ کتاب: برای ایام هفته از حرف اضافهٔ on استفاده می‌کنیم",
      acceptedAnswers: ["on"],
      itemErrorRules: [
        { errorCode: "g8-0-1-wrong-preposition-for-days", exactWrong: ["in", "at", "In", "At"], pattern: /^(?:in|at)$/i },
        { errorCode: "g8-0-1-lowercase-day-or-month", exactWrong: ["On"], pattern: /^On$/ },
      ],
      correctReasonFa: "پیش از نام روزهای هفته همیشه حرف اضافهٔ on می‌آید: We have English class on Wednesday.",
      fullSentenceEn: "We have English class on Wednesday.",
    },
    {
      id: "g8-0-1-sc1-c2",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      caseSensitive: true,
      promptEn: "We have English class on ___. (Wednesday)",
      promptFa: "نام روز چهارشنبه (Wednesday) را با رعایت قاعدهٔ بزرگ‌نویسی صفحهٔ ۹۶ در جای‌خالی بنویسید:",
      cueHighlight: "اسامی روزهای هفته همیشه با حرف بزرگ (W) آغاز می‌شوند",
      acceptedAnswers: ["Wednesday"],
      itemErrorRules: [
        { errorCode: "g8-0-1-lowercase-day-or-month", exactWrong: ["wednesday"], pattern: /^wednesday$/ },
      ],
      correctReasonFa: "نام روزهای هفته همیشه با حرف بزرگ نوشته می‌شود: Wednesday.",
      fullSentenceEn: "We have English class on Wednesday.",
    },
  ],
};

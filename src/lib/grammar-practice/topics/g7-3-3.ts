/**
 * ماژول کامل تمرین تطبیقی مبحث `[g7-3-3]` — روزهای هفته و ماه‌ها (`Days & Months`).
 * پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۳ (صفحات ۶۰ تا ۶۴).
 */

import type { GrammarPracticeTopic } from "../types";
import { G7_3_3_REINFORCEMENT_ITEMS, G7_3_3_TRANSFER_ITEMS } from "./g7-3-3-extra-items";
import { G7_3_3_ITEMS } from "./g7-3-3-items";
import { G7_3_3_ERROR_RULES, G7_3_3_REMEDIATION } from "./g7-3-3-rules";
import { G7_3_3_SPECIAL_CASE } from "./g7-3-3-special-case";

export const G7_3_3_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-7",
  lessonId: "g7-3-3",
  lessonNumber: 3,
  titleFa: "روزهای هفته و ماه‌ها",
  titleEn: "Days & Months",
  prerequisites: [
    {
      id: "g7-0-1",
      labelFa: "بزرگ‌نویسی اسامی خاص در زبان انگلیسی از مبحث g7-0-1",
    },
    {
      id: "g7-3-1",
      labelFa: "شناخت اعداد شمارشی (one, two, three, ten...) از مبحث g7-3-1",
    },
  ],
  diagnosticItems: [
    {
      id: "g7-3-3-diag-1",
      promptFa: "قبل از Monday از حرف اضافهٔ in استفاده می‌کنیم یا on؟",
      promptEn: "Before 'Monday', do we use the preposition 'on' or 'in'?",
      options: ["on (برای همهٔ روزهای هفته از on استفاده می‌کنیم)", "in (برای روزهای هفته از in استفاده می‌کنیم)"],
      correctIndex: 0,
      explanationFa: "در انگلیسی برای همهٔ روزهای هفته از حرف اضافهٔ on (مانند on Monday) و برای همهٔ ماه‌ها از in (مانند in Bahman) استفاده می‌کنیم.",
    },
    {
      id: "g7-3-3-diag-2",
      promptFa: "بعد از عدد two کدام شکل درست است: two boy یا two boys؟",
      promptEn: "After the number 'two', which form is correct: 'two boys' or 'two boy'?",
      options: ["two boys (بعد از همهٔ اعداد به‌جز one اسم جمع می‌گیرد)", "two boy (اسم پس از عدد همیشه مفرد می‌ماند)"],
      correctIndex: 0,
      explanationFa: "برخلاف فارسی، در انگلیسی فقط پس از one اسم مفرد است (one book) و پس از اعداد ۲ به بالا اسم جمع می‌آید (two boys).",
    },
  ],
  examples: [
    {
      en: "When is your birthday?",
      fa: "تولد تو چه وقت است؟ — When (چه وقت، چه موقع) برای پرسش در مورد وقت یا زمانی که کاری انجام می‌شود به کار می‌رود.",
      origin: "textbook",
      noteFa: "مثال عینی صفحه ۶۰ کتاب: کاربرد When برای پرسش دربارهٔ زمان.",
    },
    {
      en: "It's in Bahman.",
      fa: "در بهمن است.",
      origin: "textbook",
      noteFa: "مثال عینی صفحه ۶۰ کتاب: کاربرد in پیش از نام ماه همراه با حرف اول بزرگ.",
    },
    {
      en: "Saturday, June, Mehr / in Aban",
      fa: "شنبه، ژوئن، مهر / در آبان",
      origin: "textbook",
      noteFa: "نکات ۱ و ۲ صفحه ۶۴ کتاب: بزرگ‌نویسی حرف اول روزها و ماه‌ها و کاربرد in قبل از ماه.",
    },
    {
      en: "one book, one student / two boys, ten girls",
      fa: "یک کتاب، یک دانش‌آموز / دو پسر، ده دختر",
      origin: "textbook",
      noteFa: "نکات ۳ و ۴ صفحه ۶۴ کتاب: اسم مفرد فقط پس از one و اسم جمع پس از سایر اعداد.",
    },
    {
      en: "We have English class on Monday.",
      fa: "ما دوشنبه کلاس انگلیسی داریم.",
      origin: "supplementary",
      noteFa: "کاربرد on پیش از روز هفته و نوشتن Monday با حرف بزرگ وسط/پایان جمله.",
    },
    {
      en: "My brother's birthday is in April.",
      fa: "تولد برادرم در آوریل است.",
      origin: "supplementary",
      noteFa: "کاربرد in پیش از ماه میلادی همراه با بزرگ‌نویسی حرف اول.",
    },
    {
      en: "There are seven days in a week.",
      fa: "در یک هفته هفت روز وجود دارد.",
      origin: "supplementary",
      noteFa: "کاربرد جمع (days) پس از عدد seven.",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. دو نشانه را بررسی کنید: (۱) اگر واژهٔ زمانی «روز هفته» است on و اگر «ماه» است in بگذارید و حرف اول آن را بزرگ بنویسید؛ (۲) اگر پیش از اسم عددی بزرگ‌تر از one آمده است، اسم را با -s جمع ببندید.",
  errorTaxonomy: G7_3_3_ERROR_RULES,
  specialCase: G7_3_3_SPECIAL_CASE,
  remediation: G7_3_3_REMEDIATION,
  items: G7_3_3_ITEMS,
  transferItems: G7_3_3_TRANSFER_ITEMS,
  reinforcementItems: G7_3_3_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: پاسخ دربارهٔ روز کلاس انگلیسی و ماه تولد",
    instructionsFa:
      "بدون نگاه به صفحات ۶۰ تا ۶۴ کتاب، دو جملهٔ کوتاه انگلیسی (حداقل ۳ واژه) بنویسید: (۱) پاسخ به این پرسش که کلاس انگلیسی چه روزی است با on + نام روز با حرف بزرگ (مانند We have English class on Monday.)؛ (۲) پاسخ به این پرسش که تولدتان در چه ماهی است با in + نام ماه میلادی یا شمسی با حرف بزرگ (مانند My birthday is in April. یا It's in Bahman.).",
    prompts: [
      {
        id: "g7-3-3-ret-class-day",
        labelFa: "۱. پاسخ دربارهٔ روز کلاس انگلیسی با on و حرف بزرگ اول روز (مانند We have English class on Monday.):",
        placeholderEn: "We have English class on Monday.",
        requiredCues: [],
        targetTense: "g7-3-3-english-class-day-sentence",
      },
      {
        id: "g7-3-3-ret-birthday-month",
        labelFa: "۲. پاسخ دربارهٔ ماه تولد با in و حرف بزرگ اول ماه (مانند My birthday is in April. یا It's in Bahman.):",
        placeholderEn: "My birthday is in April.",
        requiredCues: [],
        targetTense: "g7-3-3-birthday-month-sentence",
      },
    ],
  },
  completionRule: { minCorrect: 4, minDistinctFormats: 2, requireSpecialCase: true },
};

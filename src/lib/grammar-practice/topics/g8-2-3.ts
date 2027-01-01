/**
 * ماژول کامل تمرین تطبیقی مبحث [g8-2-3] — نکات مهم درس دوم (ایام هفته، شبانه‌روز و الگوها).
 * پایه هشتم · grade-8 (Prospect 2) · درس ۲ (صفحات ۲۵ و ۲۶).
 */

import type { GrammarPracticeTopic } from "../types";
import { G8_2_3_REINFORCEMENT_ITEMS, G8_2_3_TRANSFER_ITEMS } from "./g8-2-3-extra-items";
import { G8_2_3_ITEMS } from "./g8-2-3-items";
import { G8_2_3_ERROR_RULES, G8_2_3_REMEDIATION } from "./g8-2-3-rules";
import { G8_2_3_SPECIAL_CASE } from "./g8-2-3-special-case";

export const G8_2_3_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-8",
  lessonId: "g8-2-3",
  lessonNumber: 2,
  titleFa: "نکات مهم درس دوم — ایام هفته، شبانه‌روز و الگوها",
  titleEn: "Important Notes of Lesson Two",
  prerequisites: [
    { id: "g8-0-1", labelFa: "ایام هفته (Saturday تا Friday) و کاربرد پایهٔ on/in از مبحث g8-0-1" },
    { id: "g8-2-2", labelFa: "پرسش‌سازی حال ساده با فعل کمکی do از مبحث g8-2-2" },
  ],
  diagnosticItems: [
    {
      id: "g8-2-3-diag-1",
      promptFa: "برای پاسخ «On Mondays and Fridays.» کدام سؤال مناسب‌تر است؟",
      promptEn: "___ do you play sports? — On Mondays and Fridays.",
      options: ["What days do you...? (پرسش روزهای فعالیت)", "What do you do...? (پرسش نوع کار)"],
      correctIndex: 0,
      explanationFa: "وقتی پاسخ روزهای هفته را می‌گوید، از الگوی What days do you...? (یا When do you...?) استفاده می‌کنیم.",
    },
    {
      id: "g8-2-3-diag-2",
      promptFa: "پیش از «the mornings» کدام حرف اضافه می‌آید و پیش از «Mondays» کدام یک؟",
      promptEn: "___ the mornings / ___ Mondays",
      options: ["in the mornings / on Mondays", "on the mornings / in Mondays"],
      correctIndex: 0,
      explanationFa: "طبق نکتهٔ ۱ صفحهٔ ۲۶ کتاب، قبل از بخش‌های روز (morning/afternoon/evening) از in و قبل از روزهای هفته از on استفاده می‌کنیم.",
    },
  ],
  examples: [
    {
      en: "What do you do in the mornings? — I go to school.",
      fa: "صبح‌ها چه کار می‌کنید؟ — به مدرسه می‌روم. (الگوی پرسش فعالیت — ص ۲۵)",
      origin: "textbook",
    },
    {
      en: "A: When do you go shopping? — B: Every Sunday afternoon.",
      fa: "چه موقع خرید می‌کنید؟ — هر یکشنبه بعدازظهر. (الگوی پرسش زمان و حذف on پیش از Every — ص ۲۵)",
      origin: "textbook",
    },
    {
      en: "A: What days do you play sports? — B: On Mondays and Fridays.",
      fa: "چه روزهایی ورزش می‌کنید؟ — دوشنبه‌ها و جمعه‌ها. (الگوی پرسش روزها و کاربرد On — ص ۲۵)",
      origin: "textbook",
    },
    {
      en: "street – study – start – stand up – stay",
      fa: "تلفظ st در اول کلمات با صدای مستقیم /s/ و بدون واکهٔ /e/ (نکتهٔ ۴ — ص ۲۶)",
      origin: "textbook",
    },
    {
      en: "I do my homework in the afternoon. / We visit our grandparents on Fridays.",
      fa: "من بعدازظهر تکالیفم را انجام می‌دهم. / ما جمعه‌ها به دیدن پدربزرگ و مادربزرگمان می‌رویم. (مثال تکمیلی)",
      origin: "supplementary",
    },
    {
      en: "What days do you have English? — On Sundays and Tuesdays.",
      fa: "چه روزهایی کلاس انگلیسی دارید؟ — یکشنبه‌ها و سه‌شنبه‌ها. (مثال تکمیلی)",
      origin: "supplementary",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. ابتدا مشخص کنید سؤال دربارهٔ «نوع کار» است (What do you do...?) یا «روز/زمان» (When / What days do you...?)؛ سپس on (روزها) را از in (صبح، بعدازظهر، عصر) تفکیک کنید.",
  errorTaxonomy: G8_2_3_ERROR_RULES,
  specialCase: G8_2_3_SPECIAL_CASE,
  remediation: G8_2_3_REMEDIATION,
  items: G8_2_3_ITEMS,
  transferItems: G8_2_3_TRANSFER_ITEMS,
  reinforcementItems: G8_2_3_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: پرسش برنامهٔ هفتگی با What days و پاسخ کامل با On",
    instructionsFa:
      "بدون نگاه به صفحات ۲۵ و ۲۶ کتاب، یک پرسش و یک پاسخ دربارهٔ برنامهٔ هفتگی خودتان بنویسید: (۱) یک پرسش با الگوی What days do you ...?؛ (۲) پاسخ کامل آن با حرف اضافهٔ On پیش از نام روز یا روزهای هفته (و در صورت نیاز in the morning/afternoon/evening).",
    prompts: [
      {
        id: "g8-2-3-ret-question",
        labelFa: "۱. پرسش دربارهٔ روزهای انجام یک فعالیت با الگوی What days do you ...?",
        placeholderEn: "What days do you study English?",
        requiredCues: [],
        targetTense: "g8-2-3-what-days-question",
      },
      {
        id: "g8-2-3-ret-answer",
        labelFa: "۲. پاسخ کامل با On پیش از نام روز هفته:",
        placeholderEn: "On Sundays and Tuesdays in the afternoon.",
        requiredCues: [],
        targetTense: "g8-2-3-on-days-answer",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};

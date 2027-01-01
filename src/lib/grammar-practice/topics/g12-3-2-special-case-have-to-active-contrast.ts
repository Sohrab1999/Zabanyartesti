/**
 * مورد ویژهٔ ۲ مبحث [g12-3-2]: مجهول «have to / has to / had to» (بلوک ۸ منبع)
 * و مرز معلوم در برابر مجهول (تست‌های L57، L59 و L63).
 */

import type { SpecialCaseModule } from "../types";

export const G12_3_2_SPECIAL_CASE_HAVE_TO_ACTIVE_CONTRAST: SpecialCaseModule = {
  id: "g12-3-2-sc-have-to-contrast",
  titleFa: "مورد ویژه ۲: مجهول «have/has/had to» (بلوک ۸) و آزمون ۳ثانیه‌ای معلوم در برابر مجهول",
  sourceRefFa: "بلوک ۸ از `g12-1-1` (خط ۲۸۹) + تست‌های ص ۱۴۹–۱۵۰ (خطوط ۵۷، ۵۹ و ۶۳)",
  generalRuleFa:
    "در مجهول افعال ناقص تک‌کلمه‌ای (can, must, should, may)، شکل فعل ناقص برای همهٔ فاعل‌ها ثابت است و بلافاصله «be + P.P.» می‌آید.",
  specialConditionFa:
    "دو شرط ویژه: (۱) در ساختار «have to / has to / had to» (فهرست رسمی بلوک ۸)، خود «have» با توجه به فاعل (مفرد/جمع) و زمان (حال/گذشته) صرف می‌شود و سپس «be + P.P.» می‌آید («has to be saved / had to be repaired»)؛ (۲) همیشه فاعل را در ۳ ثانیه چک کن: اگر فاعل خودش کننده‌کار است («You should not watch TV»), جمله معلوم است نه مجهول!",
  generalLabelFa: "ساختار غلط یا جابه‌جا:",
  specialLabelFa: "ساختار دقیق (صرف have to / تشخیص معلوم):",
  comparisons: [
    {
      generalEn: "NOT: The wind turbine had to repaired yesterday.",
      specialEn: "The wind turbine had to be repaired yesterday.",
      noteFa: "حتی بعد از «have/has/had to» نیز وجود «be» پیش از شکل سوم فعل (P.P.) الزامی است.",
      origin: "supplementary",
    },
    {
      generalEn: "NOT: You really must be watched TV too much.",
      specialEn: "You really should not watch TV too much.",
      noteFa: "تست خط ۵۷ منبع: فاعل «You» خودش تماشا می‌کند (کننده‌کار است)؛ پس جمله معلوم است (should not watch).",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g12-3-2-sc2-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "The wind turbine ________ yesterday because of the storm.",
    promptFa: "تبدیل مجهول جملهٔ «We had to repair the wind turbine yesterday.» کدام است؟",
    cueHighlight: "زمان گذشته (yesterday) + فاعل پذیرنده (turbine) ← had to + be + P.P.",
    options: ["had to repaired", "had to be repair", "had to be repaired", "has to repair"],
    acceptedAnswers: ["had to be repaired"],
    optionErrorMap: {
      0: "g12-3-2-missing-be",
      1: "g12-3-2-v1-instead-of-pp",
      3: "g12-3-2-active-for-passive",
    },
    correctReasonFa: "در زمان گذشته («yesterday»)، «had to» به‌همراه «be + P.P.» می‌شود «had to be repaired».",
    fullSentenceEn: "The wind turbine had to be repaired yesterday because of the storm.",
  },
  focusedHintFa:
    "قالب «have / has / had to» در مجهول دقیقاً مانند سایر افعال ناقص به «be + P.P.» نیاز دارد: «had to» + «be» + «repaired». نه «be» را حذف کن و نه پس از «be» شکل ساده (repair) بگذار.",
  consolidationItems: [
    {
      id: "g12-3-2-sc2-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "The report ________ today. (have to / check)",
      promptFa: "جملهٔ «The principal has to check the report today.» را با «has to» به صورت مجهول کامل کنید:",
      cueHighlight: "The report (مفرد + حال) ← has to + be + P.P.",
      acceptedAnswers: ["has to be checked"],
      itemErrorRules: [
        { errorCode: "g12-3-2-missing-be", pattern: /^(?:has|have)\s+to\s+checked$/i },
        { errorCode: "g12-3-2-v1-instead-of-pp", pattern: /^(?:has|have)\s+to\s+be\s+check$/i },
      ],
      correctReasonFa: "«The report» مفرد و زمان جمله حال است؛ پس «has to be checked» کاملاً درست است.",
      fullSentenceEn: "The report has to be checked today.",
    },
    {
      id: "g12-3-2-sc2-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "textbook",
      promptEn: "________ by the principal? (should / the parents / call)",
      promptFa: "صورت سؤالی مجهول مثال بلوک ۸ («The parents should be called.») را بنویسید (بدون علامت سؤال پایانی):",
      cueHighlight: "Modal (Should) + Object (the parents) + be + P.P. (called)",
      acceptedAnswers: ["Should the parents be called", "should the parents be called"],
      itemErrorRules: [
        { errorCode: "g12-3-2-missing-be", pattern: /^should\s+the\s+parents\s+called$/i },
      ],
      correctReasonFa: "در سؤالی مجهول افعال ناقص، فقط فعل ناقص (Should) پیش از مفعول (the parents) می‌آید و «be called» پس از آن می‌ماند.",
      fullSentenceEn: "Should the parents be called by the principal?",
    },
    {
      id: "g12-3-2-sc2-c3",
      difficulty: "hard",
      format: "mcq",
      origin: "textbook",
      promptEn: "Identify the ONLY grammatically accurate ACTIVE modal sentence:",
      promptFa: "کدام گزینه به‌درستی یک جملهٔ معلوم با فعل ناقص (کننده‌کار در جایگاه فاعل) را نشان می‌دهد؟",
      cueHighlight: "فاعل کننده‌کار (You) + Modal + V1 — سه گزینهٔ دیگر خطای مجهول دارند",
      options: [
        "You should not watch TV too much.",
        "Some useful information can find in this book.",
        "Something must do about global warming.",
        "A new house could be build next year.",
      ],
      acceptedAnswers: ["You should not watch TV too much."],
      optionErrorMap: {
        1: "g12-3-2-active-for-passive",
        2: "g12-3-2-active-for-passive",
        3: "g12-3-2-v1-instead-of-pp",
      },
      correctReasonFa:
        "در «You should not watch TV too much» فاعل «You» خودش انجام‌دهندهٔ عمل است؛ سه گزینهٔ دیگر همه خطای مجهول (معلوم برای غیرکننده یا could be build) دارند.",
      fullSentenceEn: "You should not watch TV too much.",
    },
  ],
};

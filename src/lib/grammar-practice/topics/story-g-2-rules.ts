/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [story-g-2]
 * (نقل‌قول مستقیم و غیرمستقیم در دیالوگ‌های داستانی).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const STORY_G_2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "story-g-2-no-backshift",
    titleFa: "عقب نبردن زمان فعل پس از فعل گزارشی گذشته (said / told / asked)",
    signalFa: "نوشتن He said that he is looking... یا باقی گذاشتن will / can / live.",
    pattern: /\b(?:said|told\s+\w+|asked(?:\s+\w+)?)\s+(?:that\s+|where\s+|if\s+|whether\s+)?(?:he|she|they|i)\s+(?:am|is|are|will|can|live|lives|work|works)\b/i,
    hints: {
      hint1Fa: "فعل گزارشی (said / told / asked) در زمان گذشته است؛ آیا زمان فعل درون نقل‌قول را یک پله عقب برده‌ای؟",
      hint2Fa: "بعد از said/asked زمان‌ها یک پله به گذشته می‌روند: am/is → was، will → would، can → could، Past Simple → had + P.P.",
      finalAnswerFa: "صورت صحیح: He said that he was looking for his hat. / He would help me.",
      ruleSummaryFa: "بعد از said/told/asked → زمان فعل یک پله به گذشته می‌رود (Backshift).",
    },
  },
  {
    code: "story-g-2-pronoun-not-shifted",
    titleFa: "تغییر ندادن ضمیر یا صفت ملکی متناسب با گوینده",
    signalFa: "نوشتن He said that I was looking for my hat. وقتی گوینده He است.",
    pattern: /\b(?:he|she|ali|sara|mina)\s+said\s+(?:that\s+)?(?:i\s+(?:was|am|would|could|lived)|(?:he|she|i)\s+was\s+looking\s+for\s+my\b)/i,
    hints: {
      hint1Fa: "چه کسی این جمله را گفته است (He / She)؟ کلاه یا کتاب متعلق به کیست؟",
      hint2Fa: "هنگام نقل‌قول غیرمستقیم، I و my باید با گوینده هماهنگ شوند و به he/she و his/her تبدیل گردند.",
      finalAnswerFa: "صورت صحیح: He said that he was looking for his hat.",
      ruleSummaryFa: "تطابق ضمیر با گوینده: I → he/she، my → his/her.",
    },
  },
  {
    code: "story-g-2-question-word-order-kept",
    titleFa: "حفظ ترتیب سؤالی یا did در نقل‌قول پرسشی",
    signalFa: "نوشتن asked him where did he buy... یا where had he bought...",
    pattern: /\basked(?:\s+\w+)?\s+(?:where|what|when|why|how|who|if|whether)\s+(?:do|does|did|am|is|are|was|were|had|will|can)\s+(?:i|you|he|she|it|we|they)\b/i,
    hints: {
      hint1Fa: "جملهٔ دوم یک سؤال مستقیم است یا یک جملهٔ خبریِ گزارش‌شده؟ ترتیب فاعل و فعل را بعد از where چک کن.",
      hint2Fa: "در نقل‌قول سؤالی، بعد از کلمهٔ پرسشی یا if ترتیب باید خبری (Subject + Verb) باشد و do/does/did حذف شود.",
      finalAnswerFa: "شکل صحیح: She asked him where he had bought the ticket. (با نقطه در پایان)",
      ruleSummaryFa: "سؤال غیرمستقیم → wh-word / if + Subject + Verb (بدون did و بدون علامت سؤال).",
    },
  },
  {
    code: "story-g-2-present-reporting-wrong-backshift",
    titleFa: "عقب بردن بی‌مورد زمان وقتی فعل گزارشی حال است (says)",
    signalFa: "نوشتن He says that he was looking... به‌جای He says that he is looking...",
    pattern: /\b(?:he|she|ali|sara|mina)\s+says\s+(?:that\s+)?(?:he|she)\s+(?:was|were|would|could)\b/i,
    hints: {
      hint1Fa: "به زمان خودِ فعل گزارشی (says) نگاه کن؛ گذشته است یا حال ساده؟",
      hint2Fa: "وقتی فعل گزارشی حال ساده است (says)، زمان فعل درون نقل‌قول عقب نمی‌رود.",
      finalAnswerFa: "شکل صحیح: He says (that) he is looking for his hat.",
      ruleSummaryFa: "فعل گزارشی حال (says) → زمان فعل درون نقل‌قول حفظ می‌شود.",
    },
  },
];

export const STORY_G_2_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: چک‌لیست ۳گانهٔ نقل‌قول در داستان",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. جملهٔ خبری با فعل گزارشی گذشته (said / told)",
      choiceEn: "said (that) + Pronoun Shift + Backshift",
      cuesFa: "am/is → was | Present Simple → Past Simple | will → would | can → could",
      exampleEn: "He said that he was looking for his hat.",
    },
    {
      conditionFa: "۲. سؤال Wh- در دیالوگ (asked + where/what/when)",
      choiceEn: "asked + wh-word + Subject + Verb.",
      cuesFa: "حذف do/does/did، ترتیب خبری و نقطه در پایان جمله",
      exampleEn: "She asked him where he had bought the ticket.",
    },
    {
      conditionFa: "۳. سؤال بله/خیر (تکمیلی)",
      choiceEn: "asked + if / whether + Subject + Verb.",
      cuesFa: "تبدیل Are you...? یا Did he...? به ترتیب خبری با if / whether",
      exampleEn: "He asked if she was tired.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "عقب‌بردن زمان پس از said",
      leftFormulaEn: "He said that he was looking for his hat.",
      rightTitleFa: "خطای ماندن زمان حال",
      rightFormulaEn: "NOT He said that he is looking for his hat.",
      noteFa: "فعل گزارشی گذشته زمان داخل نقل‌قول را یک پله عقب می‌برد.",
    },
    {
      leftTitleFa: "تغییر ضمایر با گوینده",
      leftFormulaEn: "He said (that) he would help me.",
      rightTitleFa: "خطای باقی ماندن I و my",
      rightFormulaEn: "NOT He said that I was looking for my hat.",
      noteFa: "I و my باید با گوینده (he/she/his/her) هماهنگ شوند.",
    },
    {
      leftTitleFa: "ترتیب خبری در سؤال غیرمستقیم",
      leftFormulaEn: "She asked him where he had bought the ticket.",
      rightTitleFa: "خطای حفظ inversion یا did",
      rightFormulaEn: "NOT where did he buy? / NOT where had he bought",
      noteFa: "در سؤال گزارش‌شده همیشه فاعل قبل از فعل می‌آید و علامت سؤال حذف می‌شود.",
    },
  ],
  reinforcementItemIds: ["story-g-2-ref-1", "story-g-2-ref-2"],
};

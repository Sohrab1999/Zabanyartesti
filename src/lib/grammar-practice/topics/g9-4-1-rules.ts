/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [g9-4-1] (درس ۴ پایه نهم، صفحات ۷۰ و ۷۱ کتاب).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G9_4_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g9-4-1-splitting-noun-from-group1-wh",
    titleFa: "جدا کردن اسم از کلمات پرسشی دسته اول (How many / How much / Whose / Which)",
    signalFa: "قرار دادن فعل کمکی بین کلمهٔ پرسشی دسته اول و اسم مانند How many do you have books? یا Whose is this bag?.",
    pattern: /\b(?:how\s+many|how\s+much|whose|which)\s+(?:do|does|did|is|are|was|were|can|will|have|has)\b/i,
    hints: {
      hint1Fa: "کلمات How many، How much، Whose و Which جزء دسته اول (اسم‌گیر) هستند؛ چه واژه‌ای باید بلافاصله بعد از آن‌ها بیاید؟",
      hint2Fa: "اسم (مثل books، milk یا bag) را بلافاصله پس از کلمهٔ پرسشی بیاورید و سپس فعل کمکی و فاعل را قرار دهید.",
      finalAnswerFa: "نمونهٔ درست: How many books do you have? / Whose bag is this?",
      ruleSummaryFa: "[How many / How much / Whose / Which] + NOUN + Aux + Subject ...?",
    },
  },
  {
    code: "g9-4-1-keeping-answer-word-in-question",
    titleFa: "حذف نکردن بخش پاسخ از انتهای جملهٔ سؤالی",
    signalFa: "باقی ماندن قید زمان، مکان یا کلمهٔ حذفی مانند When did they see him yesterday? یا Where is he at home?.",
    pattern: /\b(?:when\b[^?]*\b(?:yesterday|tomorrow|every\s+day|on\s+fridays|monday|saturday)|where\b[^?]*\b(?:at\s+home|in\s+the\s+park|on\s+the\s+table)|what\s+time\b[^?]*\bat\s+\d)/i,
    hints: {
      hint1Fa: "در جملهٔ سؤالی، بخشی که قرار است پاسخِ سؤال باشد باید باقی بماند یا حذف شود؟",
      hint2Fa: "قید زمان/مکان یا عبارت پاسخ (مثل yesterday یا at home) را از سؤال حذف کنید.",
      finalAnswerFa: "نمونهٔ درست: When did they see him? / Where is he?",
      ruleSummaryFa: "در پرسش‌های Wh همیشه بخشِ پاسخ را از جمله حذف می‌کنیم.",
    },
  },
  {
    code: "g9-4-1-keeping-past-verb-after-did",
    titleFa: "برنگرداندن فعل اصلی به شکل ساده پس از فعل کمکی did",
    signalFa: "هم‌نشینی did با شکل گذشتهٔ فعل مانند When did they saw him?.",
    pattern: /\bdid\s+(?:he|she|it|i|you|we|they|ali|mina|reza|sara)\s+(?:saw|went|bought|ate|wrote|spoke|came|took|drank|won|did|had)\b/i,
    hints: {
      hint1Fa: "در حضور فعل کمکی did، فعل اصلی (مثل saw) باید به چه شکلی نوشته شود؟",
      hint2Fa: "فعل saw را به شکل ساده (see) برگردانید.",
      finalAnswerFa: "نمونهٔ درست: When did they see him?",
      ruleSummaryFa: "Wh + did + Subject + Base Verb ...?",
    },
  },
  {
    code: "g9-4-1-wrong-wh-choice",
    titleFa: "انتخاب کلمهٔ پرسشی نامتناسب با نوع کلمهٔ حذفی",
    signalFa: "استفاده از How many برای غیرقابل‌شمارش (milk)، How much برای قابل‌شمارش (books) یا Where برای زمان (yesterday).",
    pattern: /\b(?:how\s+many\s+(?:milk|water|bread|sugar|tea|coffee|money|time|rice)|how\s+much\s+(?:books|sisters|apples|pens|cars|boys|girls|friends)|where\b[^?]*\byesterday\b)/i,
    hints: {
      hint1Fa: "بخش زیرخط‌دار چه نوع اطلاعی است؟ تعداد قابل‌شمارش، مقدار غیرقابل‌شمارش، زمان، مکان یا حالت؟",
      hint2Fa: "برای غيرقابل‌شمارش How much، برای قابل‌شمارش How many، برای زمان When و برای حالت How بیاورید.",
      finalAnswerFa: "نمونهٔ درست: How much milk does he drink? / When did they see him?",
      ruleSummaryFa: "تطبیق دقیق Wh با بخش حذفی: milk->How much | yesterday->When | slowly->How.",
    },
  },
];

export const G9_4_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: دسته اول اسم‌گیر در برابر دسته دوم جمله‌سؤالی‌گیر",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. دسته اول (اسم‌گیر): How many / How much / Whose / Which",
      choiceEn: "Wh + NOUN + Auxiliary + Subject + Main Verb?",
      cuesFa: "اسمِ همراه بخش حذفی همیشه بلافاصله پس از این ۴ کلمهٔ پرسشی می‌آید",
      exampleEn: "How many books do you have? / How much milk does he drink? / Whose bag is this?",
    },
    {
      conditionFa: "۲. دسته دوم: What / What color / What time / What day / How / When / Where / Who / How old",
      choiceEn: "Wh + Auxiliary + Subject + Main Verb?",
      cuesFa: "بلافاصله پس از کلمهٔ پرسشی، جمله به شکل سؤالی می‌آید و بخش پاسخ حذف می‌شود",
      exampleEn: "What is there on the table? / When did they see him? / Where is he? / Who is he?",
    },
    {
      conditionFa: "۳. زمان گذشته ساده با فعل کمکی did",
      choiceEn: "Wh + did + Subject + Base Verb?",
      cuesFa: "پس از did فعل اصلی همیشه به شکل ساده برمی‌گردد (saw -> see)",
      exampleEn: "They saw him yesterday. -> When did they see him?",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "دسته اول: اول اسم، سپس فعل کمکی",
      leftFormulaEn: "How many books do you have?",
      rightTitleFa: "خطای جدا کردن اسم از کلمهٔ پرسشی",
      rightFormulaEn: "NOT How many do you have books?",
      noteFa: "فهرست ۴گانهٔ اسم‌گیر: How many، How much، Whose و Which.",
    },
    {
      leftTitleFa: "دسته دوم: مستقیم فعل کمکی + فاعل",
      leftFormulaEn: "Where is he? / When did they see him?",
      rightTitleFa: "خطای نگه داشتن پاسخ یا فعل گذشته",
      rightFormulaEn: "NOT Where is he at home? / NOT When did they saw him?",
      noteFa: "هم بخش پاسخ حذف می‌شود و هم فعل پس از did ساده می‌شود.",
    },
    {
      leftTitleFa: "قابل‌شمارش در برابر غیرقابل‌شمارش",
      leftFormulaEn: "How many sisters / How much milk",
      rightTitleFa: "انتخاب نادرست کلمهٔ پرسشی",
      rightFormulaEn: "NOT How many milk / NOT How much books",
      noteFa: "How many برای اسم جمع قابل‌شمارش و How much برای اسم غیرقابل‌شمارش به کار می‌رود.",
    },
  ],
  reinforcementItemIds: ["g9-4-1-ref-1", "g9-4-1-ref-2"],
};

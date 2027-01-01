/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث `[g7-6-1]` (صفحه ۸۹).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G7_6_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g7-6-1-keeping-place-in-question",
    titleFa: "نگه داشتن عبارت مکان پاسخ درون جملهٔ سؤالی با Where",
    signalFa: "باقی گذاشتن قید مکان (in Karaj، in Tehran، in the kitchen، in Yazd یا on the desk) در جمله‌ای که با Where پرسیده می‌شود.",
    pattern: /\bwhere\b.*\b(?:in|at|on)\s+(?:the\s+)?[a-z]+\b/i,
    hints: {
      hint1Fa:
        "وقتی با Where دربارهٔ مکان می‌پرسیم، آیا خود مکان پاسخ (مانند in Karaj یا in Tehran) باید داخل سؤال باقی بماند؟",
      hint2Fa:
        "مطابق نکتهٔ صفحه ۸۹ کتاب، در جمله‌ای که با Where سؤالی می‌شود، عبارت مکانِ پاسخ به‌طور کامل حذف می‌شود (نه Where is Samira in Karaj? بلکه Where is Samira?).",
      finalAnswerFa:
        "نمونهٔ درست: Where is Samira? | Where do they live? | Where is Ali? | Where are the books?",
      ruleSummaryFa:
        "قانون طلایی Where: عبارت مکان پاسخ (in/at/on + مکان) همیشه از سؤال حذف می‌شود.",
    },
  },
  {
    code: "g7-6-1-what-vs-where-confusion",
    titleFa: "جابه‌جایی کلمهٔ پرسشی What و Where ناسازگار با پاسخ یا ساختار",
    signalFa: "به کار بردن What برای پرسش از مکان (in the living room) یا به کار بردن Where برای پرسش از فعالیت (... doing?).",
    pattern: /^where\b.*\bdoing\b|^what\s+(?:do|does)\s+\w+\s+live\b/i,
    hints: {
      hint1Fa:
        "به پاسخ جمله دقت کن: آیا پاسخ دربارهٔ «مکان» است (Where) یا دربارهٔ «چه چیز / چه کاری» (What)؟",
      hint2Fa:
        "مطابق جدول صفحه ۸۹ کتاب: Where به معنی «کجا، چه مکانی» است (Where is he? — He's in the living room.) و What به معنی «چه، چه چیز، چه‌کاره» برای کار در حال انجام است (What is she doing?).",
      finalAnswerFa:
        "نمونهٔ درست: Where is he? (He's in the living room.) | What is she doing? (She is watching TV.)",
      ruleSummaryFa:
        "Where = کجا (پرسش مکان) | What = چه / چه کاری (پرسش فعالیت با What ... doing?).",
    },
  },
  {
    code: "g7-6-1-missing-do-does",
    titleFa: "حذف فعل کمکی do/does یا کاربرد نادرست فعل کمکی با فعل اصلی",
    signalFa: "ساختن سؤال بدون do/does (مانند Where they live? یا Where Mina lives?)، آوردن are/is کنار live یا باقی گذاشتن s پس از does.",
    pattern: /^where\s+(?:they|you|we|i|mina|ali|he|she)\s+lives?|^where\s+(?:live\s+they|are\s+they\s+live|do\s+mina\s+live|does\s+mina\s+lives|is\s+mina\s+live)\b/i,
    hints: {
      hint1Fa:
        "آیا در جمله فعل to be (am/is/are) وجود دارد یا فعل اصلی (مانند live)؟ برای فعل اصلی در سؤال به چه فعل کمکی نیاز داریم؟",
      hint2Fa:
        "در جمله‌ای مانند They live in Tehran. چون فعل اصلی live داریم باید فعل کمکی do را پیش از فاعل بیاوریم (Where do they live?). نکتهٔ تکمیلی: برای سوم شخص مفرد از does + شکل سادهٔ فعل استفاده می‌کنیم (Where does Mina live?).",
      finalAnswerFa:
        "نمونهٔ درست: Where do they live? | (نکتهٔ تکمیلی) Where does Mina live?",
      ruleSummaryFa:
        "با فعل اصلی (live): الگوی Where + do/does + Subject + Base Verb (بدون s در فعل اصلی).",
    },
  },
  {
    code: "g7-6-1-wrong-word-order",
    titleFa: "رعایت نکردن وارونگی فعل کمکی و فاعل پس از Where یا What",
    signalFa: "آوردن فاعل پیش از فعل کمکی در سؤال (مانند Where Samira is?، Where Ali is?، Where the books are? یا What they are doing?).",
    pattern: /^(?:where|what)\s+(?:samira|ali|reza|mina|he|she|they|you|we|the\s+books)\s+(?:am|is|are|do|does)\b/i,
    hints: {
      hint1Fa:
        "در سؤال انگلیسی بعد از Where یا What، ابتدا فاعل می‌آید یا فعل کمکی (am/is/are یا do/does)؟",
      hint2Fa:
        "در پرسش‌های انگلیسی جای فعل کمکی و فاعل عوض می‌شود: اول Where/What، سپس فعل کمکی هماهنگ (am/is/are یا do/does) و بعد فاعل می‌آید.",
      finalAnswerFa:
        "نمونهٔ درست: Where is Samira? | Where is Ali? | Where are the books? | What are they doing?",
      ruleSummaryFa:
        "وارونگی سؤالی: Where/What + فعل کمکی هماهنگ + فاعل (نه فاعل قبل از فعل کمکی).",
    },
  },
];

export const G7_6_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: حذف مکان در سؤال Where + دو الگوی to be و do/does",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. پرسش مکان با فعل to be (حذف مکان + جابه‌جایی is/are)",
      choiceEn: "Where + am/is/are + Subject?",
      cuesFa: "وقتی در جمله am/is/are هست، عبارت مکان را خط بزن و فعل to be را قبل از فاعل بیاور",
      exampleEn: "Samira is in Karaj. -> Where is Samira?",
    },
    {
      conditionFa: "۲. پرسش مکان با فعل اصلی (حذف مکان + افزودن do/does)",
      choiceEn: "Where + do/does + Subject + Base Verb?",
      cuesFa: "وقتی فعل اصلی (مانند live) داریم، عبارت مکان را خط بزن و do (یا does در نکتهٔ تکمیلی) قبل از فاعل اضافه کن",
      exampleEn: "They live in Tehran. -> Where do they live?",
    },
    {
      conditionFa: "۳. پرسش دربارهٔ فعالیت در حال انجام (What نه Where)",
      choiceEn: "What + am/is/are + Subject + doing?",
      cuesFa: "برای پرسش از کاری که کسی در حال انجام آن است از What و وارونگی فعل کمکی استفاده کن",
      exampleEn: "What are they doing? / What is he doing?",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "حذف کامل قید مکان از سؤال Where",
      leftFormulaEn: "Where is Samira?",
      rightTitleFa: "خطای نگه داشتن مکان پاسخ در سؤال",
      rightFormulaEn: "NOT Where is Samira in Karaj?",
      noteFa: "عبارت مکان پاسخ (in Karaj / in Tehran) هرگز داخل سؤال با Where تکرار نمی‌شود.",
    },
    {
      leftTitleFa: "افزودن do پیش از فاعل با فعل اصلی live",
      leftFormulaEn: "Where do they live?",
      rightTitleFa: "حذف فعل کمکی do",
      rightFormulaEn: "NOT Where they live?",
      noteFa: "چون live فعل اصلی است و to be نیست، در پرسش حال ساده به فعل کمکی do نیاز داریم.",
    },
    {
      leftTitleFa: "تمایز What / Where و وارونگی فعل کمکی",
      leftFormulaEn: "What are they doing?",
      rightTitleFa: "جابه‌جایی Where یا نبود وارونگی",
      rightFormulaEn: "NOT Where are they doing? / NOT What they are doing?",
      noteFa: "برای کار در حال انجام از What استفاده می‌کنیم و فعل کمکی are پیش از they قرار می‌گیرد.",
    },
  ],
  reinforcementItemIds: ["g7-6-1-ref-1", "g7-6-1-ref-2"],
};

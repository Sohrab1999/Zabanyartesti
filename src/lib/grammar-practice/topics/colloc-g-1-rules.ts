/**
 * قوانین ۳گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [colloc-g-1]
 * (افعال پایه‌ای در کالوکیشن‌ها: Make, Do, Take, Have).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const COLLOC_G_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "colloc-g-1-literal-persian-verb",
    titleFa: "ترجمهٔ لفظی فعل از فارسی به‌جای هم‌نشین طبیعی انگلیسی",
    signalFa: "انتخاب get / give / do / make بر اساس معادل فارسی مثل get a decision، do progress یا make a favor.",
    pattern: /\b(?:get|gets|got|give|gives|gave)\s+(?:a\s+|some\s+)?(?:decision|progress|favor|break|impact|responsibility)\b|\b(?:do|does|did)\s+(?:significant\s+|great\s+|good\s+)?progress\b|\b(?:make|makes|made)\s+(?:(?:me|him|her|us|them)\s+)?(?:a\s+)?favor\b/i,
    hints: {
      hint1Fa: "آیا فعل را مستقیماً از عبارت فارسی ترجمه کرده‌ای؟ اسم بعد از جای‌خالی (progress / favor / break / impact) را چک کن.",
      hint2Fa: "در کالوکیشن‌های پایه: progress و decision با make، favor و homework با do، break و responsibility با take و chat و impact با have می‌آیند.",
      finalAnswerFa: "ترکیب طبیعی: make progress / do someone a favor / take a break / have an impact.",
      ruleSummaryFa: "انتخاب فعل به هم‌نشینی انگلیسی وابسته است، نه ترجمهٔ لفظی «کردن / گرفتن / داشتن».",
    },
  },
  {
    code: "colloc-g-1-make-do-confusion",
    titleFa: "جابه‌جایی make و do پیش از اسامی کلیدی",
    signalFa: "نوشتن do a decision یا make homework به‌جای make a decision و do homework.",
    pattern: /\b(?:do|does|did|doing)\s+(?:a\s+|an\s+|good\s+|big\s+)?(?:decision|mistake|suggestion)\b|\b(?:make|makes|made|making)\s+(?:my\s+|his\s+|her\s+|our\s+|the\s+|some\s+)?(?:homework|exercise|experiment)\b/i,
    hints: {
      hint1Fa: "اسم بعد از جای‌خالی بیشتر یک «نتیجه/تصمیم» است یا یک «کار/وظیفه/لطف»؟",
      hint2Fa: "make برای نتیجه و تصمیم (make a decision / progress) و do برای وظیفه و لطف (do homework / a favor) به کار می‌رود.",
      finalAnswerFa: "شکل صحیح: make a decision و do homework.",
      ruleSummaryFa: "نتیجه و تصمیم → make | وظیفه، تکلیف و لطف → do.",
    },
  },
  {
    code: "colloc-g-1-tense-form-ignored",
    titleFa: "انتخاب فعل هم‌نشین درست اما صرف نکردن آن در زمان جمله",
    signalFa: "نوشتن She make significant progress yesterday. به‌جای made.",
    pattern: /\b(?:he|she|it|ali|sara|mina)\s+(?:make|do|take|have)\s+(?:a\s+|an\s+|significant\s+)?(?:decision|progress|homework|favor|break|responsibility|chat|impact)\b/i,
    hints: {
      hint1Fa: "انتخاب کالوکیشن درست است، اما زمان جمله و فاعل را دوباره بررسی کن.",
      hint2Fa: "فعل هم‌نشین مثل هر فعل دیگری باید در زمان جمله صرف شود (made / did / took / had).",
      finalAnswerFa: "در جملهٔ گذشته: She made significant progress.",
      ruleSummaryFa: "پس از انتخاب فعل درست، زمان جمله را روی آن اعمال کن (make→made, do→did, take→took, have→had).",
    },
  },
];

export const COLLOC_G_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: الگوی ۴گانهٔ Make / Do / Take / Have",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. ساختن، نتیجه و تصمیم",
      choiceEn: "make + a decision / progress / a mistake",
      cuesFa: "نتیجهٔ جدید یا تصمیم‌گیری",
      exampleEn: "She made significant progress in speaking fluent English.",
    },
    {
      conditionFa: "۲. انجام کار، وظیفه و لطف",
      choiceEn: "do + homework / someone a favor / exercise",
      cuesFa: "تکلیف، کار روزمره یا لطف به دیگران",
      exampleEn: "Could you do me a favor and check this report?",
    },
    {
      conditionFa: "۳. اقدام، فرصت و تجربه / گفت‌وگو",
      choiceEn: "take + a break / responsibility | have + a chat / an impact",
      cuesFa: "take برای اقدام و استراحت؛ have برای تجربه، گفت‌وگو و اثرگذاری",
      exampleEn: "Let's take a short break and have a chat.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "نتیجه و پیشرفت",
      leftFormulaEn: "make a decision / make progress",
      rightTitleFa: "خطای ترجمهٔ لفظی یا جابه‌جایی",
      rightFormulaEn: "NOT do a decision / NOT do progress / NOT get a decision",
      noteFa: "برای تصمیم و پیشرفت در معیار درس از make استفاده می‌کنیم.",
    },
    {
      leftTitleFa: "لطف و تکلیف",
      leftFormulaEn: "do homework / do someone a favor",
      rightTitleFa: "خطای make به‌جای do",
      rightFormulaEn: "NOT make homework / NOT make me a favor",
      noteFa: "لطف کردن و انجام تکلیف همیشه با do می‌آیند.",
    },
    {
      leftTitleFa: "اقدام و تجربه",
      leftFormulaEn: "take a break / take responsibility / have an impact",
      rightTitleFa: "خطای صرف نکردن فعل",
      rightFormulaEn: "NOT She make progress. / NOT He take responsibility.",
      noteFa: "فعل هم‌نشین را متناسب با فاعل و زمان جمله صرف کنید.",
    },
  ],
  reinforcementItemIds: ["colloc-g-1-ref-1", "colloc-g-1-ref-2"],
};

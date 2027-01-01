/**
 * قوانین ۳گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی `Subject + can + V1` و `Who` مبحث `[g7-2-2]`.
 * خلوص کامل LTR در تمام فرمول‌های انگلیسی و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G7_2_2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g7-2-2-who-vs-what",
    titleFa: "استفاده از What (یا کلمهٔ پرسشی نادرست) به‌جای Who برای پرسش از شخص",
    signalFa: "انتخاب What، Where یا How وقتی پاسخ یک شخص (مانند Hani، Erfan یا Mr. Lotfi) است.",
    pattern:
      /\b(?:what|where|how)\s+(?:is|are|can)\s+(?:a\s+doctor|your\s+(?:english\s+teacher|new\s+classmate)|our\s+teacher|speak|play|draw)\b/i,
    hints: {
      hint1Fa:
        "به پاسخ جمله دقت کن: آیا دربارهٔ یک «شخص» می‌پرسیم یا دربارهٔ یک شیء، مکان یا شغل؟",
      hint2Fa:
        "برای پرسیدن دربارهٔ هویت شخص («چه کسی؟») همیشه از کلمهٔ پرسشی Who استفاده می‌کنیم نه What.",
      finalAnswerFa:
        "نمونهٔ درست: Who is a doctor? | Who is your new classmate? — Erfan. | Who is your English teacher? — Mr. Lotfi.",
      ruleSummaryFa:
        "قانون انتخاب کلمهٔ پرسشی: شخص (چه کسی؟) -> Who | شیء یا عنوان (چه چیزی؟) -> What.",
    },
  },
  {
    code: "g7-2-2-who-keeps-subject",
    titleFa: "حذف نکردن فاعل جمله هنگام ساخت سؤال با Who",
    signalFa: "باقی ماندن نام فاعل کنار Who در جملهٔ پرسشی (مانند Who Hani is a doctor? یا Who Reza can draw well?).",
    pattern:
      /\bwho\s+(?:(?:hani|reza|saro|ali|mrs\.?\s+karimi)\s+(?:is|can)|is\s+(?:hani|mrs\.?\s+karimi)\s+(?:a\s+doctor|our\s+teacher))\b/i,
    hints: {
      hint1Fa:
        "فکر کن کلمهٔ پرسشی Who در این جمله دقیقاً جانشین کدام بخش از جملهٔ خبری شده است؟",
      hint2Fa:
        "وقتی با Who دربارهٔ فاعل می‌پرسیم، نام فاعل (مانند Hani، Reza یا Mrs. Karimi) را کاملاً حذف می‌کنیم و فقط Who را جای آن می‌گذاریم.",
      finalAnswerFa:
        "نمونهٔ درست: Hani is a doctor. -> Who is a doctor? | Reza can draw well. -> Who can draw well?",
      ruleSummaryFa:
        "قانون سؤال فاعلی با Who: حذف فاعل + قرار دادن Who در ابتدای جمله (Who + is / can ... ?).",
    },
  },
  {
    code: "g7-2-2-verb-inflected-after-can",
    titleFa: "افزودن -s، -ing، to یا شکل غیرساده به فعل اصلی بعد از can",
    signalFa: "به کار بردن شکل غیرساده پس از can (مانند Saro can plays، He can to swim، Ali can playing یا جایگزینی can با is/are).",
    pattern:
      /\bcan\s+(?:to\s+[a-z]+|[a-z]{4,}ing\b|(?:plays|swims|speaks|rides|draws|played|swam|rode)\b)\b/i,
    hints: {
      hint1Fa:
        "به فعل کمکی can در جمله نگاه کن: فعل اصلی که بلافاصله بعد از can می‌آید باید چه شکلی داشته باشد؟",
      hint2Fa:
        "بعد از can برای همهٔ فاعل‌ها (حتی He، She، Saro، Ali و Mina) هیچ پسوندی (-s / -ing) و هیچ to نمی‌آید؛ فقط شکل سادهٔ فعل (V1) را بنویس.",
      finalAnswerFa:
        "نمونهٔ درست: Saro can play football. | He can swim. | Mina can ride a bike.",
      ruleSummaryFa:
        "فرمول طلایی توانایی: فاعل + can + شکل سادهٔ فعل (Subject + can + V1).",
    },
  },
];

export const G7_2_2_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: فرمول طلایی can + شکل سادهٔ فعل (V1) و سؤال فاعلی با Who",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. بیان توانایی برای همهٔ فاعل‌ها (I / He / She / Saro)",
      choiceEn: "Subject + can + V1",
      cuesFa: "can برای همهٔ فاعل‌ها یکسان است و فعل اصلی پس از آن ساده می‌ماند",
      exampleEn: "Saro can play football.",
    },
    {
      conditionFa: "۲. خط قرمز بعد از can (بدون پسوند و بدون حرف اضافه)",
      choiceEn: "NO -s / NO -ing / NO to",
      cuesFa: "حتی برای سوم‌شخص مفرد (He / She / Ali) هیچ -s یا to نمی‌آوریم",
      exampleEn: "He can swim.",
    },
    {
      conditionFa: "۳. پرسش دربارهٔ فاعلِ انسان با حذف فاعل",
      choiceEn: "Who + is / can ... ?",
      cuesFa: "پاسخ یک شخص است؛ نام فاعل حذف شده و Who جای آن می‌نشیند",
      exampleEn: "Who is a doctor?",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "ساختار درست با can (شکل ساده)",
      leftFormulaEn: "Saro can play football.",
      rightTitleFa: "الگوی نادرست (-s / to / -ing)",
      rightFormulaEn: "NOT Saro can plays / NOT can to play",
      noteFa: "بعد از فعل کمکی can همیشه فقط شکل سادهٔ فعل (play / swim / speak / ride) می‌آید.",
    },
    {
      leftTitleFa: "سؤال درست با Who (حذف فاعل)",
      leftFormulaEn: "Hani is a doctor. -> Who is a doctor?",
      rightTitleFa: "الگوی نادرست (باقی ماندن فاعل)",
      rightFormulaEn: "NOT Who Hani is a doctor?",
      noteFa: "در سؤال فاعلی با Who، نام فاعل جمله (Hani) حذف می‌شود تا در سؤال تکرار نشود.",
    },
    {
      leftTitleFa: "تفاوت Who (شخص) با What (شیء)",
      leftFormulaEn: "Who is your teacher? - Mr. Lotfi.",
      rightTitleFa: "پرسش دربارهٔ شیء با What",
      rightFormulaEn: "What is this? - It is a pen.",
      noteFa: "وقتی پاسخ یک شخص است از Who («چه کسی؟») و وقتی پاسخ یک شیء است از What استفاده می‌کنیم.",
    },
  ],
  reinforcementItemIds: ["g7-2-2-ref-1", "g7-2-2-ref-2"],
};

/**
 * قوانین ۳گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [colloc-g-3]
 * (حروف اضافهٔ وابسته در کالوکیشن‌های کاربردی).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const COLLOC_G_3_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "colloc-g-3-to-from-persian-transfer",
    titleFa: "استفاده از to به‌سبب حرف اضافهٔ «به» در ترجمهٔ فارسی",
    signalFa: "گذاشتن to پس از depend، proud یا interested (مثل depend to / proud to / interested to).",
    pattern: /\b(?:depend|depends|depended|depending|proud|interested|afraid|fond|tired)\s+to\b|\bproud\s+from\b|\binterested\s+(?:on|about)\b/i,
    hints: {
      hint1Fa: "معادل فارسی این سه عبارت «به» است، اما در انگلیسی هرکدام حرف اضافهٔ ثابتِ خود را دارند.",
      hint2Fa: "نگاشت ثابت جدول را به یاد بیاور: depend + on، proud + of، interested + in.",
      finalAnswerFa: "صورت‌های صحیح: depends on، proud of، interested in.",
      ruleSummaryFa: "سه «به» فارسی = سه حرف اضافهٔ متفاوت انگلیسی (depend on / proud of / interested in).",
    },
  },
  {
    code: "colloc-g-3-to-inf-after-prep",
    titleFa: "استفاده از to + V1 یا فعل ساده بعد از حرف اضافه",
    signalFa: "ساختارهایی مثل interested in to learn، interested in learn یا proud of win.",
    pattern: /\b(?:depend|depends|depended|proud|interested)\s+(?:on|of|in)\s+(?:to\s+[a-z]+|learn|win|eat|go|do|make|study|read|write|speak|work|play|get|take|have|help|be|buy|find|use|see|know|run|sleep)\b/i,
    hints: {
      hint1Fa: "حرف اضافه درست است، اما فعلی که بلافاصله بعد از حرف اضافه می‌آید چه شکلی باید بگیرد؟",
      hint2Fa: "بعد از تمام حروف اضافه (on, of, in, for, about, to)، فعل همیشه به شکل اسم مصدر (V-ing) می‌آید.",
      finalAnswerFa: "صورت صحیح: interested in learning / proud of winning / depends on eating.",
      ruleSummaryFa: "حرف اضافه + فعل → همیشه V-ing (نه V1 و نه to + V1).",
    },
  },
  {
    code: "colloc-g-3-subject-pronoun-after-prep",
    titleFa: "گذاشتن ضمیر فاعلی بعد از حرف اضافه (مثل proud of she)",
    signalFa: "آمدن I / he / she / we / they بلافاصله بعد از of / on / in / to.",
    pattern: /\b(?:on|of|in|for|about|to|at|with|from)\s+(?:i|he|she|we|they)\b/i,
    hints: {
      hint1Fa: "پس از حرف اضافه چه نوع ضمیری مجاز است؟",
      hint2Fa: "بعد از حروف اضافه همیشه ضمیر مفعولی (me, him, her, us, them) به کار می‌رود، نه ضمیر فاعلی.",
      finalAnswerFa: "صورت صحیح: proud of her / depends on them / interested in him.",
      ruleSummaryFa: "حرف اضافه + ضمیر مفعولی (me / him / her / us / them).",
    },
  },
];

export const COLLOC_G_3_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: سه «به» فارسی = سه حرف اضافهٔ متفاوت انگلیسی",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. فعل و صفت + حرف اضافهٔ ثابت",
      choiceEn: "depend on | proud of | interested in",
      cuesFa: "هر سه در فارسی «به» دارند ولی حروف اضافهٔ متفاوتی می‌گیرند.",
      exampleEn: "Success depends on daily practice.",
    },
    {
      conditionFa: "۲. دنبالهٔ مجاز پس از حرف اضافه",
      choiceEn: "Preposition + Noun / Object Pronoun / Gerund (V-ing)",
      cuesFa: "ضمیر همیشه مفعولی (her) و فعل همیشه V-ing (learning).",
      exampleEn: "He is interested in learning new idioms.",
    },
    {
      conditionFa: "۳. الگوی تکمیلی اسم + حرف اضافه",
      choiceEn: "solution to | access to | emphasis on",
      cuesFa: "برای پرکردن شکاف عنوان درس (Noun + Preposition).",
      exampleEn: "Scientists are searching for a solution to air pollution.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "حرف اضافهٔ ثابت",
      leftFormulaEn: "depend on / proud of / interested in",
      rightTitleFa: "تلهٔ «به» فارسی",
      rightFormulaEn: "NOT depend to / NOT proud to / NOT interested to",
      noteFa: "از روی حرف اضافهٔ فارسی حدس نزنید؛ هر عبارت را با حرف اضافهٔ خودش حفظ کنید.",
    },
    {
      leftTitleFa: "فعل بعد از حرف اضافه",
      leftFormulaEn: "interested in learning / proud of winning",
      rightTitleFa: "خطای مصدر یا فعل ساده",
      rightFormulaEn: "NOT interested in learn / NOT interested in to learn",
      noteFa: "پس از حرف اضافه فعل فقط به صورت V-ing می‌آید.",
    },
    {
      leftTitleFa: "ضمیر بعد از حرف اضافه",
      leftFormulaEn: "proud of her / depend on them",
      rightTitleFa: "خطای ضمیر فاعلی",
      rightFormulaEn: "NOT proud of she / NOT depend on they",
      noteFa: "بعد از تمام حروف اضافه از ضمایر مفعولی استفاده می‌کنیم.",
    },
  ],
  reinforcementItemIds: ["colloc-g-3-ref-1", "colloc-g-3-ref-2"],
};

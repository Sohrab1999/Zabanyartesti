/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [g8-3-2] (صفحهٔ ۳۴ کتاب).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G8_3_2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g8-3-2-base-verb-after-good-at",
    titleFa: "آوردن فعل ساده یا to به‌جای فعل با -ing پس از good at",
    signalFa: "گذاشتن شکل سادهٔ فعل (draw / take / play) یا to پس از حرف اضافهٔ at در good at.",
    pattern:
      /^(?:to\s+)?(?:draw|take|play|swim|speak|cook|type|sing|read|write)s?$|good\s+at\s+(?:to\s+)?(?:draw|take|play|swim|speak|cook|type|sing|read|write)s?\b/i,
    hints: {
      hint1Fa: "به عبارت قبل از فعل (good at) دقت کنید؛ پس از حرف اضافهٔ at فعل باید چه پسوندی بگیرد؟",
      hint2Fa: "در روش الف (be + good at + Verb-ing)، به انتهای فعل پسوند -ing اضافه کنید (و e پایانی take را حذف کنید).",
      finalAnswerFa: "نمونهٔ درست: I am good at drawing. / He is good at taking photos.",
      ruleSummaryFa: "فرمول روش الف: فاعل + am / is / are + good at + Verb-ing.",
    },
  },
  {
    code: "g8-3-2-ing-or-to-or-s-after-can",
    titleFa: "افزودن -ing، حرف to یا -s سوم‌شخص به فعلِ بعد از can",
    signalFa: "نوشتن can takes، can drawing، can to take یا جمع بستن خودِ can به‌صورت cans.",
    pattern:
      /\bcans\b|\bcan\s+to\s+[a-z]{2,}\b|\bcan\s+[a-z]{2,}ing\b|\bcan\s+(?:draws|takes|plays|swims|speaks|cooks|types)\b|^(?:to\s+)?(?:taking|drawing|playing|swimming|takes|draws|plays)$/i,
    hints: {
      hint1Fa: "فعل کمکی can برای همهٔ فاعل‌ها ثابت است؛ پس از can فعل اصلی به چه شکلی می‌آید؟",
      hint2Fa: "کلمهٔ to و پسوندهای -s و -ing را حذف کنید و فقط شکل سادهٔ فعل (draw / take / play) را بنویسید.",
      finalAnswerFa: "نمونهٔ درست: He can take photos. / They can play basketball.",
      ruleSummaryFa: "فرمول روش ب: فاعل + can + فعل ساده (بدون to، بدون -s و بدون -ing).",
    },
  },
  {
    code: "g8-3-2-missing-be-before-good-at",
    titleFa: "حذف فعل to be (am / is / are) پیش از good at",
    signalFa: "قرار دادن فاعل بلافاصله پیش از good at بدون آوردن am / is / are (مانند He good at taking).",
    pattern:
      /^(?:good\s+(?:at|in|on)|(?:i|you|he|she|it|we|they|ali|sara)\s+good\s+(?:at|in|on))\b/i,
    hints: {
      hint1Fa: "در فرمول روش الف، بین فاعل و عبارت good at کدام فعل جا افتاده است؟",
      hint2Fa: "پیش از good at حتماً فعل to be متناسب با فاعل (I → am، He/She → is، They/We/You → are) قرار دهید.",
      finalAnswerFa: "نمونهٔ درست: He is good at taking photos. / I am good at drawing.",
      ruleSummaryFa: "یادآوری مهم: عبارت good at صفت است و بدون am / is / are جمله‌سازی نمی‌کند.",
    },
  },
  {
    code: "g8-3-2-wrong-preposition-after-good",
    titleFa: "انتخاب حرف اضافهٔ نادرست (in یا on) پس از good به تقلید از فارسی",
    signalFa: "ترجمهٔ لفظ‌به‌لفظ «در کاری خوب بودن» به صورت good in یا good on به‌جای good at.",
    pattern: /\bgood\s+(?:in|on|for|with|to)\b|^(?:in|on)\s+[a-z]{2,}ing\b/i,
    hints: {
      hint1Fa: "در فارسی می‌گوییم «در نقاشی خوب هستم»، اما در انگلیسی برای بیان مهارت پس از good چه حرف اضافه‌ای می‌آید؟",
      hint2Fa: "حرف اضافهٔ in یا on را بردارید و به‌جای آن از at استفاده کنید (good at).",
      finalAnswerFa: "نمونهٔ درست: I am good at drawing. / Sara is good at playing tennis.",
      ruleSummaryFa: "قانون ترکیب ثابت: برای بیان مهارت همیشه ساختار good at + Verb-ing به کار می‌رود.",
    },
  },
];

export const G8_3_2_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: تقابل ساختار be + good at + Verb-ing در برابر can + فعل ساده",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. روش الف: بیان توانایی با صفت good at",
      choiceEn: "Subject + am / is / are + good at + Verb-ing",
      cuesFa: "هم فعل to be پیش از good at لازم است، هم حرف اضافهٔ at، هم پسوند -ing برای فعل",
      exampleEn: "He is good at taking photos.",
    },
    {
      conditionFa: "۲. روش ب: بیان توانایی با فعل کمکی can",
      choiceEn: "Subject + can + Base Verb",
      cuesFa: "خود can تغییر نمی‌کند (نه cans) و فعل بعدش کاملاً ساده است (بدون to، -s و -ing)",
      exampleEn: "He can take photos.",
    },
    {
      conditionFa: "۳. تبدیل دوطرفه بین دو روش برای یک فعل واحد",
      choiceEn: "can take <-> is good at taking",
      cuesFa: "در تبدیل can به good at باید be اضافه و -ing افزوده شود (take -> taking با حذف e)",
      exampleEn: "They can play basketball. <-> They are good at playing basketball.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "روش الف (پشت سرِ حرف اضافهٔ at)",
      leftFormulaEn: "I am good at drawing.",
      rightTitleFa: "حذف be، حرف اضافهٔ in یا فعل ساده",
      rightFormulaEn: "NOT I good in draw.",
      noteFa: "برای روش الف هر سه جزء اجباری است: am/is/are + good at + Verb-ing.",
    },
    {
      leftTitleFa: "روش ب (پشت سرِ فعل کمکی can)",
      leftFormulaEn: "He can take photos.",
      rightTitleFa: "آوردن -s، -ing یا to پس از can",
      rightFormulaEn: "NOT He can takes / to take / taking.",
      noteFa: "بعد از can حتی برای he/she/it هم فعل کاملاً ساده می‌آید.",
    },
    {
      leftTitleFa: "تبدیل دقیق فعلِ مختوم به e (مانند take)",
      leftFormulaEn: "He is good at taking photos.",
      rightTitleFa: "نگه داشتن e هنگام افزودن -ing",
      rightFormulaEn: "NOT He is good at takeing photos.",
      noteFa: "در فعل‌هایی مثل take هنگام افزودن ing حرف e پایانی حذف می‌شود.",
    },
  ],
  reinforcementItemIds: ["g8-3-2-ref-1", "g8-3-2-ref-2"],
};

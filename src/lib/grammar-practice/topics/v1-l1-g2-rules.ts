/**
 * فهرست ۴ خطای پرتکرار مبحث [l1-g2] (`vision-one:l1-g2`)، نردبان راهنمای ۳پله‌ای
 * و بستهٔ بازآموزی با نوار بصری ترتیبی ج←م←ر←س←ا←ک (`sequenceStrip`) و جدول مقایسه.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const V1_L1_G2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "l1g2-a-an-by-letter-not-sound",
    titleFa: "انتخاب a / an بر پایهٔ حرف نوشتاری به جای اولین صدا",
    signalFa: "نوشتن a hour / a honest یا an unit / an university / an one-penny coin",
    pattern: /\b(?:a\s+(?:hour|honest|italian)|an\s+(?:unit|university|one-penny|usa))\b/i,
    hints: {
      hint1Fa: "انتخاب a یا an به حرف اول نوشتاری نیست؛ به اولین «صدای تلفظ‌شده» دقت کنید.",
      hint2Fa: "واژه را با صدای بلند بخوانید: اگر با صدای صدادار شروع شد (hour, honest, Italian) ← an؛ اگر با صدای /j/ یا /w/ شروع شد (unit, university, one-penny) ← a.",
      finalAnswerFa: "ملاک انتخاب a / an تلفظ اول است: an hour / an honest student / an Italian class اما a unit / a university / a one-penny coin.",
      ruleSummaryFa: "معیار a / an اولین «آوا» است نه حرف نوشتاری (an hour ↔ a unit / a one-penny coin).",
    },
  },
  {
    code: "l1g2-plural-f-o-y-rule",
    titleFa: "تعمیم غلط قواعد جمع بستن یا بی‌توجهی به استثناهای جدول",
    signalFa: "صورت‌های غلط knifes / wifes / rooves / pianoes / sheeps / childs / mouses / citys / boies یا ناهماهنگی مفرد/جمع",
    pattern: /\b(?:wifes|knifes|knifves|rooves|roofes|beliefes|pianoes|sheeps|childs|childrens|mouses|citys|boies|tomatos)\b/i,
    hints: {
      hint1Fa: "به قاعدهٔ جمع اسم یا مطابقت مفرد و جمع در جمله دقت کنید؛ آیا این واژه بی‌قاعده یا از استثناهای جدول است؟",
      hint2Fa: "جدول منبع را مرور کنید: knife→knives و child→children، اما roof→roofs، piano→pianos و sheep بدون تغییر می‌مانند.",
      finalAnswerFa: "در جدول منبع: wives/knives (-ves)، roofs/beliefs/pianos (فقط -s)، men/children/mice (بی‌قاعده) و sheep/series/species (یکسان).",
      ruleSummaryFa: "باقاعده (knives/tomatoes/cities) ≠ استثنا (roofs/beliefs/pianos/sheep/species) و بی‌قاعده (men/children/mice).",
    },
  },
  {
    code: "l1g2-adjective-order-jamersak",
    titleFa: "جابه‌جایی ترتیب صفات جمرساک یا جایگاه معرف",
    signalFa: "جابه‌جایی رده‌های جمرساک (مانند cotton پیش از Italian یا blue پیش از big) یا قرار دادن معرف وسط صفات",
    hints: {
      hint1Fa: "ترتیب صفات پیش از اسم را با رمز «جمرساک» از سمت اسم به عقب بسنجید.",
      hint2Fa: "معرف (a/the/this/his) همیشه اول عبارت می‌آید و صفات از چپ به راست چنین‌اند: کیفیت ← اندازه ← سن ← رنگ ← ملیت ← جنس ← اسم.",
      finalAnswerFa: "الگوی کامل جمرساک از چپ به راست: معرف + کیفیت (ک) + اندازه (ا) + سن (س) + رنگ (ر) + ملیت (م) + جنس (ج) + اسم.",
      ruleSummaryFa: "رمز جمرساک از سمت اسم: جنس ← ملیت ← رنگ ← سن ← اندازه ← کیفیت (معرف همیشه در ابتدا).",
    },
  },
  {
    code: "l1g2-article-first-vs-second-mention",
    titleFa: "خطا در اشارهٔ اول و دوم اسم یا حرف تعریف پیش از القاب و اسامی خاص",
    signalFa: "تکرار a در اشارهٔ دوم به همان اسم یا افزودن the پیش از القاب و نام کشورها (the Mr. Del Piero / the Mexico)",
    pattern: /\bthe\s+(?:mr\.?|mrs\.?|ms\.?|mexico)\b/i,
    hints: {
      hint1Fa: "بررسی کنید آیا این اسم برای «بار اول» معرفی شده یا قبلاً به آن اشاره شده است (و آیا اسم خاص/لقب نیاز به حرف تعریف دارد؟).",
      hint2Fa: "اشارهٔ اول به اسم مفرد نکره ← a/an؛ اشارهٔ دوم به همان اسم ← the؛ پیش از القاب (Mr. ...) و اغلب نام کشورها (Mexico) حرف تعریف نمی‌آید، اما the USA می‌گیرد.",
      finalAnswerFa: "بار اول a/an و بار دوم the می‌آید (a boy ... The boy / a cat ... The cat)؛ پیش از Mr. Del Piero و Mexico حرف تعریف نمی‌آوریم اما the USA درست است.",
      ruleSummaryFa: "بار اول ← a/an | بار دوم ← the | پیش از Mr./Mexico ← بدون حرف تعریف (-) | پیش از USA ← the.",
    },
  },
];

export const V1_L1_G2_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: نوار بصری ج←م←ر←س←ا←ک و جدول طلایی جمع و حروف تعریف",
  sequenceStrip: {
    titleFa: "نوار بصری ترتیب صفات — رمز جمرساک (از چپ به راست در انگلیسی)",
    directionHintFa:
      "رمز «جمرساک» را از سمت اسم به عقب بخوانید: جنس (ج) ← ملیت (م) ← رنگ (ر) ← سن (س) ← اندازه (ا) ← کیفیت (ک)؛ و معرف همیشه پیش از همه می‌آید.",
    steps: [
      { badgeFa: "معرف", labelFa: "ابتدای عبارت", exampleEn: "a" },
      { badgeFa: "ک", labelFa: "کیفیت", exampleEn: "nice" },
      { badgeFa: "ا", labelFa: "اندازه", exampleEn: "big" },
      { badgeFa: "س", labelFa: "سن", exampleEn: "new" },
      { badgeFa: "ر", labelFa: "رنگ", exampleEn: "blue" },
      { badgeFa: "م", labelFa: "ملیت", exampleEn: "Italian" },
      { badgeFa: "ج", labelFa: "جنس", exampleEn: "cotton" },
      { badgeFa: "اسم", labelFa: "هستهٔ عبارت", exampleEn: "shirt" },
    ],
  },
  comparisonRows: [
    {
      leftTitleFa: "شروع با صدای صدادار (an)",
      leftFormulaEn: "an hour / an honest man / an umbrella",
      rightTitleFa: "شروع با صدای بی‌صدا مانند unit و one (حرف a)",
      rightFormulaEn: "a unit / a university / a one-penny coin",
      noteFa: "تلفظ اولین صدا ملاک انتخاب a یا an است، نه ظاهر حرف نوشتاری.",
    },
    {
      leftTitleFa: "قاعدهٔ عمومی جمع جدول",
      leftFormulaEn: "knives / tomatoes / cities",
      rightTitleFa: "استثناهای جدول منبع",
      rightFormulaEn: "roofs / beliefs / pianos / sheep / species",
      noteFa: "واژه‌های roofs، beliefs و pianos فقط -s می‌گیرند و sheep، series و species در مفرد و جمع یکسان‌اند.",
    },
    {
      leftTitleFa: "اشارهٔ اول (نکره) و اسامی خاص بدون حرف تعریف",
      leftFormulaEn: "a boy ... · Mr. Del Piero · Mexico",
      rightTitleFa: "اشارهٔ دوم (معرفه) و نام‌های خاص با the",
      rightFormulaEn: "The boy ... · the town · the USA",
      noteFa: "اسم مفرد در بار اول با a/an و در بار دوم با the می‌آید؛ پیش از القاب و اغلب کشورها حرف تعریف نداریم.",
    },
  ],
  reinforcementItemIds: ["v1-l1-g2-ref-1", "v1-l1-g2-ref-2"],
};

/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [g8-7-1] (صفحات ۶۶ تا ۷۰ کتاب).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G8_7_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g8-7-1-base-or-to-verb-after-enjoy",
    titleFa: "آوردن فعل ساده یا to + فعل پس از enjoy به جای Verb-ing",
    signalFa: "نوشتن I enjoy search یا I enjoy to search به جای I enjoy searching.",
    pattern:
      /\benjoy(?:s)?\s+(?:to\s+[a-z]+|(?:search|watch|play|take|read|ride|run|browse|listen|walk|work|fish|ski|go|shop)(?:\s|$|\.))/i,
    hints: {
      hint1Fa: "طبق نکتهٔ جدول صفحهٔ ۷۰ کتاب، پس از فعل enjoy (و در روش دوم پس از love) فعل بعدی به چه شکلی می‌آید؟",
      hint2Fa: "فعل ساده یا حرف to را حذف کنید و به فعل پس از enjoy پسوند -ing اضافه کنید (searching / playing).",
      finalAnswerFa: "نمونهٔ درست: I enjoy searching the web. / I enjoy playing tennis.",
      ruleSummaryFa: "فعل enjoy همیشه به دنبال خود Verb-ing می‌گیرد و هرگز با to + فعل ساده نمی‌آید.",
    },
  },
  {
    code: "g8-7-1-ing-directly-after-subject-in-as-a-hobby",
    titleFa: "آوردن Verb-ing مستقیم بعد از فاعل در الگوی روش اول (as a hobby)",
    signalFa: "نوشتن I watching movies as a hobby بدون فعل کمکی یا enjoy/love.",
    pattern:
      /\b(?:i|we|you|they|he|she)\s+(?!enjoy|love|like)[a-z]+ing\b.*\bas\s+a\s+hobby\b|^(?:watching|playing|taking|going|reading)$/i,
    hints: {
      hint1Fa: "در جملهٔ روش اول (... as a hobby) آیا قبل از فعل اصلی کلمهٔ enjoy یا love آمده است؟",
      hint2Fa: "در الگوی روش اول (as a hobby) فعل اصلی بدون -ing و به شکل سادهٔ حال ساده می‌آید (watch / play / take).",
      finalAnswerFa: "نمونهٔ درست: I watch movies as a hobby. / I take photos as a hobby.",
      ruleSummaryFa: "تفاوت دو روش کتاب: روش ۱ = I + فعل ساده + as a hobby | روش ۲ = I enjoy / love + Verb-ing.",
    },
  },
  {
    code: "g8-7-1-missing-spelling-rule-in-riding-running",
    titleFa: "رعایت نکردن قواعد املایی -ing در rideing یا runing",
    signalFa: "جا انداختن حذف e در riding یا دو برابر نکردن n در running و browseing.",
    pattern: /\b(?:rideing|runing|takeing|browseing|shoping|swiming)\b/i,
    hints: {
      hint1Fa: "به املای دو مثال کتاب یعنی riding و running نگاه کنید؛ موقع افزودن -ing به ride و run چه تغییری رخ داده است؟",
      hint2Fa: "در فعل‌هایی مثل ride و browse حرف e پایانی حذف می‌شود (riding / browsing) و در run و shop حرف آخر دو برابر می‌شود (running / shopping).",
      finalAnswerFa: "نمونهٔ درست: I love riding a bicycle. / I love running.",
      ruleSummaryFa: "قواعد املایی -ing: حذف e پایانی (ride -> riding) و تشدید حرف بی‌صدا (run -> running, shop -> shopping).",
    },
  },
  {
    code: "g8-7-1-hobby-plural-spelling",
    titleFa: "اشتباه املایی در جمع بستن hobby به صورت hobbys به جای hobbies",
    signalFa: "نگشتن y به ies پس از حرف بی‌صدای b در سؤال Do you have any hobbies?",
    pattern: /\bhobbys\b|\bany\s+hobby\b/i,
    hints: {
      hint1Fa: "در کلمهٔ hobby حرف پیش از y بی‌صدا (b) است؛ هنگام جمع بستن این گونه اسم‌ها چه تغییری لازم است؟",
      hint2Fa: "حرف y را به i تبدیل کنید و سپس es بیفزایید تا شکل درست hobbies ساخته شود.",
      finalAnswerFa: "نمونهٔ درست: Do you have any hobbies?",
      ruleSummaryFa: "جمع اسم مختوم به حرف بی‌صدا + y با تبدیل y به ies ساخته می‌شود: hobby -> hobbies.",
    },
  },
];

export const G8_7_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: ۲ روش بیان سرگرمی، پرسش وقت آزاد و قواعد املایی",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. روش اول (as a hobby با فعل ساده) در برابر روش دوم (enjoy/love + Verb-ing)",
      choiceEn: "I + V1 ... as a hobby. vs I enjoy / love + Verb-ing",
      cuesFa: "در روش اول فعل بدون -ing است؛ بعد از enjoy همیشه Verb-ing می‌آید (نه to + فعل)",
      exampleEn: "I watch movies as a hobby. | I enjoy searching the web. | I love reading.",
    },
    {
      conditionFa: "۲. پرسش‌های وقت آزاد، برگرداندن سؤال (How about you?) و کاربرد دوگانهٔ like",
      choiceEn: "What do you do in your free time? / How about you? | like + V-ing OR to + V1",
      cuesFa: "فعل like هم با reading و هم با to do در کتاب آمده، اما enjoy منحصراً با -ing می‌آید",
      exampleEn: "Do you like reading? / What do you like to do in your free time? / How about you, Samira?",
    },
    {
      conditionFa: "۳. قواعد املایی hobbies / riding / running و فعالیت‌های وقت فراغت",
      choiceEn: "hobby -> hobbies | ride -> riding | run -> running | browse -> browsing",
      cuesFa: "در hobbies حرف y به ies تبدیل می‌شود؛ در riding و browsing حرف e حذف و در running حرف n دو برابر می‌شود",
      exampleEn: "Do you have any hobbies? — Yes, listening to stories on the radio.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "روش دوم: enjoy + Verb-ing",
      leftFormulaEn: "I enjoy searching the web.",
      rightTitleFa: "آوردن فعل ساده یا to بعد از enjoy",
      rightFormulaEn: "NOT I enjoy to search. / NOT I enjoy search.",
      noteFa: "فعل enjoy هرگز به صورت enjoy to یا enjoy + فعل ساده به کار نمی‌رود.",
    },
    {
      leftTitleFa: "روش اول: فعل ساده + as a hobby",
      leftFormulaEn: "I watch movies as a hobby.",
      rightTitleFa: "آوردن مستقیم -ing پس از فاعل",
      rightFormulaEn: "NOT I watching movies as a hobby.",
      noteFa: "در الگوی as a hobby بدون enjoy/love/like باید فعل ساده بنویسید.",
    },
    {
      leftTitleFa: "املای جمع hobbies و فعل‌های -ing",
      leftFormulaEn: "hobbies / riding / running",
      rightTitleFa: "غلط‌های املایی hobbys / rideing / runing",
      rightFormulaEn: "NOT hobbys / NOT rideing / NOT runing",
      noteFa: "به تبدیل y -> ies و قواعد حذف e و دو برابر شدن n دقت کنید.",
    },
  ],
  reinforcementItemIds: ["g8-7-1-ref-1", "g8-7-1-ref-2"],
};

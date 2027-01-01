/**
 * قوانین ۳گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی «صفت + اسم» مبحث `[g7-4-1]` (صفحه ۷۳).
 * خلوص کامل LTR در تمام فرمول‌های انگلیسی و پرهیز کامل از بک‌تیک خام.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G7_4_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g7-4-1-a-an-checks-noun-not-adj",
    titleFa: "انتخاب نادرست a/an (توجه به اسم به‌جای کلمهٔ بلافاصله بعد از جای‌خالی)",
    signalFa: "به کار بردن a قبل از حرف صدادار (a English teacher / a old car) یا an قبل از حرف بی‌صدا (an big apple / an green umbrella).",
    pattern: /\b(?:a\s+[aeiou][a-z]*|an\s+[bcdfghjklmnpqrstvwxyz][a-z]*)\b/i,
    hints: {
      hint1Fa:
        "کدام کلمه دقیقاً بلافاصله بعد از جای‌خالی قرار گرفته و حرف اول آن جزو پنج حرف صدادار (a, e, i, o, u) هست یا نه؟",
      hint2Fa:
        "ملاک انتخاب a یا an همیشه حرف اولِ همان کلمه‌ای است که دقیقاً بعد از جای‌خالی می‌آید (حتی اگر صفت باشد): an English teacher و a red apple.",
      finalAnswerFa:
        "نمونهٔ درست: This is an apple. | She is an English teacher. | a big apple | an old car.",
      ruleSummaryFa:
        "کلمهٔ بلافاصله بعد از جای‌خالی با a, e, i, o, u شروع شود ← an | با حرف بی‌صدا شروع شود ← a.",
    },
  },
  {
    code: "g7-4-1-y-not-changed-to-ies",
    titleFa: "تبدیل نکردن y به ies در اسم‌های مختوم به «حرف بی‌صدا + y»",
    signalFa: "افزودن مستقیم s یا es پس از «صامت + y» (familys, citys, babys) یا تبدیل غلط «صدادار + y» (boies).",
    pattern: /\b(?:familys|familyes|citys|cityes|babys|babyes|storys|boies)\b/i,
    hints: {
      hint1Fa:
        "به حرفِ دقیقاً قبل از y در این واژه نگاه کن: آیا بی‌صداست (مثل l در family و t در city) یا صدادار (مثل o در boy)؟",
      hint2Fa:
        "وقتی قبل از y حرف بی‌صداست، هنگام جمع بستن y حذف می‌شود و ies اضافه می‌گردد (family → families، city → cities، baby → babies)؛ اما در boy فقط s می‌گیرد (boys).",
      finalAnswerFa:
        "نمونهٔ درست: two families | many big cities | two babies | boys.",
      ruleSummaryFa:
        "حرف بی‌صدا + y ← تبدیل به ies (families, cities, babies) | حرف صدادار + y ← افزودن s (boys, days).",
    },
  },
  {
    code: "g7-4-1-a-an-before-plural",
    titleFa: "آوردن a یا an پیش از اسم جمع (یا جایگزینی نادرست کمیت)",
    signalFa: "به کار بردن a یا an پیش از اسم جمع (an apples, a families, an old cars) یا انتخاب two/some پیش از اسم مفرد.",
    pattern: /\b(?:an?\s+(?:[a-z]+\s+)?(?:apples|books|pens|oranges|cars|bags|families|babies|cities|boys))\b/i,
    hints: {
      hint1Fa:
        "آیا اسم این عبارت مفرد است تا بتوانیم پیش از آن a یا an بگذاریم، یا جمع است؟",
      hint2Fa:
        "حروف تعریف a و an به معنای «یک» هستند و فقط پیش از اسم مفرد می‌آیند؛ پیش از اسم جمع (apples, families) هرگز a یا an نمی‌آید.",
      finalAnswerFa:
        "نمونهٔ درست: an apple / two apples | a family / two families | an orange bag.",
      ruleSummaryFa:
        "اسم مفرد قابل‌شمارش ← a / an | اسم جمع ← بدون a / an (apples, two families).",
    },
  },
];

export const G7_4_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: a/an با صفت و اسم + جمع بستن y به ies",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. همیشه به اولین کلمهٔ بلافاصله بعد از جای‌خالی نگاه کن",
      choiceEn: "a/an checks next word",
      cuesFa: "شروع با a, e, i, o, u ← an | شروع با حرف بی‌صدا ← a",
      exampleEn: "a teacher / an English teacher",
    },
    {
      conditionFa: "۲. جمع اسم‌های «حرف بی‌صدا + y» (تبدیل y به ies)",
      choiceEn: "consonant + y -> ies",
      cuesFa: "قبل از y بی‌صداست ← ies؛ قبل از y صدادار است ← فقط s",
      exampleEn: "family -> families / baby -> babies",
    },
    {
      conditionFa: "۳. خط قرمز جمع: هرگز a/an قبل از اسم جمع نمی‌آید",
      choiceEn: "NO a/an + plural",
      cuesFa: "a/an فقط برای اسم مفرد است و در جمع کاملاً حذف می‌شود",
      exampleEn: "apples / families (NOT an apples)",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "تغییر a به an با آمدن صفت صدادار",
      leftFormulaEn: "a teacher",
      rightTitleFa: "تبعیت از صفت English (نه teacher)",
      rightFormulaEn: "an English teacher (NOT a English teacher)",
      noteFa: "چون صفت English دقیقاً بعد از جای‌خالی آمده و با E شروع می‌شود، a به an تبدیل می‌شود.",
    },
    {
      leftTitleFa: "تغییر an به a با آمدن صفت بی‌صدا",
      leftFormulaEn: "an apple",
      rightTitleFa: "تبعیت از صفت red (نه apple)",
      rightFormulaEn: "a red apple (NOT an red apple)",
      noteFa: "چون صفت red دقیقاً بعد از جای‌خالی آمده و با r بی‌صدا شروع می‌شود، an به a تبدیل می‌شود.",
    },
    {
      leftTitleFa: "صامت + y در برابر صدادار + y",
      leftFormulaEn: "family -> families",
      rightTitleFa: "مقایسه با boy (نه familys)",
      rightFormulaEn: "boy -> boys (NOT familys)",
      noteFa: "در family حرف قبل از y بی‌صداست (l) پس ies می‌گیرد، اما در boy حرف قبل از y صدادار است (o) پس فقط s می‌گیرد.",
    },
  ],
  reinforcementItemIds: ["g7-4-1-ref-1", "g7-4-1-ref-2"],
};

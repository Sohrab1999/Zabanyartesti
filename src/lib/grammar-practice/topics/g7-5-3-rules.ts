/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث `[g7-5-3]` (صفحات ۸۱ تا ۸۳).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G7_5_3_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g7-5-3-missing-to-be",
    titleFa: "حذف فعل کمکی to be (am/is/are) یا انتخاب نادرست آن پیش از فعل ingدار",
    signalFa: "نوشتن فعل ingدار بدون am/is/are (مانند She wearing...) یا ناهماهنگی فاعل با فعل کمکی (مانند I is wearing یا They am playing).",
    pattern: /\b(?:i|he|she|it|we|you|they|ali|sara|mina)\s+(?:wearing|reading|playing|working|watching)\b|\b(?:i\s+(?:is|are)|(?:he|she|it|ali)\s+(?:am|are)|(?:we|you|they)\s+(?:am|is))\s+(?:wearing|reading|playing|working|watching)\b|^\s*(?:wearing|reading|playing|working|watching)\s*$/i,
    hints: {
      hint1Fa:
        "در زمان حال استمراری، آیا فعل ingدار به‌تنهایی کافی است یا پیش از آن به فعل کمکی هماهنگ am/is/are نیاز دارد؟",
      hint2Fa:
        "مطابق جدول صفحه ۸۱ کتاب: برای I از am، برای اسم مفرد و He/She/It از is، و برای اسم‌های جمع و We/You/They از are پیش از فعل ingدار استفاده کنید.",
      finalAnswerFa:
        "نمونهٔ درست: I am wearing a brown scarf now. | She is wearing a green shirt now. | They are playing football now.",
      ruleSummaryFa:
        "حال استمراری بدون فعل کمکی هماهنگ کامل نیست: Subject + am/is/are + Verb-ing.",
    },
  },
  {
    code: "g7-5-3-missing-ing",
    titleFa: "فراموش کردن پسوند ing یا آوردن شکل سادهٔ فعل پس از am/is/are",
    signalFa: "به کار بردن wear/wears، play/plays، read/reads یا watch پس از am/is/are در جملهٔ حال استمراری با نشانهٔ now.",
    pattern: /\b(?:am|is|are)\s+(?:wears?|reads?|plays?|works?|watch(?:es)?)\b|^\s*(?:wears?|reads?|plays?|works?|watch(?:es)?)\s*$/i,
    hints: {
      hint1Fa:
        "به نشانهٔ زمان now و فعل کمکی am/is/are دقت کن: در زمان حال استمراری به آخر فعل اصلی چه پسوندی اضافه می‌شود؟",
      hint2Fa:
        "برای بیان کاری که همین الان در حال انجام است، به آخر افعال بدون تغییر املایی (wear, read, play, work, watch) پسوند ing اضافه می‌کنیم: wearing, reading, playing, working, watching.",
      finalAnswerFa:
        "نمونهٔ درست: Ali is wearing a red shirt now. | He is reading a yellow book now. | We are watching a red car now.",
      ruleSummaryFa:
        "پس از am/is/are در حال استمراری همیشه فعل اصلی با ing می‌آید (نه شکل ساده یا sدار).",
    },
  },
  {
    code: "g7-5-3-adjective-after-noun",
    titleFa: "آوردن صفت پس از اسم به تقلید از فارسی یا کاربرد غلط a/an بدون اسم",
    signalFa: "نوشتن ترتیب فارسی «اسم + صفت» (مانند a car blue یا a scarf brown) یا آوردن a/an پیش از صفت تنها پس از to be (مانند He is a tall.).",
    pattern: /\b(?:car|scarf|shirt|book|boy|girl)\s+(?:yellow|green|pink|blue|red|grey|gray|brown|black|white|old|young|short|tall)\b|\ban?\s+(?:old|young|short|tall)\s*(?:[.!?]|$)|\b(?:bluecar|redshirt|brownscarf)\b/i,
    hints: {
      hint1Fa:
        "در انگلیسی جایگاه صفت و رنگ نسبت به اسم هم‌جهت با فارسی است یا برعکس فارسی؟ همچنین آیا بعد از صفت اسمی آمده است؟",
      hint2Fa:
        "برعکس فارسی، در انگلیسی ابتدا صفت/رنگ و سپس اسم می‌آید (a blue car، a brown scarf). اگر صفت به‌تنهایی پس از to be بیاید و اسمی پس از آن نباشد، a/an نمی‌گیرد (He is tall.).",
      finalAnswerFa:
        "نمونهٔ درست: You have a blue car. | She is wearing a brown scarf now. | He is tall. | They are short.",
      ruleSummaryFa:
        "در انگلیسی ترتیب همیشه «صفت + اسم» است و صفت تنها پس از to be بدون a/an می‌آید.",
    },
  },
  {
    code: "g7-5-3-pluralizing-adjective",
    titleFa: "افزودن پسوند جمع s به صفت یا رنگ در انگلیسی",
    signalFa: "جمع بستن رنگ‌ها و صفات ظاهری مانند blues، reds، browns، shorts، talls، youngs یا olds.",
    pattern: /\b(?:yellows|greens|pinks|blues|reds|greys|grays|browns|blacks|whites|olds|youngs|shorts|talls)\b/i,
    hints: {
      hint1Fa:
        "آیا در زبان انگلیسی حتی وقتی فاعل یا اسم جمله جمع باشد، به خود صفت یا رنگ پسوند s اضافه می‌کنیم؟",
      hint2Fa:
        "صفت‌ها و رنگ‌ها در انگلیسی تغییرناپذیرند و هرگز s جمع نمی‌گیرند؛ چه برای یک نفر (He is short.) و چه برای چند نفر (They are short. / blue cars) شکل صفت ثابت می‌ماند.",
      finalAnswerFa:
        "نمونهٔ درست: You have a blue car. | They are short. | Ali is wearing a red shirt now.",
      ruleSummaryFa:
        "صفات و رنگ‌ها در انگلیسی هرگز s جمع نمی‌گیرند: short (نه shorts)، red (نه reds)، blue (نه blues).",
    },
  },
];

export const G7_5_3_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: الگوی حال استمراری + جایگاه صفت و رنگ",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. ساخت زمان حال استمراری (فاعل + فعل کمکی + فعل ingدار)",
      choiceEn: "[Subject] + [am/is/are] + [Verb-ing]",
      cuesFa: "برای کاری که همین الان (now) در حال انجام است، هر دو بخش to be و ing الزامی‌اند",
      exampleEn: "She is wearing a brown scarf now.",
    },
    {
      conditionFa: "۲. جایگاه صفت و رنگ پیش از اسم (برعکس فارسی)",
      choiceEn: "[a/an] + [color / adjective] + [noun]",
      cuesFa: "برعکس فارسی اول رنگ یا صفت و سپس اسم را بنویس",
      exampleEn: "You have a blue car.",
    },
    {
      conditionFa: "۳. صفت بدون s جمع و کاربرد تنها پس از to be",
      choiceEn: "[Subject] + [am/is/are] + [adjective]",
      cuesFa: "صفت هرگز جمع بسته نمی‌شود و در نبود اسم پس از آن، a/an نمی‌گیرد",
      exampleEn: "They are short. (NOT shorts / NOT a short)",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "الزام حضور هم‌زمان to be و پسوند ing",
      leftFormulaEn: "She is wearing a scarf now.",
      rightTitleFa: "حذف فعل کمکی یا حذف ing",
      rightFormulaEn: "NOT She wearing... / NOT She is wear...",
      noteFa: "در حال استمراری هم فعل کمکی هماهنگ (am/is/are) و هم پسوند ing در انتهای فعل لازم است.",
    },
    {
      leftTitleFa: "ترتیب «صفت + اسم» برعکس فارسی",
      leftFormulaEn: "a blue car / a brown scarf",
      rightTitleFa: "ترتیب نادرست «اسم + صفت»",
      rightFormulaEn: "NOT a car blue / NOT a scarf brown",
      noteFa: "در فارسی می‌گوییم «ماشین آبی»، اما در انگلیسی همیشه اول صفت و بعد اسم می‌آید: a blue car.",
    },
    {
      leftTitleFa: "جمع نگرفتن صفت و حذف a بدون اسم",
      leftFormulaEn: "They are short. / blue cars",
      rightTitleFa: "افزودن s به صفت یا a بدون اسم",
      rightFormulaEn: "NOT They are shorts. / NOT He is a tall.",
      noteFa: "صفات هرگز جمع بسته نمی‌شوند و وقتی اسمی پس از صفت نیست حرف تعریف a حذف می‌شود.",
    },
  ],
  reinforcementItemIds: ["g7-5-3-ref-1", "g7-5-3-ref-2"],
};

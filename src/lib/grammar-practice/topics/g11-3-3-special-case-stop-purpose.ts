/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۲ برای مبحث [g11-3-3] (`grade-11:g11-3-3`):
 * نکات ۴، ۵ و ۷ منبع (`grammar.ts` خطوط ۱۳۹۶–۱۴۱۷):
 * تقابل معنایی `stop + V-ing` (ترک همیشگی) در برابر `stop + to V1` (ایستادن موقت برای هدف)
 * و آزمون یک‌ثانیه‌ای `in order to / so as to + V1` در برابر `so that / in order that + Subject + Modal`.
 */

import type { SpecialCaseModule } from "../module-types";

export const G11_3_3_SPECIAL_CASE_STOP_PURPOSE: SpecialCaseModule = {
  id: "g11-3-3-sc-stop-purpose",
  titleFa: "مورد ویژه ۲: تقابل معنایی stop (+ V-ing / to V1) و تفاوت in order to با so that",
  sourceRefFa: "کتاب جامع زبان یازدهم — درس ۳، صفحهٔ ۹۹ (`grammar.ts` نکات ۴، ۵ و ۷ زبان تخصصی)",
  generalRuleFa:
    "در نکتهٔ ۷، دوازده فعل دوحالته (like, love, hate, prefer, intend, need, remember, forget, begin, start, continue, stop) هر دو صورت مصدر با to و اسم مصدر را می‌پذیرند؛ همچنین برای بیان هدف هم ساختار عبارتی (in order to / so as to) و هم ساختار جمله‌ای (so that / in order that) وجود دارد.",
  specialConditionFa:
    "دو تمایز سرنوشت‌ساز کنکوری منبع: (۱) پس از stop تغییر شکل معنا را عوض می‌کند: «stop + V-ing» یعنی ترکِ کامل و همیشگی یک عادت/عمل، ولی «stop + to V1» یعنی توقف موقت برای انجام کاری دیگر (توجه: تفاوت معنایی remember/forget صرفاً نکتهٔ تکمیلی اختیاری است و معیار اجباری منبع روی stop است)؛ (۲) بلافاصله بعد از «in order to / so as to» فقط فعل ساده (V1) می‌آید، اما بعد از «so that / in order that» باید جملهٔ کامل (فاعل + فعل ناقص + V1) بیاید.",
  generalLabelFa: "ترک همیشگی (stop + V-ing) و هدف عبارتی (+ V1)",
  specialLabelFa: "توقف برای هدف (stop + to V1) و هدف جمله‌ای (+ Subject + Modal)",
  comparisons: [
    {
      generalEn: "Fortunately, my father stopped smoking.",
      specialEn: "I stopped (for a minute) to buy a newspaper.",
      noteFa: "مثال‌های رسمی خطوط ۱۴۱۴–۱۴۱۵ منبع: در جملهٔ اول پدر سیگار را برای همیشه ترک کرد (smoking)، اما در جملهٔ دوم راوی یک دقیقه ایستاد تا روزنامه بخرد (to buy).",
      origin: "textbook",
    },
    {
      generalEn: "Yesterday, he went to the library in order to / so as to study his lessons there.",
      specialEn: "Yesterday, she went to the library so that / in order that she could study her lessons there.",
      noteFa: "مثال‌های رسمی خط ۱۳۹۸ منبع (نکات ۴ و ۵): بعد از in order to فقط V1 (study) و بعد از so that جملهٔ کامل (she could study) آمده است.",
      origin: "textbook",
    },
    {
      generalEn: "She woke up early in order to catch the bus.",
      specialEn: "She woke up early so that she could catch the bus.",
      noteFa: "مثال تکمیلی تبدیل هدف عبارتی به جمله‌ای: هرگاه بعد از جای خالی فاعل + فعل ناقص (she could) بود، فقط so that / in order that درست است.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g11-3-3-sc2-diag",
    format: "mcq",
    difficulty: "medium",
    origin: "supplementary",
    promptFa: "در بافت «علی در راه برگشت به خانه ایستاد تا شیر بخرد»، کدام گزینه درست است؟",
    promptEn: "On his way home, Ali stopped ________ some milk.",
    cueHighlight: "توقف موقت در مسیر برای انجام کار دوم (خرید شیر) ← stop + to V1",
    options: ["to buy", "buying", "buy", "to buying"],
    acceptedAnswers: ["to buy"],
    optionErrorMap: {
      1: "g11-3-3-stop-meaning-swap",
      2: "g11-3-3-to-after-make-let",
      3: "g11-3-3-conjugated-after-to",
    },
    correctReasonFa:
      "علی خرید شیر را ترک نکرده، بلکه در راه خانه لحظه‌ای توقف کرده است تا شیر بخرد؛ بنابراین stop + to V1 (to buy) درست است.",
    fullSentenceEn: "On his way home, Ali stopped to buy some milk.",
  },
  focusedHintFa:
    "برای stop بپرس «آیا کار را ترک کرد (-ing) یا ایستاد تا کار جدیدی انجام دهد (to V1)؟» و برای هدف، آزمون یک‌ثانیه‌ای بعد از جای خالی را بزن: اگر V1 بود ← in order to / so as to؛ اگر فاعل + فعل ناقص بود ← so that / in order that.",
  consolidationItems: [
    {
      id: "g11-3-3-sc2-c1",
      format: "mcq",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۱ (تبدیل ساختار هدف با آزمون یک‌ثانیه‌ایِ بعد از جای خالی):",
      promptEn: "She woke up early ________ she could catch the first bus.",
      cueHighlight: "بعد از جای خالی «she could catch» (فاعل + فعل ناقص) آمده ← so that / in order that",
      options: ["so that", "in order to", "so as to", "in order not to"],
      acceptedAnswers: ["so that"],
      optionErrorMap: {
        1: "g11-3-3-so-that-vs-in-order-to",
        2: "g11-3-3-so-that-vs-in-order-to",
        3: "g11-3-3-so-that-vs-in-order-to",
      },
      correctReasonFa:
        "چون بلافاصله پس از جای خالی یک جملهٔ کامل با فاعل و فعل ناقص (she could catch) آمده است، باید از so that (یا in order that) استفاده کرد.",
      fullSentenceEn: "She woke up early so that she could catch the first bus.",
    },
    {
      id: "g11-3-3-sc2-c2",
      format: "fill-blank",
      difficulty: "hard",
      origin: "textbook",
      promptFa: "تثبیت ۲ (مثال رسمی خط ۱۴۱۴ منبع — ترک همیشگی یک عادت مضر):",
      promptEn: "The doctor told my father to quit the habit, and fortunately he stopped ___ (smoke).",
      cueHighlight: "ترک همیشگی عادت سیگار کشیدن ← stop + V-ing",
      acceptedAnswers: ["smoking"],
      itemErrorRules: [
        { errorCode: "g11-3-3-stop-meaning-swap", exactWrong: ["to smoke"], pattern: /^to\s+smoke$/i },
        { errorCode: "g11-3-3-conjugated-after-to", exactWrong: ["to smoking", "smoked", "smoke"], pattern: /^(?:to\s+smoking|smoked|smoke)$/i },
      ],
      correctReasonFa:
        "چون منظور ترک همیشگی عادت سیگار کشیدن است، ساختار «stop + V-ing» یعنی smoking درست است (مثال رسمی خط ۱۴۱۴ منبع).",
      fullSentenceEn: "Fortunately, he stopped smoking.",
    },
  ],
};

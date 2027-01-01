/**
 * ۵ تمرین اصلی پیشرفته (`q6..q10`) برای مبحث [g12-2-3] (`grade-12:g12-2-3` — پاراگراف‌نویسی):
 * حذف جملهٔ نامربوط در پاراگراف Gold (با ۳ تلهٔ هم‌کد Unity برای بازآموزی)، پیوستگی در پاراگراف Tehran،
 * کلوزتست نشانهٔ نتیجه‌گیری (`All in all`), موازنه و انسجام (`Parallelism`), و مرتب‌سازی+استدلالِ پاراگراف Good Boss.
 */

import type { PracticeItem } from "../types";

export const G12_2_3_ADVANCED_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-2-3-q6",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Odd-Sentence-Out (Unity): Which sentence does NOT belong to the 'Gold' paragraph and MUST be removed?",
    promptFa: "آزمون پیوستگی (Unity) در پاراگراف طلا (Gold): کدام جمله از ایدهٔ کنترل‌کنندهٔ «دو ویژگی طلا» خارج است و باید حذف شود؟",
    cueHighlight: "همهٔ جملات باید دربارهٔ زیبایی یا کاربرد صنعتی/علمیِ «طلا» باشند؛ جملهٔ نامربوط را پیدا کنید",
    options: [
      "Silver is also used to make spoons and forks in many factories.",
      "First of all, gold has a lustrous beauty that is resistant to corrosion.",
      "Another important characteristic of gold is its usefulness to industry and science.",
      "Astronauts wear gold-plated heat shields for protection outside the spaceship.",
    ],
    acceptedAnswers: ["Silver is also used to make spoons and forks in many factories."],
    optionErrorMap: {
      1: "g12-2-3-unity-violation-missed",
      2: "g12-2-3-unity-violation-missed",
      3: "g12-2-3-unity-violation-missed",
    },
    correctReasonFa:
      "جملهٔ اول دربارهٔ «نقره (Silver)» و قاشق و چنگال است و از چتر موضوعیِ «دو ویژگی طلا» خارج شده؛ سه گزینهٔ دیگر دقیقاً از جملات پشتیبانِ اصلی پاراگراف Gold (خط ۱۶۴۱) هستند.",
    fullSentenceEn: "Remove: Silver is also used to make spoons and forks in many factories.",
  },
  {
    id: "g12-2-3-q7",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Odd-Sentence-Out (Unity): Topic = 'I do not like to live in Tehran because of air pollution, heavy traffic and high cost of living.' Which sentence violates Unity?",
    promptFa: "تلهٔ هم‌موضوعی در پاراگراف تهران: کدام جمله با وجود داشتن واژهٔ «Tehran»، جهت منفیِ ایدهٔ کنترل‌کننده را نقض می‌کند؟",
    cueHighlight: "جهت پاراگراف «دلایل نپسندیدن زندگی در تهران» است — تعریف از جاذبه‌ها پیوستگی را می‌شکند",
    options: [
      "Tehran has many old museums and delicious traditional restaurants for visitors.",
      "Air pollution causes irritation in the eyes, lungs, nose, and throat.",
      "In addition, heavy traffic wastes lots of precious time during rush hours.",
      "The third reason is the high cost of renting or buying a house in Tehran.",
    ],
    acceptedAnswers: ["Tehran has many old museums and delicious traditional restaurants for visitors."],
    optionErrorMap: {
      1: "g12-2-3-unity-violation-missed",
      2: "g12-2-3-unity-violation-missed",
      3: "g12-2-3-unity-violation-missed",
    },
    correctReasonFa:
      "گرچه گزینهٔ اول نام تهران را دارد، اما دربارهٔ جاذبه‌های مثبت (موزه‌ها و رستوران‌ها) است و با ایدهٔ کنترل‌کنندهٔ «دلایل نپسندیدن زندگی در تهران» در تضاد است.",
    fullSentenceEn: "Remove: Tehran has many old museums and delicious traditional restaurants for visitors.",
  },
  {
    id: "g12-2-3-q8",
    difficulty: "hard",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "___, air pollution, heavy traffic and high cost of living are the reasons that I prefer not to live in Tehran.",
    promptFa: "کلوزتست انسجام (Coherence — خط ۱۶۲۷ منبع): جای خالی آغازِ جملهٔ نتیجه‌گیری پاراگراف تهران را با نشانهٔ جمع‌بندی پر کنید:",
    cueHighlight: "نشانهٔ جمع‌بندی پاراگراف تهران در خط ۱۶۲۷ کتاب (یا معادل‌های استاندارد آن): All in all / In conclusion",
    acceptedAnswers: ["All in all", "In conclusion", "To sum up", "In short"],
    itemErrorRules: [
      { errorCode: "g12-2-3-coherence-order-error", exactWrong: ["First of all", "For example", "In addition", "However"], pattern: /^(?:first\s+of\s+all|for\s+example|in\s+addition|however)$/i },
    ],
    correctReasonFa:
      "در خط ۱۶۲۷ منبع از «All in all» برای بستن پاراگراف تهران استفاده شده و معادل‌های «In conclusion / To sum up / In short» نیز دقیقاً نقش جمع‌بندی دارند.",
    fullSentenceEn:
      "All in all, air pollution, heavy traffic and high cost of living are the reasons that I prefer not to live in Tehran.",
  },
  {
    id: "g12-2-3-q9",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the Concluding Sentence for the 'Gold' paragraph that preserves BOTH Parallelism (Coherence) and the no-new-info rule:",
    promptFa: "ترکیب ۵ ابزار Coherence (موازنه / Parallelism) و قانون نتیجه‌گیری: کدام گزینه کاملاً استاندارد و موازی است؟",
    cueHighlight: "موازنه در «not only for its beauty but also for its utility» + بدون اطلاعات تازه",
    options: [
      "In conclusion, gold is treasured not only for its beauty but also for its utility.",
      "In conclusion, gold is treasured not only for its beauty but also because it is useful.",
      "In conclusion, gold is treasured for its beauty and also diamonds are very expensive.",
      "First of all, gold is treasured not only for its beauty but also for its utility.",
    ],
    acceptedAnswers: ["In conclusion, gold is treasured not only for its beauty but also for its utility."],
    optionErrorMap: {
      1: "g12-2-3-coherence-order-error",
      2: "g12-2-3-new-info-in-conclusion",
      3: "g12-2-3-coherence-order-error",
    },
    correctReasonFa:
      "گزینهٔ اول دقیقاً جملهٔ پایانی پاراگراف Gold (خط ۱۶۴۱) است که هم موازنهٔ «for its beauty / for its utility» را حفظ کرده و هم اطلاعات جدید نیاورده است.",
    fullSentenceEn: "In conclusion, gold is treasured not only for its beauty but also for its utility.",
  },
  {
    id: "g12-2-3-q10",
    difficulty: "hard",
    format: "word-order",
    origin: "supplementary",
    promptEn: "Arrange the 4 sentences of the textbook 'Good Boss' paragraph in logical Coherence order:",
    promptFa: "۴ جملهٔ کلیدی پاراگراف «Good Boss» (خط ۱۶۳۴ منبع) را با تکیه بر Topic Sentence، نشانه‌های ترتیب و «Indeed» مرتب کنید:",
    cueHighlight: "Topic (three qualities) ← The most important (fairness) ← The second (leadership) ← Concluding (Indeed, ...)",
    wordBank: [
      "The second important quality is leadership.",
      "There are three important qualities necessary in a good boss.",
      "Indeed, I would hire a boss with these characteristics.",
      "The most important is fairness.",
    ],
    acceptedAnswers: [
      "There are three important qualities necessary in a good boss. The most important is fairness. The second important quality is leadership. Indeed, I would hire a boss with these characteristics.",
    ],
    itemErrorRules: [
      { errorCode: "g12-2-3-coherence-order-error", pattern: /^(?:Indeed|The\s+second|The\s+most)/i },
    ],
    reasoningQuestionFa: "چگونه ترتیب یکتای این ۴ جمله را تشخیص دادی؟",
    reasoningChoicesFa: [
      "جملهٔ چتر (three important qualities) اول است، سپس ترتیب عددی (The most important ← The second) و در پایان جمع‌بندی با ضمیر ارجاعی (Indeed ... these characteristics)",
      "چون «Indeed» همیشه باید پیش از جملهٔ موضوعی در ابتدای پاراگراف بیاید",
      "حدسی مرتب کردم و به نشانه‌های ترتیب و مرجع «these characteristics» توجه نکردم",
    ],
    correctReasonFa:
      "در پاراگراف Good Boss (خط ۱۶۳۴)، چیدمان منطقی با Topic Sentence شروع می‌شود، با The most important و The second ادامه می‌یابد و با «Indeed ... these characteristics» بسته می‌شود.",
    fullSentenceEn:
      "There are three important qualities necessary in a good boss. The most important is fairness. The second important quality is leadership. Indeed, I would hire a boss with these characteristics.",
  },
];

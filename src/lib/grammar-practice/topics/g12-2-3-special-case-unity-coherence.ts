/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۲ برای مبحث [g12-2-3] (`grade-12:g12-2-3`):
 * سه ویژگی پاراگراف خوب: تمامیت (`Completeness`)، پیوستگی (`Unity` — چتر ایدهٔ کنترل‌کننده)
 * و ارتباط معنایی (`Coherence` با ۵ ابزار رسمی منبع در خط ۱۶۵۷، از جمله موازنه `parallelism`).
 */

import type { SpecialCaseModule } from "../module-types";

export const G12_2_3_SPECIAL_CASE_UNITY_COHERENCE: SpecialCaseModule = {
  id: "g12-2-3-sc-unity-coherence",
  titleFa: "مورد ویژه ۲: چتر پیوستگی (Unity)، تمامیت (Completeness) و ۵ ابزار ارتباط معنایی (Coherence)",
  sourceRefFa: "کتاب جامع Vision Three — نگارش درس ۲ و ۳ (`grammar.ts` خطوط ۱۶۴۶–۱۶۵۸)",
  generalRuleFa:
    "یک پاراگراف استاندارد علاوه بر داشتن سه جزء (Topic, Supporting, Concluding)، باید شامل جملات مرتبط و روان باشد و معمولاً بیش از ۳ جمله (حدود ۱۰۰ تا ۲۰۰ کلمه) طول داشته باشد.",
  specialConditionFa:
    "تلهٔ اصلی آزمون‌ها در تشخیص سه ویژگی: (۱) در «پیوستگی (Unity)»، صرفِ داشتن یک کلمهٔ مشترک مثل «Tehran» یا «metal» کافی نیست؛ جمله باید دقیقاً از «ایدهٔ کنترل‌کننده» پشتیبانی کند؛ (۲) در «تمامیت (Completeness)»، شواهد عینی، آمار و مثال واقعی بر نظر شخصی مبهم ارجح است و نه کم‌نویسی (۲–۳ جمله) و نه زیاده‌گویی پذیرفته نیست؛ (۳) «ارتباط معنایی (Coherence)» با ۵ ابزار ساخته می‌شود: تکرار کلیدواژه، ضمایر/مترادف/`the`، موازنه (`parallelism`)، ترتیب منطقی و کلمات ربط.",
  generalLabelFa: "جملهٔ صرفاً هم‌موضوع یا فاقد پیوند منطقی",
  specialLabelFa: "همسویی با ایدهٔ کنترل‌کننده (Unity) + ۵ ابزار انسجام (Coherence)",
  comparisons: [
    {
      generalEn: "Tehran has many old museums and delicious traditional restaurants.",
      specialEn: "In addition, heavy traffic is another reason that I hate to live in Tehran.",
      noteFa: "پیوستگی (Unity): در پاراگراف «دلایل نپسندیدن زندگی در تهران»، تعریف از موزه‌ها با وجود تکرار نام Tehran ناقض پیوستگی است!",
      origin: "supplementary",
    },
    {
      generalEn: "NOT: Gold is treasured not only for its beauty but also because it is useful.",
      specialEn: "In conclusion, gold is treasured not only for its beauty but also for its utility.",
      noteFa: "ابزار موازنه (Parallelism) در Coherence: دو سوی «not only ... but also» هر دو «for its + اسم» (for its beauty / for its utility) هستند.",
      origin: "textbook",
    },
    {
      generalEn: "The boss should be an example. Workers learn skills.",
      specialEn: "The boss should be an example and a teacher. This allows workers to learn from a boss...",
      noteFa: "ابزار ضمیر ارجاعی (This) و تکرار کلیدواژه در پاراگراف Good Boss (خط ۱۶۳۴) حرکت روان بین جملات را می‌سازد.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g12-2-3-sc2-diag",
    format: "mcq",
    difficulty: "medium",
    origin: "supplementary",
    promptFa: "در کدام ویژگیِ پاراگراف خوب، حذف جملهٔ نامربوطی که با ایدهٔ اصلی Topic Sentence همسو نیست مطرح می‌شود؟",
    promptEn: "Which quality of a good paragraph requires EVERY supporting sentence to stay directly connected to the Topic Sentence?",
    cueHighlight: "همهٔ جملات پشتیبان در خدمت یک ایدهٔ واحد (بدون جملهٔ نامربوط)",
    options: [
      "Unity (پیوستگی)",
      "Indentation (تورفتگی خط اول)",
      "Parallelism alone (فقط موازنه)",
      "Translation rule (قاعدهٔ ترجمه)",
    ],
    acceptedAnswers: ["Unity (پیوستگی)"],
    optionErrorMap: {
      1: "g12-2-3-coherence-order-error",
      2: "g12-2-3-coherence-order-error",
      3: "g12-2-3-unity-violation-missed",
    },
    correctReasonFa:
      "طبق خط ۱۶۵۲ منبع، «پیوستگی (Unity)» به معنای آن است که تمامی جملات پشتیبان دقیقاً در خدمت ایدهٔ اصلیِ Topic Sentence باشند و هیچ جملهٔ بی‌ربطی وارد نشود.",
    fullSentenceEn: "Unity requires every supporting sentence to stay directly connected to the Topic Sentence.",
  },
  focusedHintFa:
    "۳ تعریف طلایی: (۱) Completeness (تمامیت) = شواهد عینی و تعداد کافی جمله؛ (۲) Unity (پیوستگی) = حذف هر جملهٔ خارج از ایدهٔ کنترل‌کننده؛ (۳) Coherence (ارتباط معنایی) = حرکت روان با ۵ ابزار (کلیدواژه، ضمایر/مترادف/the، موازنه، ترتیب منطقی، کلمات ربط).",
  consolidationItems: [
    {
      id: "g12-2-3-sc2-c1",
      format: "mcq",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۱ (۵ ابزار Coherence — خط ۱۶۵۷ منبع): کدام مورد جزو ۵ ابزار ارتباط معنایی نیست؟",
      promptEn: "Which of the following is NOT one of the five Coherence tools listed in the textbook?",
      cueHighlight: "۵ ابزار منبع: تکرار کلیدواژه، ضمایر/مترادف/the، ترتیب منطقی، کلمات ربط، موازنه (parallelism)",
      options: [
        "Adding a brand-new unrelated topic in the concluding sentence",
        "Using linking words such as 'In addition' and 'Therefore'",
        "Keeping logical order such as 'First of all' and 'The third reason'",
        "Using pronouns, synonyms, and the definite article 'the'",
      ],
      acceptedAnswers: ["Adding a brand-new unrelated topic in the concluding sentence"],
      optionErrorMap: {
        1: "g12-2-3-coherence-order-error",
        2: "g12-2-3-coherence-order-error",
        3: "g12-2-3-coherence-order-error",
      },
      correctReasonFa:
        "افزودن موضوع تازه در جملهٔ پایانی نه تنها ابزار انسجام نیست بلکه نقض صریح قانون Concluding Sentence و Unity است.",
      fullSentenceEn: "Adding a brand-new unrelated topic in the concluding sentence violates paragraph rules.",
    },
    {
      id: "g12-2-3-sc2-c2",
      format: "mcq",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۲ (تمامیت / Completeness — خط ۱۶۴۷ منبع): کدام راهکار «تمامیت» پاراگراف را تقویت می‌کند؟",
      promptEn: "According to the textbook, what best improves the 'Completeness' of a paragraph?",
      cueHighlight: "مثال‌های عینی، آمار، واقعیت‌ها و تعداد متعادل جملات پشتیبان",
      options: [
        "Using concrete examples, facts, and statistics with enough balanced supporting sentences",
        "Writing only two short sentences based purely on personal guesses",
        "Repeating the exact same vague sentence ten times to make it very long",
        "Removing the indentation and merging all paragraphs into one wall of text",
      ],
      acceptedAnswers: ["Using concrete examples, facts, and statistics with enough balanced supporting sentences"],
      optionErrorMap: {
        1: "g12-2-3-too-broad-or-detail-as-topic",
        2: "g12-2-3-coherence-order-error",
        3: "g12-2-3-coherence-order-error",
      },
      correctReasonFa:
        "خط ۱۶۴۷ منبع: تمامیت با آوردن جزئیات عینی، مثال‌های واقعی، آمار و واقعیت‌ها و پرهیز از کم‌نویسی (۲–۳ جمله) یا زیاده‌گویی حاصل می‌شود.",
      fullSentenceEn: "Concrete examples, facts, and balanced supporting sentences create Completeness.",
    },
    {
      id: "g12-2-3-sc2-c3",
      format: "fill-blank",
      difficulty: "hard",
      origin: "supplementary",
      promptFa: "تثبیت ۳ (اصطلاح انگلیسی یکی از ۵ ابزار Coherence در خط ۱۶۵۷ — همسانی ساختار دو بخش مانند for its beauty / for its utility):",
      promptEn: "Keeping balanced grammatical forms (such as 'not only for its beauty but also for its utility') is a coherence tool called ___.",
      cueHighlight: "ابزار پنجم در خط ۱۶۵۷ منبع (موازنه در انگلیسی): p________m",
      acceptedAnswers: ["parallelism", "Parallelism"],
      itemErrorRules: [
        { errorCode: "g12-2-3-coherence-order-error", exactWrong: ["indentation", "unity", "completeness"], pattern: /^(?:indentation|unity|completeness)$/i },
      ],
      correctReasonFa: "در خط ۱۶۵۷ منبع، «موازنه (parallelism)» یکی از ۵ ابزار اصلی ایجاد ارتباط معنایی (Coherence) معرفی شده است.",
      fullSentenceEn: "Keeping balanced grammatical forms is a coherence tool called parallelism.",
    },
  ],
};

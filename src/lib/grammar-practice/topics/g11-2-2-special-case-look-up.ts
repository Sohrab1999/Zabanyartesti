/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ ۱ برای مبحث [g11-2-2] (`grade-11:g11-2-2`):
 * دوگانگی معنایی `look up` و تلهٔ `on / off` در افعال جدانشدنی مثل `depend on` و `get on/off` (خطوط ۷۵۱، ۷۵۸، ۷۶۵، ۷۹۰ و ۸۰۲ منبع).
 */

import type { SpecialCaseModule } from "../module-types";

export const G11_2_2_SPECIAL_CASE_LOOK_UP: SpecialCaseModule = {
  id: "g11-2-2-sc-look-up-and-on-trap",
  titleFa: "مورد ویژه ۱: دوگانگی look up و تلهٔ on / off در افعال جدانشدنی (depend on / get on)",
  sourceRefFa: "برگرفته از جداول صفحات ۶۵–۶۶ و نکتهٔ کنکوری (خطوط ۷۵۱، ۷۵۸، ۷۶۵، ۷۹۰ و ۸۰۲) در src/data/grade-11/grammar.ts",
  generalRuleFa:
    "افعال دوکلمه‌ایِ دارای یکی از ۸ جزء قیدی up، down، on، off، back، away، apart و out در بسیاری از موارد جداشدنی هستند و ضمیر مفعولی آن‌ها میان دو جزء قرار می‌گیرد.",
  specialConditionFa:
    "طبق شرط اول نکتهٔ کنکوری صفحهٔ ۶۶، صرف وجود on/off/up کافی نیست؛ باید دید آیا حرف اضافه معنی فعل را عوض کرده است یا نه. ترکیب‌هایی مثل depend on، rely on و get on/off با وجود داشتن on/off جدانشدنی‌اند. همچنین look up در دو جدول منبع دو کاربرد دارد: در معنای «جست‌وجوی معنی لغت» جداشدنی است (look it up ✓) اما در معنای «نگاه کردن به بالا» جدانشدنی/لازم است.",
  generalLabelFa: "کاربرد جداشدنی (تغییر معنا + ضمیر در وسط):",
  specialLabelFa: "تلهٔ جدانشدنی با همین حروف اضافه:",
  comparisons: [
    {
      generalEn: "If you don't know the word, look it up in the dictionary.",
      specialEn: "You can always depend on him. (NOT: depend him on)",
      noteFa: "look up (جست‌وجوی لغت) جداشدنی است و ضمیر در وسط می‌آید، اما depend on جدانشدنی است و هرگز شکسته نمی‌شود.",
      origin: "supplementary",
    },
    {
      generalEn: "Put on your coat. = Put your coat on. = Put it on.",
      specialEn: "Get on the bus. = Get on it. (NOT: Get it on.)",
      noteFa: "هر دو فعل جزء on دارند، اما put on (پوشیدن) جداشدنی (ص ۶۶) و get on (سوار شدن) جدانشدنی (ص ۶۵) است.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g11-2-2-sc1-diag",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Which sentence is INCORRECT in object/pronoun placement?",
    promptFa: "تست تشخیص تلهٔ on جدانشدنی: کدام جمله از نظر جایگاه مفعول و ضمیر «نادرست» است؟",
    cueHighlight: "depend on (جدانشدنی ص ۶۵) → شکستن با ضمیر ممنوع است",
    options: [
      "Look up the word.",
      "Look the word up.",
      "Look it up.",
      "Depend him on.",
    ],
    acceptedAnswers: ["Depend him on."],
    optionErrorMap: {
      0: "g11-2-2-pronoun-after-separable",
      1: "g11-2-2-pronoun-after-separable",
      2: "g11-2-2-pronoun-after-separable",
    },
    correctReasonFa:
      "هر سه جملهٔ اول با فعل جداشدنی look up درست هستند (مفعول اسمی در هر دو جایگاه و ضمیر در وسط)، اما depend on جدانشدنی است و Depend him on نادرست است (شکل درست: Depend on him).",
    fullSentenceEn: "Depend on him. (NOT: Depend him on.)",
  },
  focusedHintFa:
    "پیش از جابه‌جایی ضمیر، ۲ معیار کنکور را هم‌زمان بررسی کنید: depend on و get on/off با وجود داشتن on/off در جدول ۵۰تایی جدانشدنی‌های صفحهٔ ۶۵ هستند؛ پس ضمیر فقط بعد از حرف اضافه می‌آید (Depend on him ✓).",
  consolidationItems: [
    {
      id: "g11-2-2-sc1-c1",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Put on your jacket, and depend on this plan. -> Put ___ and depend ___.",
      promptFa: "تثبیت ۱ (تبدیل مفعول اسمی به ضمیر در دو فعل هم‌جوار با on — هر دو جای‌خالی را با / جدا کنید، مثل it on / on it):",
      cueHighlight: "put on (جداشدنی → it on) | depend on (جدانشدنی → on it)",
      acceptedAnswers: ["it on / on it", "it on, on it"],
      itemErrorRules: [
        {
          errorCode: "g11-2-2-pronoun-after-separable",
          exactWrong: ["on it / on it", "on it, on it"],
          pattern: /^on\s+it\s*[/,]\s*on\s+it$/i,
        },
        {
          errorCode: "g11-2-2-split-inseparable",
          exactWrong: ["it on / it on", "it on, it on"],
          pattern: /^it\s+on\s*[/,]\s*it\s+on$/i,
        },
        {
          errorCode: "g11-2-2-pronoun-agreement",
          exactWrong: ["them on / on it", "it on / on them"],
          pattern: /^(?:them\s+on\s*[/,]\s*on\s+it|it\s+on\s*[/,]\s*on\s+them)$/i,
        },
      ],
      correctReasonFa:
        "فعل put on جداشدنی است پس ضمیر it میان دو جزء می‌آید (Put it on)، اما depend on جدانشدنی است پس ضمیر it بعد از حرف اضافه می‌آید (depend on it).",
      fullSentenceEn: "Put it on and depend on it.",
    },
    {
      id: "g11-2-2-sc1-c2",
      difficulty: "hard",
      format: "mcq",
      origin: "supplementary",
      promptEn: "Choose the correct sentence for looking up new words and getting on the bus:",
      promptFa: "تثبیت ۲ (دوگانگی look up + فعل جدانشدنی get on خط ۷۵۸): جملهٔ درست کدام است؟",
      cueHighlight: "look up [لغت] (جداشدنی → look them up) + get on (جدانشدنی → get on the bus)",
      options: [
        "Look them up in the dictionary, then get on the bus.",
        "Look up them in the dictionary, then get on the bus.",
        "Look them up in the dictionary, then get the bus on.",
        "Look they up in the dictionary, then get on it.",
      ],
      acceptedAnswers: ["Look them up in the dictionary, then get on the bus."],
      optionErrorMap: {
        1: "g11-2-2-pronoun-after-separable",
        2: "g11-2-2-split-inseparable",
        3: "g11-2-2-subject-pronoun-used",
      },
      correctReasonFa:
        "در معنای جست‌وجوی لغت، look up جداشدنی است (Look them up ✓ نه Look up them و نه Look they up) و get on جدانشدنی است (get on the bus ✓ نه get the bus on).",
      fullSentenceEn: "Look them up in the dictionary, then get on the bus.",
    },
  ],
};

/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ ۱ برای مبحث [g11-1-2] (`grade-11:g11-1-2`):
 * چهار کلید طلایی کنکوری منبع (خطوط ۲۱۱–۲۲۶، ۲۶۵–۲۸۷ و ۳۴۰–۳۵۰):
 * many + عبارات زمانی، a lot of در جملهٔ مثبت به‌جای much، only/just + a few/a little ↔ very + few/little، و any = «هر» + اسم مفرد.
 */

import type { SpecialCaseModule } from "../module-types";

export const G11_1_2_SC_GOLDEN_KEYS: SpecialCaseModule = {
  id: "g11-1-2-sc-four-golden-keys",
  titleFa: "مورد ویژه ۱: چهار کلید طلایی کنکوری (many years / a lot of در مثبت / only و very / any = «هر»)",
  sourceRefFa: "برگرفته از نکات صفحات ۲۵–۲۶ (خطوط ۲۱۱–۲۲۶، ۲۶۵–۲۸۷ و ۳۴۰–۳۵۰) در src/data/grade-11/grammar.ts",
  generalRuleFa:
    "در حالت عمومی، a lot of کمیت‌سنج مشترک است، much قبل از اسم غیرقابل‌شمارش می‌آید و any در جمله‌های منفی و سؤالی به کار می‌رود.",
  specialConditionFa:
    "چهار استثنای پرتست منبع: (۱) قبل از عبارات زمانی جمع (years / months / weeks / days) به‌جای a lot of فقط many می‌آید؛ (۲) در جملهٔ خبری مثبت به‌جای much تنها از a lot of / lots of استفاده می‌کنیم؛ (۳) با only / just حتماً a few / a little و با very حتماً few / little می‌آید؛ (۴) در جملهٔ مثبت، any به‌معنی «هر» فقط قبل از اسم مفرد قابل‌شمارش به کار می‌رود.",
  generalLabelFa: "کاربرد عمومی کمیت‌سنج‌ها:",
  specialLabelFa: "چهار کلید طلایی کنکوری کتاب:",
  comparisons: [
    {
      generalEn: "A lot of tourists visited our city. / I didn't have much money.",
      specialEn: "They have lived in Rasht for many years. / My brother usually drinks a lot of coffee at night.",
      noteFa: "مثال‌های رسمی خطوط ۲۱۱ و ۲۲۵ منبع: قبل از years فقط many (نه a lot of) و در جملهٔ مثبت a lot of coffee (نه much coffee).",
      origin: "textbook",
    },
    {
      generalEn: "There aren't any tigers at this zoo.",
      specialEn: "We have only a little rice. / He has very little time. / It is necessary for any member of the club to come on time.",
      noteFa: "مثال‌های رسمی خطوط ۲۷۳، ۲۸۶ و ۳۴۹ منبع: تقابل only a little ↔ very little و کاربرد any (= هر) قبل از اسم مفرد member در جملهٔ مثبت.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g11-1-2-sc1-diag",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "Fill the 4 golden keys: for ___ years | only ___ houses | very ___ time | for ___ member",
    promptFa: "تست تشخیص چهار کلید طلایی منبع: ترتیب دقیق کمیت‌سنج‌ها در هر ۴ عبارت بالا کدام است؟",
    cueHighlight: "years → many | only → a few | very → little | member (مفرد در مثبت) → any",
    options: [
      "many / a few / little / any",
      "a lot of / a few / little / any",
      "many / few / a little / any",
      "many / a few / a little / some",
    ],
    acceptedAnswers: ["many / a few / little / any"],
    optionErrorMap: {
      1: "g11-1-2-much-in-positive-or-a-lot-of-years",
      2: "g11-1-2-few-vs-a-few-and-only-very-mismatch",
      3: "g11-1-2-few-vs-a-few-and-only-very-mismatch",
    },
    correctReasonFa:
      "کلیدواژه‌ها هر ۴ جای‌خالی را قفل می‌کنند: years → many، only → a few، very → little (برای time غیرشمارشی)، و اسم مفرد قابل‌شمارش member در جملهٔ مثبت ← any («هر»).",
    fullSentenceEn: "for many years | only a few houses | very little time | for any member",
  },
  focusedHintFa:
    "هر جای‌خالی را با کلیدواژهٔ دقیق آن بسنجید: years ← فقط many (نه a lot of)، only ← حتماً a few / a little، very ← حتماً few / little، و اسم مفرد member در جملهٔ مثبت ← any («هر»).",
  consolidationItems: [
    {
      id: "g11-1-2-sc1-c1",
      difficulty: "hard",
      format: "mcq",
      origin: "supplementary",
      promptEn: "She works ___ and drinks ___ tea every day.",
      promptFa: "تثبیت ۱ (قید a lot در برابر a lot of در جملهٔ مثبت): کدام جفت درست است؟",
      cueHighlight: "بدون اسم → a lot | جملهٔ مثبت قبل از tea → a lot of (نه much)",
      options: ["a lot / a lot of", "a lot of / much", "a lot / much", "a lot of / a lot"],
      acceptedAnswers: ["a lot / a lot of"],
      optionErrorMap: {
        1: "g11-1-2-a-lot-before-noun-or-a-lot-of-without-noun",
        2: "g11-1-2-much-in-positive-or-a-lot-of-years",
        3: "g11-1-2-a-lot-before-noun-or-a-lot-of-without-noun",
      },
      correctReasonFa:
        "بعد از فعل works اسمی نیست پس قید a lot می‌آید؛ و در جملهٔ خبری مثبت قبل از اسم غیرقابل‌شمارش tea به‌جای much تنها از a lot of استفاده می‌کنیم.",
      fullSentenceEn: "She works a lot and drinks a lot of tea every day.",
    },
    {
      id: "g11-1-2-sc1-c2",
      difficulty: "medium",
      format: "mcq",
      origin: "supplementary",
      promptEn: "There is only ___ sugar left, so ___ student who wants tea can use it.",
      promptFa: "تثبیت ۲ (only + a little و any = «هر» قبل از اسم مفرد قابل‌شمارش):",
      cueHighlight: "only + a little (sugar) | any + student (مفرد در جملهٔ مثبت)",
      options: ["a little / any", "little / any", "a few / any", "a little / many"],
      acceptedAnswers: ["a little / any"],
      optionErrorMap: {
        1: "g11-1-2-few-vs-a-few-and-only-very-mismatch",
        2: "g11-1-2-countable-uncountable-quantifier-swap",
        3: "g11-1-2-countable-uncountable-quantifier-swap",
      },
      correctReasonFa:
        "با only و اسم غیرقابل‌شمارش sugar حتماً a little می‌آید و در جملهٔ مثبت قبل از اسم مفرد قابل‌شمارش student واژهٔ any به معنی «هر» درست است.",
      fullSentenceEn: "There is only a little sugar left, so any student who wants tea can use it.",
    },
  ],
};

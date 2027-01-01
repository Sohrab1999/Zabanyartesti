/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ ۱ برای مبحث [g11-2-1] (`grade-11:g11-2-1`):
 * الگوی `since + Simple Past clause` و الزام حفظ `for` در جملهٔ منفی حال کامل (خطوط ۶۸۶–۷۰۷ منبع).
 */

import type { SpecialCaseModule } from "../module-types";

export const G11_2_1_SPECIAL_CASE_SINCE: SpecialCaseModule = {
  id: "g11-2-1-sc-since-and-negative-for",
  titleFa: "مورد ویژه ۱: جملهٔ گذشتهٔ ساده پس از since و ممنوعیت حذف for در جملهٔ منفی",
  sourceRefFa: "برگرفته از نکات ۱ و ۳ صفحهٔ ۶۲ (خطوط ۶۸۶–۷۰۷) در src/data/grade-11/grammar.ts",
  generalRuleFa:
    "در زمان حال کامل، فعل با have/has + P.P. ساخته می‌شود و در جملهٔ خبری مثبت، حرف اضافهٔ for پیش از مدت‌زمان گاهی به‌صورت اختیاری قابل حذف است.",
  specialConditionFa:
    "دو استثنای کلیدی منبع: (۱) هرگاه پس از since یک جملهٔ کامل بیاید، زمان بندِ پس از since حتماً «گذشتهٔ ساده (V2)» است و بند پایه در زمان «حال کامل» می‌ماند؛ (۲) در جملهٔ منفی حال کامل، حذف حرف اضافهٔ for پیش از مدت‌زمان به‌هیچ‌وجه مجاز نیست.",
  generalLabelFa: "کاربرد عمومی since و for:",
  specialLabelFa: "دو استثنای کنکوری کتاب:",
  comparisons: [
    {
      generalEn: "She's cleaned the rooms since 8 a.m.",
      specialEn: "She has cleaned the rooms since she got up in the morning. (NOT: since she has got up)",
      noteFa: "مثال رسمی خطوط ۶۹۴–۶۹۵ منبع: وقتی بعد از since جمله می‌آید، زمان فعل آن جمله گذشتهٔ ساده است (got up).",
      origin: "textbook",
    },
    {
      generalEn: "Mr. Karimi has taught English (for) three years.",
      specialEn: "He hasn't cleaned his room for three weeks. (NOT: He hasn't cleaned his room three weeks.)",
      noteFa: "مثال رسمی خط ۷۰۶ منبع: حذف for فقط در جملهٔ مثبت مجاز است؛ در جملهٔ منفی حضور for الزامی است.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g11-2-1-sc1-diag",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the grammatically correct sentence with 'since':",
    promptFa: "تست تشخیص الگوی since + Simple Past (برگرفته از سند بالادستی): کدام جمله کاملاً درست است؟",
    cueHighlight: "بند اصلی (Present Perfect) + since + بند پیرو (Simple Past)",
    options: [
      "He has written three poems since he arrived.",
      "He has written three poems since he has arrived.",
      "He wrote three poems since he arrived.",
      "He has wrote three poems since he arrived.",
    ],
    acceptedAnswers: ["He has written three poems since he arrived."],
    optionErrorMap: {
      1: "g11-2-1-since-for-or-since-tense-confusion",
      2: "g11-2-1-since-for-or-since-tense-confusion",
      3: "g11-2-1-v2-or-base-instead-of-pp",
    },
    correctReasonFa:
      "بند قبل از since تداوم تا اکنون را نشان می‌دهد پس حال کامل (has written) است، و بند پس از since نقطهٔ شروع در گذشته را نشان می‌دهد پس گذشتهٔ ساده (arrived) می‌آید.",
    fullSentenceEn: "He has written three poems since he arrived.",
  },
  focusedHintFa:
    "جمله را از مرز since به دو بخش تقسیم کنید: پیش از since ← حال کامل (have/has + P.P.)؛ پس از since ← نقطهٔ شروع در گذشته یعنی گذشتهٔ ساده (V2). همچنین در جملات منفی، for را هرگز حذف نکنید.",
  consolidationItems: [
    {
      id: "g11-2-1-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "She ___ (live) in Tabriz since she moved here in 1398.",
      promptFa: "تثبیت ۱ (تبدیل دو جمله به جملهٔ مرکب با since): شکل درست فعل داخل پرانتز را بنویسید (شکل مخفف نیز مجاز است).",
      cueHighlight: "She + since she moved (گذشتهٔ ساده بعد از since) → has lived",
      acceptedAnswers: ["has lived", "'s lived"],
      itemErrorRules: [
        {
          errorCode: "g11-2-1-since-for-or-since-tense-confusion",
          exactWrong: ["lived"],
          pattern: /^lived$/i,
        },
        {
          errorCode: "g11-2-1-subject-have-has-mismatch",
          exactWrong: ["have lived", "'ve lived"],
          pattern: /^(?:have|'ve)\s+lived$/i,
        },
        {
          errorCode: "g11-2-1-v2-or-base-instead-of-pp",
          exactWrong: ["has live", "has living"],
          pattern: /^has\s+(?:live|living)$/i,
        },
      ],
      correctReasonFa:
        "چون پس از since جملهٔ گذشتهٔ ساده (she moved here in 1398) آمده و فاعل بند اصلی She است، بند اصلی باید حال کامل مفرد (has lived / 's lived) باشد.",
      fullSentenceEn: "She has lived in Tabriz since she moved here in 1398.",
    },
    {
      id: "g11-2-1-sc1-c2",
      difficulty: "hard",
      format: "mcq",
      origin: "textbook",
      promptEn: "Choose the completely correct negative Present Perfect sentence:",
      promptFa: "تثبیت ۲ (الزام حفظ for در منفی + قید yet برگرفته از خط ۶۷ درس ۲): کدام جملهٔ منفی کاملاً درست است؟",
      cueHighlight: "منفی حال کامل → حفظ for پیش از five years + شکل سوم seen + yet در انتها",
      options: [
        "I haven't seen him for five years, and I haven't decided yet.",
        "I haven't seen him five years, and I haven't decided yet.",
        "I haven't seen him since five years, and I haven't decided yet.",
        "I haven't saw him for five years, and I haven't decided already.",
      ],
      acceptedAnswers: ["I haven't seen him for five years, and I haven't decided yet."],
      optionErrorMap: {
        1: "g11-2-1-since-for-or-since-tense-confusion",
        2: "g11-2-1-since-for-or-since-tense-confusion",
        3: "g11-2-1-v2-or-base-instead-of-pp",
      },
      correctReasonFa:
        "در جملهٔ منفی حال کامل حذف for مجاز نیست (for five years ✓)، پیش از مدت‌زمان since نمی‌آید، بعد از haven't شکل سوم (seen) و در پایان منفی yet به کار می‌رود.",
      fullSentenceEn: "I haven't seen him for five years, and I haven't decided yet.",
    },
  ],
};

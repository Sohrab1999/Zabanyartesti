/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۱ برای مبحث [g12-2-1] (`grade-12:g12-2-1`):
 * دو دیوار ممنوعهٔ «that» (حرف اضافه + whom/which و کاما در جمله‌وارهٔ غیرمحدودکننده)،
 * کاربرد «what» بدون مرجع، «all / the only / superlatives + that» و ساختارهای «two of whom / one of which».
 */

import type { SpecialCaseModule } from "../module-types";

export const G12_2_1_SPECIAL_CASE_PREP_COMMA_WHAT: SpecialCaseModule = {
  id: "g12-2-1-sc-prep-comma-what",
  titleFa: "مورد ویژه ۱: دو دیوار ممنوعهٔ «that» (حرف اضافه و کاما)، ساختار «of whom/which» و «what» بدون مرجع",
  sourceRefFa: "کتاب جامع Vision Three — درس ۲ (`grammar.ts` خطوط ۱۲۳۷–۱۳۴۴)",
  generalRuleFa:
    "در جمله‌واره‌های موصولی محدودکنندهٔ معمولی (بدون حرف اضافهٔ چسبیده و بدون کاما)، «that» می‌تواند جایگزین who، whom و which شود (مانند The car that has a red roof).",
  specialConditionFa:
    "چهار قانون طلایی کنکور و نهایی: (۱) بلافاصله پس از حرف اضافه (to/in/with/for/of/...) هرگز who و that نمی‌آید و فقط «whom» (انسان) یا «which» (غیرانسان) مجاز است (از جمله two of whom / one of which)؛ (۲) پس از کاما (،) در جمله‌وارهٔ غیرمحدودکننده هرگز «that» به کار نمی‌رود؛ (۳) هرگاه پیش از جای خالی هیچ اسم مرجعی نباشد، برای بیان «آنچه / چیزی که» از «what» استفاده می‌کنیم؛ (۴) پس از صفات عالی (the tallest)، اعداد ترتیبی (the first) و واژگانی چون all / the only / everything، ضمیر «that» ترجیح دارد.",
  generalLabelFa: "کاربرد عمومی that در جمله‌وارهٔ محدودکنندهٔ ساده",
  specialLabelFa: "prep + whom/which | , who/which (بدون that) | what بدون مرجع | superlative + that",
  comparisons: [
    {
      generalEn: "The boy who/that you talked to is my brother.",
      specialEn: "The boy to whom you talked is my brother. | The music to which I listened was great.",
      noteFa: "خطوط ۱۲۶۰ و ۱۲۷۷ منبع: وقتی حرف اضافه پیش از ضمیر موصولی می‌آید، فقط whom (انسان) و which (غیرانسان) درست هستند.",
      origin: "textbook",
    },
    {
      generalEn: "The uncle who/that lives in Shiraz is a doctor.",
      specialEn: "My uncle, who lives in Shiraz, is a doctor. | He was usually late, which always annoyed his father.",
      noteFa: "خطوط ۱۲۶۴ و ۱۳۸۴ منبع: پس از کاما هرگز «that» نمی‌آید و برای اشاره به کل جملهٔ قبلی پس از کاما فقط «which» به کار می‌رود.",
      origin: "textbook",
    },
    {
      generalEn: "This is the thing which/that you need.",
      specialEn: "This is what you need. | He was the tallest man that I had ever seen. | Two of whom / One of which",
      noteFa: "خطوط ۱۲۹۲ تا ۱۳۳۵ منبع: «what» بدون مرجع می‌آید، پس از صفت عالی «that» ترجیح دارد و پس از of فقط whom/which مجاز است.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g12-2-1-sc1-diag",
    format: "mcq",
    difficulty: "hard",
    origin: "supplementary",
    promptFa: "کدام یک از جملات زیر از نظر گرامر استاندارد و کنکوری «نادرست (INCORRECT)» است؟",
    promptEn: "Which sentence is grammatically INCORRECT?",
    cueHighlight: "به دو دیوار ممنوعهٔ «that» (پس از کاما و پس از حرف اضافه) دقت کنید",
    options: [
      "My uncle, that lives in Shiraz, is a doctor.",
      "She has three brothers, two of whom live in Tabriz.",
      "He was late, which annoyed everyone.",
      "What you said was true.",
    ],
    acceptedAnswers: ["My uncle, that lives in Shiraz, is a doctor."],
    optionErrorMap: {
      1: "g12-2-1-that-after-comma",
      2: "g12-2-1-that-after-comma",
      3: "g12-2-1-that-after-comma",
    },
    correctReasonFa:
      "در گزینهٔ اول بلافاصله پس از کاما ضمیر «that» آمده که در جمله‌وارهٔ غیرمحدودکننده ممنوع است (باید «, who lives ...» باشد). سه گزینهٔ دیگر کاملاً صحیح‌اند.",
    fullSentenceEn: "My uncle, who lives in Shiraz, is a doctor.",
  },
  focusedHintFa:
    "سه چک سریع: (۱) بعد از حرف اضافه (to / of / with / for / in) فقط whom یا which؛ (۲) بعد از کاما (،) هرگز that نیاور؛ (۳) بدون اسم مرجع ← what (= the thing which).",
  consolidationItems: [
    {
      id: "g12-2-1-sc1-c1",
      format: "fill-blank",
      difficulty: "medium",
      origin: "textbook",
      promptFa: "تثبیت ۱ (خط ۱۲۷۷ منبع — بلافاصله پس از حرف اضافه برای مرجع غیرانسان «The music»):",
      promptEn: "The music to ___ I listened was great.",
      cueHighlight: "مرجع غیرانسان (music) + حرف اضافهٔ چسبیده (to) ← فقط which",
      acceptedAnswers: ["which"],
      itemErrorRules: [
        { errorCode: "g12-2-1-prep-with-who-or-that", exactWrong: ["that", "who", "whom", "what"], pattern: /^(?:that|who|whom|what)$/i },
      ],
      correctReasonFa:
        "چون بلافاصله پیش از جای خالی حرف اضافهٔ «to» آمده و مرجع غیرانسان (music) است، «that» ممنوع بوده و فقط «which» درست است.",
      fullSentenceEn: "The music to which I listened was great.",
    },
    {
      id: "g12-2-1-sc1-c2",
      format: "fill-blank",
      difficulty: "medium",
      origin: "textbook",
      promptFa: "تثبیت ۲ (ساختار کمیت‌نما + of برای مرجع غیرانسان «three books» از خط ۱۳۳۴ منبع):",
      promptEn: "I read three books last week, one of ___ I really enjoyed.",
      cueHighlight: "مرجع غیرانسان (books) + حرف اضافهٔ of (one of ___) ← which",
      acceptedAnswers: ["which"],
      itemErrorRules: [
        { errorCode: "g12-2-1-prep-with-who-or-that", exactWrong: ["that", "whom", "who", "them"], pattern: /^(?:that|whom|who|them)$/i },
      ],
      correctReasonFa:
        "پس از ساختار «one of / some of / many of» برای اشیا فقط «which» (و برای انسان فقط «whom») به کار می‌رود.",
      fullSentenceEn: "I read three books last week, one of which I really enjoyed.",
    },
    {
      id: "g12-2-1-sc1-c3",
      format: "mcq",
      difficulty: "hard",
      origin: "textbook",
      promptFa: "تثبیت ۳ (ترکیب دو نکتهٔ کنکوری: «what» بدون مرجع در خط ۱۳۰۵ + «, which» ارجاع به کل جمله در خط ۱۳۸۴):",
      promptEn: "(a) ___ is useful is the best. / (b) He was usually late, ___ always annoyed his father.",
      cueHighlight: "(a) آغاز جمله بدون مرجع ← What | (b) پس از کاما با ارجاع به کل جملهٔ قبلی ← which",
      options: ["What / which", "That / that", "Which / that", "What / that"],
      acceptedAnswers: ["What / which"],
      optionErrorMap: {
        1: "g12-2-1-that-after-comma",
        2: "g12-2-1-that-after-comma",
        3: "g12-2-1-that-after-comma",
      },
      correctReasonFa:
        "در جملهٔ (a) هیچ اسم مرجعی پیش از جای خالی نیست پس «What» (= چیزی که) می‌آید؛ در جملهٔ (b) پس از کاما برای اشاره به کل جملهٔ قبلی فقط «which» درست است.",
      fullSentenceEn: "What is useful is the best. / He was usually late, which always annoyed his father.",
    },
  ],
};

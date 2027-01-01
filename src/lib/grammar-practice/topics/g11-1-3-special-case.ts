/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه برای مبحث [g11-1-3] (`grade-11:g11-1-3`):
 * تقابل اعداد دقیق مفرد (`three hundred / eight thousand`) با مفاهیم کلی (`hundreds of / thousands of`)
 * و کاربرد `How many` پیش از واحد شمارش جمع (`How many cups of coffee`).
 * برگرفته از خطوط ۴۲۶–۴۵۶ و ۵۴۵ در `src/data/grade-11/grammar.ts`.
 */

import type { SpecialCaseModule } from "../module-types";

export const G11_1_3_SPECIAL_CASE: SpecialCaseModule = {
  id: "g11-1-3-sc-hundreds-and-measure-how-many",
  titleFa: "مورد ویژه: تقابل three hundred ↔ hundreds of و کاربرد How many پیش از واحد شمارش جمع",
  sourceRefFa: "برگرفته از نکات ۳، ۵ و ۶ (خطوط ۴۲۶–۴۵۶) و مثال `How many cups of coffee` (خط ۵۴۵) در src/data/grade-11/grammar.ts",
  generalRuleFa:
    "در قاعدهٔ عمومی، پس از اعداد ۲ به بالا اسم جمع می‌آید (twelve books) و برای پرسش مقدار اسم‌های غیرقابل‌شمارش و مایعات از How much استفاده می‌شود (How much coffee...?).",
  specialConditionFa:
    "دو شرط ویژه و پرتکرار کنکوری: (۱) واژه‌های hundred / thousand / million / billion بعد از عدد دقیق همیشه «مفرد و بدون of» می‌مانند (three hundred horses, eight thousand dollars)، اما در بیان مفهوم کلی بدون عدد دقیق جمع بسته شده و حرف اضافهٔ of می‌گیرند (hundreds of students, thousands of books)؛ (۲) هرگاه بلافاصله پس از کلمهٔ پرسشی یک واحد شمارش جمع مانند cups of coffee یا bottles of milk قرار گیرد، به‌جای How much حتماً از How many استفاده می‌شود.",
  generalLabelFa: "کاربرد عدد دقیق (مفرد، بدون of) / پرسش مقدار خام:",
  specialLabelFa: "مفهوم کلی (جمع + of) / پرسش با واحد شمارش جمع:",
  comparisons: [
    {
      generalEn: "eight thousand dollars",
      specialEn: "thousands of books",
      noteFa: "مقایسهٔ عینی خطوط ۴۳۳ و ۴۵۰ منبع: پس از عدد دقیق eight واژهٔ thousand مفرد است؛ در مفهوم کلی بدون عدد دقیق thousands of می‌آید.",
      origin: "textbook",
    },
    {
      generalEn: "How much coffee do you drink?",
      specialEn: "How many cups of coffee do you drink for breakfast?",
      noteFa: "مقایسهٔ عینی خط ۵۴۵ منبع: واحد اندازه‌گیری جمع (cups) اسم قابل‌شمارش جمع محسوب می‌شود و با How many می‌آید.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g11-1-3-sc-diag",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "There are ___ students in the hall, and how ___ bottles of milk did you buy?",
    promptFa: "تشخیص هم‌زمان عدد دقیق (two + hundred) و پرسش با واحد شمارش جمع (bottles of milk):",
    cueHighlight: "two + hundred (مفرد، بدون of) | how many + bottles (جمع)",
    options: [
      "two hundred / many",
      "two hundreds / many",
      "two hundreds of / much",
      "two hundred / much",
    ],
    acceptedAnswers: ["two hundred / many"],
    optionErrorMap: {
      1: "g11-1-3-pluralizing-exact-hundred-thousand",
      2: "g11-1-3-pluralizing-exact-hundred-thousand",
      3: "g11-1-3-how-much-before-measure-unit",
    },
    correctReasonFa:
      "پس از عدد دقیق two، واژهٔ hundred مفرد و بدون of می‌ماند (two hundred)؛ و چون بلافاصله بعد از how واحد شمارش جمع bottles آمده است، many درست است.",
    fullSentenceEn: "There are two hundred students in the hall, and how many bottles of milk did you buy?",
  },
  focusedHintFa:
    "عدد دقیق two نشان می‌دهد که hundred باید مفرد و بدون -s و بدون of باشد (two hundred)؛ در بخش دوم هم به کلمهٔ بلافاصله بعد از جای‌خالی (bottles — واحد شمارش جمع) نگاه کنید تا How many انتخاب شود.",
  consolidationItems: [
    {
      id: "g11-1-3-sc-c1",
      difficulty: "hard",
      format: "fill-blank",
      origin: "textbook",
      promptEn: "Write in words: 235 cities → ___",
      promptFa: "تثبیت ۱ (برگرفته از نکتهٔ ۶ خط ۴۵۶ منبع — حساس به خط‌تیره): عبارت «235 cities» را با حروف انگلیسی بنویسید.",
      cueHighlight: "hundred مفرد (بدون -s) + خط‌تیره فقط بین thirty و five (بدون خط‌تیره قبل از cities)",
      acceptedAnswers: ["two hundred thirty-five cities"],
      itemErrorRules: [
        {
          errorCode: "g11-1-3-pluralizing-exact-hundred-thousand",
          exactWrong: ["two hundreds thirty-five cities", "two hundreds thirty five cities"],
          pattern: /\btwo\s+hundreds\b/i,
        },
        {
          errorCode: "g11-1-3-wrong-hyphen-or-determiner-between-number-and-noun",
          exactWrong: [
            "two hundred thirty five cities",
            "two-hundred thirty-five cities",
            "two hundred thirty-five-cities",
            "two-hundred-thirty-five cities",
            "two-hundred-thirty-five-cities",
            "two hundred thirty-five city",
          ],
          pattern: /\b(?:two-hundred|thirty\s+five|thirty-five-cities)\b/i,
        },
      ],
      correctReasonFa:
        "در «two hundred thirty-five cities»، کلمهٔ hundred بعد از عدد دقیق مفرد می‌ماند، خط‌تیره فقط بین دهگان و یکان (thirty-five) قرار می‌گیرد و میان یکان و اسم cities خط‌تیره نیست.",
      fullSentenceEn: "two hundred thirty-five cities",
    },
    {
      id: "g11-1-3-sc-c2",
      difficulty: "medium",
      format: "mcq",
      origin: "textbook",
      promptEn: "___ of birds fly south in autumn.",
      promptFa: "تثبیت ۲ (برگرفته از نکتهٔ ۵ خط ۴۵۰ منبع): با وجود حرف اضافهٔ of و بیان مفهوم کلی کدام گزینه درست است؟",
      cueHighlight: "مفهوم کلی + of → Thousands (جمع + of)",
      options: ["Thousands", "Thousand", "A thousand", "Two thousands"],
      acceptedAnswers: ["Thousands"],
      optionErrorMap: {
        1: "g11-1-3-pluralizing-exact-hundred-thousand",
        2: "g11-1-3-pluralizing-exact-hundred-thousand",
        3: "g11-1-3-pluralizing-exact-hundred-thousand",
      },
      correctReasonFa:
        "برای بیان مفهوم کلی «هزاران پرنده» همراه با حرف اضافهٔ of، واژهٔ thousand بدون عدد دقیق به صورت جمع (Thousands of birds) به کار می‌رود.",
      fullSentenceEn: "Thousands of birds fly south in autumn.",
    },
  ],
};

/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [colloc-g-2]:
 * تقابل صفت heavy برای بارش (rain / snow) در برابر strong برای باد (wind).
 * هم‌راستا با هم‌آیندی‌های کتاب درسی g12-1-3 و اصل حفظ بسته (Chunk).
 */

import type { SpecialCaseModule } from "../types";

export const COLLOC_G_2_SPECIAL_CASE: SpecialCaseModule = {
  id: "colloc-g-2-sc-heavy-rain-vs-strong-wind",
  titleFa: "مورد ویژه: باران و برف با heavy در برابر باد با strong",
  sourceRefFa: "بستهٔ سنتزشدهٔ کالوکیشن‌ها (نکتهٔ تقابلی تکمیلی هم‌راستا با g12-1-3)",
  generalRuleFa:
    "برای توصیف شدت یک اسم در انگلیسی از صفت ثابتِ همان اسم استفاده می‌کنیم، نه ترجمهٔ لفظی فارسی (مثل «باران شدید» یا «باد شدید»).",
  specialConditionFa:
    "شرط ویژه (تکمیلی): دو پدیدهٔ جوی نزدیک به هم لزوماً صفت یکسانی نمی‌گیرند؛ باران و برف (بارش) با heavy می‌آیند (heavy rain / heavy snow)، اما باد با strong هم‌نشین است (strong wind).",
  generalLabelFa: "بارش (باران / برف) و ترافیک:",
  specialLabelFa: "باد (جریان هوا):",
  comparisons: [
    {
      generalEn: "heavy rain / heavy snow",
      specialEn: "strong wind",
      noteFa: "در فارسی هر سه با «شدید / سنگین» ترجمه می‌شوند، اما در انگلیسی rain و snow صفت heavy و wind صفت strong می‌گیرد.",
      origin: "supplementary",
    },
    {
      generalEn: "NOT strong rain / NOT big traffic",
      specialEn: "NOT heavy wind",
      noteFa: "جابه‌جا کردن heavy و strong روی rain و wind یکی از خطاهای کلاسیک امتحانی است.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "colloc-g-2-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the sentence where BOTH weather collocations are natural:",
    promptFa: "کدام گزینه هر دو ترکیب آب‌وهوایی را کاملاً طبیعی و درست به کار برده است؟",
    cueHighlight: "rain → heavy | wind → strong",
    options: [
      "The flight was delayed because of heavy rain and strong wind.",
      "The flight was delayed because of strong rain and heavy wind.",
      "The flight was delayed because of big rain and strong wind.",
      "The flight was delayed because of heavy rain and heavy wind.",
    ],
    acceptedAnswers: ["The flight was delayed because of heavy rain and strong wind."],
    optionErrorMap: {
      1: "colloc-g-2-adj-noun-literal-swap",
      2: "colloc-g-2-adj-noun-literal-swap",
      3: "colloc-g-2-adj-noun-literal-swap",
    },
    correctReasonFa: "ترکیب استاندارد باران و باد به‌ترتیب heavy rain و strong wind است.",
    fullSentenceEn: "The flight was delayed because of heavy rain and strong wind.",
  },
  focusedHintFa:
    "تست سریع: باران و برف (می‌بارند) → heavy | باد (می‌وزد) → strong. هر دو را با هم به‌صورت heavy rain and strong wind حفظ کن!",
  consolidationItems: [
    {
      id: "colloc-g-2-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Drivers should be careful during ___ rain and ___ wind.",
      promptFa: "تثبیت ۱: جای خالی‌های rain و wind را به‌ترتیب با heavy و strong (با کاما) پر کنید:",
      cueHighlight: "rain → heavy | wind → strong",
      acceptedAnswers: ["heavy, strong"],
      itemErrorRules: [
        { errorCode: "colloc-g-2-adj-noun-literal-swap", exactWrong: ["strong, heavy", "strong, strong", "heavy, heavy"], pattern: /^(?:strong\s*,\s*heavy|strong\s*,\s*strong|heavy\s*,\s*heavy|big\s*,)/i },
      ],
      correctReasonFa: "باران با heavy (heavy rain) و باد با strong (strong wind) هم‌نشین است.",
      fullSentenceEn: "Drivers should be careful during heavy rain and strong wind.",
    },
    {
      id: "colloc-g-2-sc1-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "The weather forecast warned of ___ snow tomorrow morning.",
      promptFa: "تثبیت ۲: صفت هم‌نشین مناسب برای snow را بنویسید:",
      cueHighlight: "snow (بارش) → heavy",
      acceptedAnswers: ["heavy"],
      itemErrorRules: [
        { errorCode: "colloc-g-2-adj-noun-literal-swap", exactWrong: ["strong", "big", "hard"], pattern: /^(?:strong|big|hard|large)$/i },
      ],
      correctReasonFa: "مثل rain، برف نیز جزء بارش‌هاست و با صفت heavy می‌آید: heavy snow.",
      fullSentenceEn: "The weather forecast warned of heavy snow tomorrow morning.",
    },
  ],
};

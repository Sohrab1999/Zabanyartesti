/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث `[g7-7-1]` (صفحه ۹۵ جزوه، خطوط ۷۴۳–۷۵۱):
 * عبور از دقیقهٔ ۳۰ (تبدیل past به to، تفریق دقیقه از ۶۰ و افزایش ۱ ساعت) و کاربرد quarter/half.
 */

import type { SpecialCaseModule } from "../types";

export const G7_7_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "g7-7-1-sc-past-to-crossover-and-quarter-half",
  titleFa: "مورد ویژه: عبور از دقیقهٔ ۳۰ (تبدیل past به to و h+1) و کاربرد quarter و half",
  sourceRefFa: "کتاب پایه هفتم (Prospect 1 — درس ۷، صفحه ۹۵: روش past و to + نکتهٔ صفحه ساعت)",
  generalRuleFa:
    "در نیم‌ساعت اول (دقیقهٔ ۱ تا ۳۰) همیشه ابتدا دقیقه، سپس کلمهٔ past و در پایان ساعت فعلی می‌آید (مانند ساعت ۱۰:۱۰: It's ten past ten.).",
  specialConditionFa:
    "به محض عبور از دقیقهٔ ۳۰ (دقیقهٔ ۳۱ تا ۵۹)، سه تغییر هم‌زمان رخ می‌دهد: کلمهٔ ربط به to تبدیل می‌شود، دقیقه از ۶۰ کم می‌شود (60 - m) و ساعت یک واحد افزایش می‌یابد (h + 1). همچنین برای ۱۵ دقیقه از quarter (یا a quarter) و برای ۳۰ دقیقه فقط با past از half استفاده می‌کنیم.",
  generalLabelFa: "نیم‌ساعت اول (دقیقه + past + ساعت فعلی):",
  specialLabelFa: "نیم‌ساعت دوم ((60 - دقیقه) + to + (ساعت + 1)):",
  comparisons: [
    {
      generalEn: "10:10 -> It's ten past ten.",
      specialEn: "10:50 -> It's ten to eleven.",
      noteFa: "در ۱۰:۵۰ دقیقه ۵۰ به ۱۰ مانده به یازده تبدیل می‌شود (60-50=10 و 10+1=11).",
      origin: "textbook",
    },
    {
      generalEn: "2:15 -> It's quarter past two.",
      specialEn: "7:45 -> It's quarter to eight.",
      noteFa: "برای ۱۵ دقیقه گذشته quarter past two و برای ۱۵ دقیقه مانده به ۸ از quarter to eight (یا a quarter to eight) استفاده می‌کنیم.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g7-7-1-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "What time is 6:50 using the past / to method?",
    promptFa: "ساعت 6:50 به روش اول (past / to) کدام گزینه است؟ (تست مستقیم درس ۷)",
    cueHighlight: "۵۰ دقیقه > ۳۰ ← 60 - 50 = 10 دقیقه به ساعت بعدی (6 + 1 = 7)",
    options: [
      "It's ten to seven.",
      "It's ten to six.",
      "It's fifty to seven.",
      "It's seven to ten.",
    ],
    acceptedAnswers: ["It's ten to seven."],
    optionErrorMap: {
      1: "g7-7-1-hour-not-incremented-with-to",
      2: "g7-7-1-minute-not-subtracted-with-to",
      3: "g7-7-1-reversed-order-in-past-to",
    },
    correctReasonFa: "۵۰ دقیقه در نیم‌ساعت دوم است: ۶۰ منهای ۵۰ برابر ۱۰ می‌شود و به ساعت بعدی (۷) می‌رسیم ← It's ten to seven.",
    fullSentenceEn: "It's ten to seven.",
  },
  focusedHintFa:
    "عدد ۵۰ در نیم‌ساعت دوم است: ابتدا 60 - 50 = 10 دقیقه می‌گیریم و سپس به ساعت بعدی یعنی 6 + 1 = 7 اشاره می‌کنیم ← It's ten to seven.",
  consolidationItems: [
    {
      id: "g7-7-1-sc1-c1",
      difficulty: "hard",
      format: "fill-blank",
      origin: "textbook",
      promptEn: "7:45 (past / to) -> ___",
      promptFa: "ساعت 7:45 را به روش اول (past / to) بنویسید (هر دو صورت quarter و a quarter پذیرفته است):",
      cueHighlight: "۴۵ دقیقه > ۳۰ ← 60 - 45 = 15 (quarter) به ساعت بعدی (7 + 1 = 8)",
      acceptedAnswers: [
        "It's quarter to eight.",
        "It's quarter to eight",
        "It's a quarter to eight.",
        "It's a quarter to eight",
        "quarter to eight",
        "a quarter to eight",
      ],
      itemErrorRules: [
        {
          errorCode: "g7-7-1-hour-not-incremented-with-to",
          exactWrong: ["quarter to seven", "a quarter to seven", "It's quarter to seven.", "It's a quarter to seven."],
          pattern: /\bquarter\s+to\s+seven\b/i,
        },
        {
          errorCode: "g7-7-1-minute-not-subtracted-with-to",
          exactWrong: ["forty-five to eight", "forty five to eight", "It's forty-five to eight."],
          pattern: /\bforty[-\s]?five\s+to\b/i,
        },
        {
          errorCode: "g7-7-1-reversed-order-in-past-to",
          exactWrong: ["eight to quarter", "It's eight to quarter."],
          pattern: /\beight\s+to\s+(?:a\s+)?quarter\b/i,
        },
      ],
      correctReasonFa: "برای ساعت 7:45 پانزده دقیقه (quarter) به ساعت بعدی (eight) مانده است: It's quarter to eight. (یا It's a quarter to eight.).",
      fullSentenceEn: "It's a quarter to eight.",
    },
    {
      id: "g7-7-1-sc1-c2",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "7:45 (direct method) -> ___",
      promptFa: "همان ساعت 7:45 را این بار به روش دوم (خواندن مستقیم ارقام، بدون o'clock) بنویسید:",
      cueHighlight: "ساعت + دقیقه به ترتیب: seven forty-five",
      acceptedAnswers: [
        "It's seven forty-five.",
        "It's seven forty-five",
        "It's seven forty five.",
        "It's seven forty five",
        "seven forty-five",
        "seven forty five",
      ],
      itemErrorRules: [
        {
          errorCode: "g7-7-1-mixing-two-methods",
          exactWrong: ["It's seven forty-five o'clock.", "seven forty-five o'clock", "seven forty five o'clock"],
          pattern: /\bo'?clock\b/i,
        },
        {
          errorCode: "g7-7-1-reversed-order-in-past-to",
          exactWrong: ["forty-five seven", "forty five seven"],
          pattern: /^it'?s?\s*forty[-\s]?five\s+seven|^forty[-\s]?five\s+seven/i,
        },
      ],
      correctReasonFa: "در روش دوم فقط ارقام ساعت و دقیقه به ترتیب خوانده می‌شوند و هرگز o'clock نمی‌آوریم: It's seven forty-five.",
      fullSentenceEn: "It's seven forty-five.",
    },
  ],
};

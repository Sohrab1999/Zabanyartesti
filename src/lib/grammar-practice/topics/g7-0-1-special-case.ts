/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث `[g7-0-1]` — الفبای انگلیسی (پایه هفتم، درس ۰).
 * محور کاربردی مبتنی بر متن منبع: بزرگ‌نویسی اسامی خاص حتی در میانه یا انتهای جمله.
 */

import type { SpecialCaseModule } from "../types";

export const G7_0_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "g7-0-1-sc-proper-noun-mid-sentence",
  titleFa: "مورد ویژه: بزرگ‌نویسی اسامی خاص حتی در میانهٔ جمله",
  sourceRefFa: "کتاب پایه هفتم (Prospect 1 — صفحات ۵ تا ۸، بخش قاعدهٔ بزرگ‌نویسی)",
  generalRuleFa:
    "در میانه و انتهای جملهٔ انگلیسی، واژه‌های معمولی (اسم‌های عام مانند boy، book یا language) با حروف کوچک (Small Letters) نوشته می‌شوند.",
  specialConditionFa:
    "اگر واژه‌ای نام یک شخص، شهر، کشور، قاره، زبان یا ماه باشد (اسم خاص)، حتی در میانه یا انتهای جمله نیز باید با حرف بزرگ (Capital Letter) شروع شود.",
  generalLabelFa: "اسم عام در میانهٔ جمله (کوچک):",
  specialLabelFa: "اسم خاص در میانهٔ جمله (بزرگ):",
  comparisons: [
    {
      generalEn: "He is a boy.",
      specialEn: "He is Ali from Iran.",
      noteFa: "واژهٔ «boy» اسم عام است و کوچک می‌ماند، اما «Ali» (نام شخص) و «Iran» (نام کشور) در وسط جمله نیز با حرف بزرگ آغاز می‌شوند.",
      origin: "textbook",
    },
    {
      generalEn: "We study a language every month.",
      specialEn: "We speak Persian in Mehr.",
      noteFa: "«language» و «month» اسم عام هستند (کوچک)، ولی «Persian» (نام زبان) و «Mehr» (نام ماه) اسم خاص‌اند و باید بزرگ شروع شوند.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g7-0-1-sc1-diag",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    caseSensitive: true,
    promptEn: "I live in ___.",
    promptFa: "شکل درست نام کشور را در میانهٔ جمله انتخاب کنید:",
    cueHighlight: "نام کشورها حتی در انتهای جمله نیز با حرف بزرگ شروع می‌شوند",
    options: ["Iran", "iran"],
    acceptedAnswers: ["Iran"],
    optionErrorMap: {
      1: "g7-0-1-lowercase-proper-noun",
    },
    correctReasonFa:
      "«Iran» نام کشور (اسم خاص) است؛ بنابراین حتی در انتهای جمله باید با حرف بزرگ I نوشته شود.",
    fullSentenceEn: "I live in Iran.",
  },
  focusedHintFa:
    "این واژه نام یک کشور است؛ به یاد داشته باش که نام کشورها، شهرها، قاره‌ها، انسان‌ها، زبان‌ها و ماه‌ها حتی در میانه یا انتهای جمله همیشه با حرف بزرگ شروع می‌شوند.",
  consolidationItems: [
    {
      id: "g7-0-1-sc1-c1",
      difficulty: "medium",
      format: "mcq",
      origin: "supplementary",
      caseSensitive: true,
      promptEn: "She speaks ___ in ___.",
      promptFa: "شکل درست نام زبان و نام شهر را در میانه و انتهای جمله انتخاب کنید:",
      cueHighlight: "هم نام زبان (Persian) و هم نام شهر (Tehran) اسم خاص هستند",
      options: [
        "Persian / Tehran",
        "persian / tehran",
        "Persian / tehran",
        "persian / Tehran",
      ],
      acceptedAnswers: ["Persian / Tehran"],
      optionErrorMap: {
        1: "g7-0-1-lowercase-proper-noun",
        2: "g7-0-1-lowercase-proper-noun",
        3: "g7-0-1-lowercase-proper-noun",
      },
      correctReasonFa:
        "هم «Persian» (نام زبان) و هم «Tehran» (نام شهر) اسم خاص‌اند و هر دو باید با حرف بزرگ شروع شوند.",
      fullSentenceEn: "She speaks Persian in Tehran.",
    },
    {
      id: "g7-0-1-sc1-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      caseSensitive: true,
      promptEn: "My birthday is in ___. (mehr)",
      promptFa: "نام ماه داخل پرانتز را با رعایت قاعدهٔ بزرگ‌نویسی در جای خالی بنویسید:",
      cueHighlight: "نام ماه‌ها در انگلیسی همیشه با حرف بزرگ آغاز می‌شود (Mehr)",
      acceptedAnswers: ["Mehr"],
      itemErrorRules: [
        { errorCode: "g7-0-1-lowercase-proper-noun", exactWrong: ["mehr"], pattern: /^mehr$/ },
        { errorCode: "g7-0-1-case-pair-confusion", exactWrong: ["MEHR"], pattern: /^MEHR$/ },
      ],
      correctReasonFa:
        "«Mehr» نام ماه است و در هر جای جمله که بیاید باید با حرف بزرگ M نوشته شود.",
      fullSentenceEn: "My birthday is in Mehr.",
    },
  ],
};

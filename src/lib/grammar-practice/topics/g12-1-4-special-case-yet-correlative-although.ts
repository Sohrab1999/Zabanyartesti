/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۲ برای مبحث [g12-1-4] (`grade-12:g12-1-4`):
 * تمایز `yet` (تضاد غیرمنتظره) از `but` (تضاد معمولی)، ۶ حرف ربط جفتی (`Correlative Conjunctions`)،
 * قاعدهٔ `although / though / even though` بدون `but` و قاعدهٔ استاندارد کاما در دو بند مستقل.
 */

import type { SpecialCaseModule } from "../module-types";

export const G12_1_4_SPECIAL_CASE_YET_CORRELATIVE_ALTHOUGH: SpecialCaseModule = {
  id: "g12-1-4-sc-yet-correlative-although",
  titleFa: "مورد ویژه ۲: تضاد غیرمنتظرهٔ «yet»، ۶ جفت ربطی، «although» بدون «but» و قاعدهٔ کاما",
  sourceRefFa: "کتاب جامع Vision Three — درس ۱ (`grammar.ts` خطوط ۹۳۳، ۱۰۱۰–۱۰۵۱)",
  generalRuleFa:
    "در نگارش جملات مرکب، «but» تضاد معمولی را بیان می‌کند و هنگام اتصال دو جملهٔ کامل (هر دو دارای فاعل و فعل)، پیش از حروف ربط FANBOYS یک کاما قرار می‌گیرد (اما اگر فاعل دوم حذف شود، در نگارش استاندارد معمولاً کاما حذف می‌شود؛ هرچند در نمونهٔ چاپی خط ۹۳۳ کتاب کاما آمده است).",
  specialConditionFa:
    "سه ساختار کلیدی ویژه در نگارش پایه دوازدهم: (۱) «yet» هم‌معنای «اما با این حال / با وجود این» بوده و تضاد غیرمنتظره را نشان می‌دهد (He's ninety-two, yet he still swims regularly — توجه به املای صحیح ninety-two)؛ (۲) ۶ حرف ربط جفتی باید با زوج دقیق خودشان بیایند (both...and، whether...or، either...or، neither...nor، not...but، not only...but also)؛ (۳) با «although / though / even though» هرگز نباید هم‌زمان «but» در همان جمله آورد.",
  generalLabelFa: "تضاد معمولی با , but و دو جملهٔ کامل با کاما پیش از FANBOYS",
  specialLabelFa: "تضاد غیرمنتظرهٔ , yet | ۶ جفت ربطی | although بدون but",
  comparisons: [
    {
      generalEn: "He likes coffee, but she prefers tea. (ordinary contrast)",
      specialEn: "He's ninety-two, yet he still swims regularly. (unexpected contrast)",
      noteFa: "خط ۱۰۱۴ منبع (با املای استاندارد ninety-two): در تضاد غیرمنتظره «yet» دقیق‌تر است؛ هرچند در جای‌خالی باز هر دو پاسخ yet و but پذیرفته می‌شوند.",
      origin: "textbook",
    },
    {
      generalEn: "I'll eat both the cheesecake and the hot chocolate.",
      specialEn: "I'll eat them both - not only the cheesecake, but also the hot chocolate.",
      noteFa: "خطوط ۱۰۴۲–۱۰۴۵ منبع: ۶ جفت ثابت ربطی (both...and، either...or، neither...nor، whether...or، not...but، not only...but also).",
      origin: "textbook",
    },
    {
      generalEn: "It was raining heavily, but we went to the stadium.",
      specialEn: "Although it was raining heavily, we went to the stadium. (NO 'but')",
      noteFa: "تکمیل توضیح خط ۱۰۵۰ منبع (مثال تکمیلی): در انگلیسی برعکس فارسی («اگرچه ... اما ...»)، پس از although / though / even though هرگز «but» نمی‌آوریم.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g12-1-4-sc2-diag",
    format: "mcq",
    difficulty: "hard",
    origin: "supplementary",
    promptFa: "جفت درست برای هر دو جملهٔ تضاد غیرمنتظره و «although» (بدون تداخل فارسیِ «اما») را انتخاب کنید:",
    promptEn: "(a) He's ninety-two, ___ he still swims regularly. / (b) Although it was raining heavily, ___ went to the stadium.",
    cueHighlight: "تضاد غیرمنتظره ← yet | با Although هرگز but نمی‌آید (فقط کاما + فاعل we)",
    options: [
      "yet / we",
      "yet / but we",
      "so / we",
      "for / but we",
    ],
    acceptedAnswers: ["yet / we"],
    optionErrorMap: {
      1: "g12-1-4-although-with-but",
      2: "g12-1-4-so-for-direction-swap",
      3: "g12-1-4-although-with-but",
    },
    correctReasonFa:
      "در جملهٔ (a) تضاد غیرمنتظره با «yet» بیان می‌شود و در جملهٔ (b) چون «Although» داریم، پس از کاما مستقیماً «we» می‌آید (بدون but).",
    fullSentenceEn: "He's ninety-two, yet he still swims regularly. / Although it was raining heavily, we went to the stadium.",
  },
  focusedHintFa:
    "سه چک سریع: (۱) اگر جمله با Although / Though / Even though شروع شد، «but» را خط بزن؛ (۲) جفت‌ها را حفظ کن: both...and، either...or، neither...nor، whether...or، not only...but also؛ (۳) «yet» نشانهٔ تضاد غیرمنتظره است.",
  consolidationItems: [
    {
      id: "g12-1-4-sc2-c1",
      format: "fill-blank",
      difficulty: "medium",
      origin: "textbook",
      promptFa: "تثبیت ۱ (خط ۱۰۱۵ منبع — تضاد غیرمنتظره؛ هر دو پاسخ yet و but در جای‌خالی باز پذیرفته می‌شوند):",
      promptEn: "He's overweight, ___ he continues to eat lots of fast food.",
      cueHighlight: "تضاد غیرمنتظره ← yet (پاسخ but نیز در جای‌خالی باز درست است؛ اما so/for غلط‌اند)",
      acceptedAnswers: ["yet", "but"],
      itemErrorRules: [
        { errorCode: "g12-1-4-so-for-direction-swap", exactWrong: ["so", "for"], pattern: /^(?:so|for)$/i },
        { errorCode: "g12-1-4-comma-after-fanboys", exactWrong: ["yet,", "but,"], pattern: /^(?:yet|but),$/i },
      ],
      correctReasonFa:
        "خط ۱۰۱۵ منبع این جمله را نمونهٔ تضاد غیرمنتظره با «yet» آورده و در جای‌خالی باز هر دو پاسخ «yet» و «but» کاملاً صحیح پذیرفته می‌شوند.",
      fullSentenceEn: "He's overweight, yet he continues to eat lots of fast food.",
    },
    {
      id: "g12-1-4-sc2-c2",
      format: "fill-blank",
      difficulty: "medium",
      origin: "textbook",
      promptFa: "تثبیت ۲ (تکمیل جفت «not only ... but also» از خط ۱۰۴۴ منبع):",
      promptEn: "I'll eat them both - not only the cheesecake, ___ the hot chocolate.",
      cueHighlight: "جفت ثابت خط ۱۰۳۶ و ۱۰۴۴ منبع: not only ... but also",
      acceptedAnswers: ["but also"],
      itemErrorRules: [
        { errorCode: "g12-1-4-correlative-mismatch", exactWrong: ["and also", "and", "or also", "or"], pattern: /^(?:and\s+also|and|or\s+also|or)$/i },
      ],
      correctReasonFa:
        "در جفت‌های ربطی، بخش دومِ «not only» عبارت «but also» است (نه and also).",
      fullSentenceEn: "I'll eat them both - not only the cheesecake, but also the hot chocolate.",
    },
    {
      id: "g12-1-4-sc2-c3",
      format: "mcq",
      difficulty: "medium",
      origin: "textbook",
      promptFa: "تثبیت ۳ (ترکیب جفت «whether ... or» خط ۱۰۴۶ منبع و قاعدهٔ «although» بدون «but»):",
      promptEn: "(a) I didn't know whether you'd want the cheesecake ___ the hot chocolate. / (b) Even though she was tired, ___ finished her homework.",
      cueHighlight: "whether ... or | Even though ... , she ... (بدون but)",
      options: [
        "or / she",
        "and / she",
        "or / but she",
        "nor / but she",
      ],
      acceptedAnswers: ["or / she"],
      optionErrorMap: {
        1: "g12-1-4-correlative-mismatch",
        2: "g12-1-4-although-with-but",
        3: "g12-1-4-correlative-mismatch",
      },
      correctReasonFa:
        "زوج دقیق «whether» حرف ربط «or» است و در جملهٔ دارای «Even though» هرگز «but» به کار نمی‌رود.",
      fullSentenceEn: "I didn't know whether you'd want the cheesecake or the hot chocolate. / Even though she was tired, she finished her homework.",
    },
  ],
};

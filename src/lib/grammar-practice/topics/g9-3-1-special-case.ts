/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [g9-3-1] (صفحات ۵۷ تا ۵۹ کتاب پایه نهم):
 * املای دوگانهٔ y (worry -> worries در برابر play -> plays) و کاربرد برنامهٔ آینده (The bus leaves at half past four.).
 */

import type { SpecialCaseModule } from "../types";

export const G9_3_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "g9-3-1-sc-y-spelling-and-timetable",
  titleFa: "مورد ویژه: تقابل worry -> worries در برابر play -> plays و برنامهٔ زمان‌بندی‌شدهٔ آینده",
  sourceRefFa: "کتاب پایه نهم (Prospect 3 — درس ۳، صفحات ۵۷ تا ۵۹: جدول استثناهای سوم شخص و کاربرد چهارم)",
  generalRuleFa:
    "در قاعدهٔ عمومی، برای سوم شخص مفرد (he / she / it) در جملهٔ مثبت یک s به پایان فعل ساده اضافه می‌کنیم (مانند speak -> speaks).",
  specialConditionFa:
    "شرط ویژهٔ کتاب: (۱) اگر فعل به y بعد از حرف بی‌صدا ختم شود، y به ie تبدیل و سپس s اضافه می‌شود (worry -> worries)، اما اگر قبل از y حرف صدادار باشد y تغییر نمی‌کند (play -> plays)؛ (۲) همچنین از زمان حال ساده می‌توان برای برنامه‌های آیندهٔ زمان‌بندی‌شده (مثل حرکت اتوبوس) نیز استفاده کرد.",
  generalLabelFa: "قاعدهٔ عمومی (افزودن s ساده / بی‌صدا + y):",
  specialLabelFa: "مورد ویژه (صدادار + y و برنامهٔ آیندهٔ زمان‌بندی‌شده):",
  comparisons: [
    {
      generalEn: "worry -> he worries (consonant + y)",
      specialEn: "play -> he plays (vowel + y, y stays)",
      noteFa: "قبل از y در worry حرف بی‌صدای r است (ies)، اما در play حرف صدادار a است (ys).",
      origin: "textbook",
    },
    {
      generalEn: "He plays football every Tuesday. (habit)",
      specialEn: "The bus leaves at half past four. (timetable)",
      noteFa: "زمان حال ساده هم عادت‌های تکراری و هم جدول زمانی قطعیِ آینده را نشان می‌دهد.",
      origin: "textbook",
    },
    {
      generalEn: "do -> he does / wash -> she washes",
      specialEn: "A forward tries to score goals for his team.",
      noteFa: "فعل try نیز مثل worry بی‌صدا + y دارد و در بیان واقعیت عمومی tries می‌شود.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g9-3-1-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Choose the correct third-person forms of \"worry\" and \"play\":",
    promptFa: "کدام گزینه شکل صحیح سوم شخص مفرد دو فعل worry و play است؟",
    cueHighlight: "به حرفِ درست قبل از y در هر دو فعل دقت کنید",
    options: [
      "he worries / he plays",
      "he worrys / he plaies",
      "he worries / he plaies",
      "he worrys / he plays",
    ],
    acceptedAnswers: ["he worries / he plays"],
    optionErrorMap: {
      1: "g9-3-1-changing-y-after-vowel",
      2: "g9-3-1-changing-y-after-vowel",
      3: "g9-3-1-changing-y-after-vowel",
    },
    correctReasonFa: "در worry قبل از y حرف بی‌صدا (r) آمده پس worries می‌شود، اما در play حرف صدادار (a) آمده پس plays می‌ماند.",
    fullSentenceEn: "He worries about the match, but he plays well.",
  },
  focusedHintFa:
    "کلید طلایی: بی‌صدا + y -> ies (worries, tries) | صدادار + y -> ys (plays) | برنامهٔ زمانی قطعی -> The bus leaves at half past four.",
  consolidationItems: [
    {
      id: "g9-3-1-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "textbook",
      promptEn: "A forward ___ (try) to score goals for his team.",
      promptFa: "تثبیت ۱ (واقعیت عمومی و بی‌صدا + y): شکل درست فعل try را بنویسید:",
      cueHighlight: "فاعل A forward مفرد است و قبل از y حرف بی‌صدای r آمده",
      acceptedAnswers: ["tries"],
      itemErrorRules: [
        { errorCode: "g9-3-1-changing-y-after-vowel", exactWrong: ["trys"], pattern: /\btrys\b/i },
        { errorCode: "g9-3-1-missing-third-person-s", exactWrong: ["try"], pattern: /^try$/i },
      ],
      correctReasonFa: "در فعل try قبل از y حرف بی‌صدا است؛ پس y به ies تبدیل می‌شود: tries.",
      fullSentenceEn: "A forward tries to score goals for his team.",
    },
    {
      id: "g9-3-1-sc1-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "textbook",
      promptEn: "The bus ___ (leave) at half past four.",
      promptFa: "تثبیت ۲ (برنامهٔ آیندهٔ زمان‌بندی‌شده): شکل درست فعل leave را بنویسید:",
      cueHighlight: "برای ساعت حرکت وسایل نقلیه از زمان حال ساده برای مفرد استفاده می‌کنیم",
      acceptedAnswers: ["leaves"],
      itemErrorRules: [
        { errorCode: "g9-3-1-missing-third-person-s", exactWrong: ["leave"], pattern: /^leave$/i },
      ],
      correctReasonFa: "برای برنامه‌های آیندهٔ زمان‌بندی‌شده با فاعل مفرد (The bus) از leaves استفاده می‌کنیم.",
      fullSentenceEn: "The bus leaves at half past four.",
    },
  ],
};

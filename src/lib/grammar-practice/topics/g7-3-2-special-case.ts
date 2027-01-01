/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث `[g7-3-2]` (صفحات ۶۱ و ۶۲ جزوه):
 * استثنای کسر 1/2 = one half (در برابر خطای one second) و خوانش تک‌رقمی اعشار (0.05 و 0.5).
 */

import type { SpecialCaseModule } from "../types";

export const G7_3_2_SPECIAL_CASE: SpecialCaseModule = {
  id: "g7-3-2-sc-half-and-decimal-digits",
  titleFa: "مورد ویژه: استثنای 1/2 (one half) و خوانش تک‌رقمی اعشار (0.05 و 0.5)",
  sourceRefFa: "کتاب پایه هفتم (Prospect 1 — درس ۳، صفحات ۶۱ و ۶۲: مثال 0.05 و جدول کسرها با 1/2 = one half)",
  generalRuleFa:
    "در کسرهای انگلیسی صورت را با عدد اصلی و مخرج را با عدد ترتیبی می‌خوانیم (مانند 1/3 = one third)؛ همچنین در اعداد اعشاری، ممیز با واژهٔ point خوانده می‌شود و هر رقم بعد از ممیز تک‌به‌تک خوانده می‌شود.",
  specialConditionFa:
    "دو نکتهٔ کلیدی را همیشه به خاطر بسپار: (۱) برای کسر 1/2 هرگز از عدد ترتیبی second استفاده نمی‌کنیم و به‌جای one second می‌گوییم one half؛ (۲) رقم‌های بعد از point هرگز به‌صورت عدد چندرقمی خوانده نمی‌شوند و صفر قبل از ممیز naught/zero و صفر بعد از ممیز zero یا oh خوانده می‌شود.",
  generalLabelFa: "الگوی عمومی کسر و اعشار:",
  specialLabelFa: "استثنای 1/2 و خوانش تک‌رقمی پس از point:",
  comparisons: [
    {
      generalEn: "1/3 = one third | 3/4 = three fourth(s)",
      specialEn: "1/2 = one half (NOT one second)",
      noteFa: "با اینکه مخرج ۲ در اعداد ترتیبی second است، در کسر 1/2 حتماً از واژهٔ half استفاده می‌کنیم.",
      origin: "textbook",
    },
    {
      generalEn: "0.05 = naught point zero five / point oh five",
      specialEn: "0.5 = zero point five (NOT zero point fifty)",
      noteFa: "در 0.05 صفر قبل از ممیز با naught و صفر بعد از ممیز با zero یا oh خوانده می‌شود؛ بعد از point فقط رقم‌های تکی می‌آیند.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g7-3-2-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Choose the correct English reading for the fraction 1/2 (یک‌دوم):",
    promptFa: "خوانش انگلیسی درست کسر 1/2 (یک‌دوم) مطابق جدول صفحه ۶۲ کتاب کدام است؟",
    cueHighlight: "استثنای مخرج ۲ در کسر: به‌جای second از half استفاده می‌کنیم",
    options: ["one half", "one second", "one two", "two one"],
    acceptedAnswers: ["one half"],
    optionErrorMap: {
      1: "g7-3-2-fraction-both-cardinal",
      2: "g7-3-2-fraction-both-cardinal",
      3: "g7-3-2-fraction-both-cardinal",
    },
    correctReasonFa: "برای کسر 1/2 در انگلیسی از استثنای one half استفاده می‌کنیم و هرگز one second یا one two نمی‌گوییم.",
    fullSentenceEn: "1/2 = one half",
  },
  focusedHintFa:
    "به مخرج کسر 1/2 دقت کن: اگرچه عدد ترتیبی ۲ برابر با second است، در کسرها برای نیمه و یک‌دوم همیشه واژهٔ half به کار می‌رود: one half.",
  consolidationItems: [
    {
      id: "g7-3-2-sc1-c1",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Write the decimal 0.5 in English words:",
      promptFa: "خوانش عدد اعشاری 0.5 را به حروف انگلیسی بنویسید:",
      cueHighlight: "صفر (zero یا naught) + point + رقم تکی five",
      acceptedAnswers: ["zero point five", "naught point five", "point five"],
      itemErrorRules: [
        {
          errorCode: "g7-3-2-decimal-as-whole-number",
          exactWrong: ["zero point fifty", "naught point fifty", "zero comma five", "zero dot five", "zero point fifth"],
          pattern: /^(?:(?:zero|naught)\s+(?:comma|dot)\s+five|(?:zero|naught)?\s*point\s+(?:fifty|fifth))$/i,
        },
      ],
      correctReasonFa: "عدد اعشاری 0.5 به‌صورت zero point five (یا naught point five / point five) خوانده می‌شود و بعد از point رقم ۵ به‌تنهایی می‌آید.",
      fullSentenceEn: "0.5 = zero point five",
    },
    {
      id: "g7-3-2-sc1-c2",
      difficulty: "hard",
      format: "mcq",
      origin: "supplementary",
      promptEn: "Choose the correct pair for 0.5 and 1/2:",
      promptFa: "کدام جفت برای خوانش 0.5 (اعشاری) و 1/2 (کسری) کاملاً درست است؟",
      cueHighlight: "اعشار با point + رقم تکی، و کسر 1/2 با استثنای one half",
      options: [
        "zero point five / one half",
        "zero point fifty / one second",
        "zero point five / one second",
        "zero comma five / one two",
      ],
      acceptedAnswers: ["zero point five / one half"],
      optionErrorMap: {
        1: "g7-3-2-decimal-as-whole-number",
        2: "g7-3-2-fraction-both-cardinal",
        3: "g7-3-2-decimal-as-whole-number",
      },
      correctReasonFa: "عدد اعشاری 0.5 برابر با zero point five و کسر 1/2 برابر با one half است.",
      fullSentenceEn: "0.5 = zero point five, 1/2 = one half",
    },
  ],
};

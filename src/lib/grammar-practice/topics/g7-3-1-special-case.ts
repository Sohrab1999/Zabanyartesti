/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث `[g7-3-1]` (نکتهٔ صفحه ۶۱ جزوه، خط ۳۷۱):
 * کاربرد first, second, third در اعداد ۲۱م به بعد (21st, 22nd, 23rd) در برابر 11th, 12th, 13th.
 */

import type { SpecialCaseModule } from "../types";

export const G7_3_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "g7-3-1-sc-compound-ordinals",
  titleFa: "مورد ویژه: کاربرد first / second / third در ۲۱م، ۲۲م، ۲۳م (در برابر ۱۱م تا ۱۳م)",
  sourceRefFa: "کتاب پایه هفتم (Prospect 1 — درس ۳، صفحه ۶۱: نکتهٔ 21st, 22nd, 23rd و استثنای 11th–13th)",
  generalRuleFa:
    "بیشتر اعداد ترتیبی در زبان انگلیسی به‌صورت قاعده‌مند با افزودن پسوند -th به انتهای عدد ساخته می‌شوند (مانند fourth، sixth و twenty-fourth).",
  specialConditionFa:
    "هر عدد دورقمی که یکان آن ۱، ۲ یا ۳ باشد (به‌جز ۱۱، ۱۲ و ۱۳ که eleventh، twelfth و thirteenth هستند)، در پایان با first، second یا third ساخته می‌شود و فقط رقم یکان ترتیبی می‌شود؛ ده‌تاییِ اول ساده می‌ماند و با خط‌تیره وصل می‌شود (مانند twenty-first و thirty-second).",
  generalLabelFa: "ساختار قاعده‌مند (-th) یا ۱۱م تا ۱۳م:",
  specialLabelFa: "استثنای ۲۱م، ۲۲م و ۲۳م (فقط یکان ترتیبی):",
  comparisons: [
    {
      generalEn: "24th = twenty-fourth",
      specialEn: "21st = twenty-first / 11th = eleventh",
      noteFa: "در ۲۱م به بعد یکان ۱ با first می‌آید (twenty-first)، اما ۱۱م، ۱۲م و ۱۳م استثنا هستند و با -th ساخته می‌شوند (eleventh, twelfth, thirteenth).",
      origin: "textbook",
    },
    {
      generalEn: "22nd = twenty-second",
      specialEn: "NOT twenty-twoth / NOT twentieth-two",
      noteFa: "در ۲۲م هرگز twoth نمی‌سازیم و ده‌تایی twenty را هم ترتیبی (twentieth) نمی‌کنیم؛ ده‌تایی ساده می‌ماند و فقط یکان به second تبدیل می‌شود.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g7-3-1-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the correct written ordinal for 22nd (بیست‌ودوم):",
    promptFa: "صورت حروفی درست عدد ترتیبی 22nd (بیست‌ودوم) کدام است؟",
    cueHighlight: "ده‌تایی ساده (twenty) + خط‌تیره + یکان ترتیبی (second)",
    options: ["twenty-second", "twenty-twoth", "twentieth-two", "twenty and second"],
    acceptedAnswers: ["twenty-second"],
    optionErrorMap: {
      1: "g7-3-1-regularized-ordinal",
      2: "g7-3-1-regularized-ordinal",
      3: "g7-3-1-and-in-two-digit",
    },
    correctReasonFa: "برای 22nd ده‌تاییِ ساده (twenty) را نگه می‌داریم، خط‌تیره می‌گذاریم و یکان ۲ را به second تبدیل می‌کنیم: twenty-second.",
    fullSentenceEn: "22nd = twenty-second",
  },
  focusedHintFa:
    "به رقم یکان عدد 22nd (عدد ۲) نگاه کنید: ده‌تایی را ساده نگه دارید (twenty)، بدون کلمهٔ and خط‌تیره بگذارید و در پایان فقط second بیاورید: twenty-second.",
  consolidationItems: [
    {
      id: "g7-3-1-sc1-c1",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Write the ordinal number 33rd (سی‌وسوم) in English words:",
      promptFa: "صورت حروفی عدد ترتیبی 33rd (سی‌وسوم) را به انگلیسی بنویسید:",
      cueHighlight: "ده‌تایی ساده (thirty) + خط‌تیره + یکان ترتیبی (third)",
      acceptedAnswers: ["thirty-third"],
      itemErrorRules: [
        {
          errorCode: "g7-3-1-regularized-ordinal",
          exactWrong: ["thirty-threeth", "thirtieth-third", "thirtieth-three", "thirty-three-th"],
          pattern: /^(?:thirty-threeth|thirty-three-th|thirtieth-third|thirtieth-three)$/i,
        },
        {
          errorCode: "g7-3-1-and-in-two-digit",
          exactWrong: ["thirty and third", "thirty third", "thirty and three"],
          pattern: /^thirty(?:\s+and)?\s+(?:third|three)$/i,
        },
        {
          errorCode: "g7-3-1-cardinal-vs-ordinal",
          exactWrong: ["thirty-three"],
          pattern: /^thirty-three$/i,
        },
      ],
      correctReasonFa: "در 33rd ده‌تاییِ ساده (thirty) با خط‌تیره به صورت ترتیبی یکان (third) وصل می‌شود: thirty-third.",
      fullSentenceEn: "33rd = thirty-third",
    },
    {
      id: "g7-3-1-sc1-c2",
      difficulty: "hard",
      format: "mcq",
      origin: "supplementary",
      promptEn: "Choose the correct pair for 12th (دوازدهم) and 31st (سی‌ویکم):",
      promptFa: "کدام جفت برای «دوازدهم (12th) و سی‌ویکم (31st)» کاملاً درست است؟",
      cueHighlight: "12th با تغییر املا twelfth می‌شود، اما 31st با first ساخته می‌شود",
      options: [
        "twelfth / thirty-first",
        "twelveth / thirty-oneth",
        "twelfth / thirtieth-first",
        "twelve / thirty-one",
      ],
      acceptedAnswers: ["twelfth / thirty-first"],
      optionErrorMap: {
        1: "g7-3-1-regularized-ordinal",
        2: "g7-3-1-regularized-ordinal",
        3: "g7-3-1-cardinal-vs-ordinal",
      },
      correctReasonFa: "عدد 12th از گروه ۱۱ تا ۱۳ است و با تغییر املا twelfth می‌شود؛ اما 31st یکان ۱ دارد و thirty-first نوشته می‌شود.",
      fullSentenceEn: "12th = twelfth, 31st = thirty-first",
    },
  ],
};

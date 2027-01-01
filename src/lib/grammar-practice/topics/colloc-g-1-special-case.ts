/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [colloc-g-1]:
 * پذیرش معادل‌های رایج میان گویش بریتانیایی و آمریکایی (have a break / take a break)
 * در برابر ترکیب‌هایی که در هر دو گویش قطعاً غلط‌اند (do a decision).
 */

import type { SpecialCaseModule } from "../types";

export const COLLOC_G_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "colloc-g-1-sc-dialect-variants-vs-errors",
  titleFa: "مورد ویژه: هم‌نشین‌های دوگانهٔ مجاز در برابر خطای قطعی",
  sourceRefFa: "بستهٔ سنتزشدهٔ کالوکیشن‌ها (استنباط آموزشی تکمیلی دربارهٔ گویش بریتانیایی و آمریکایی)",
  generalRuleFa:
    "در قاعدهٔ اصلی درس، هر اسم با فعل مشخص خود می‌آید: make a decision / progress، do homework / a favor، take a break / responsibility، have a chat / an impact.",
  specialConditionFa:
    "شرط ویژه (تکمیلی): برخی کالوکیشن‌ها در انگلیسی طبیعی دو هم‌نشین مجاز دارند (مثلاً take a break و have a break، یا در بریتانیایی گاهی take a decision کنار make a decision). اما برخی ترکیب‌ها مثل do a decision در هر دو گویش قطعاً غلط‌اند.",
  generalLabelFa: "معیار اصلی جدول درس:",
  specialLabelFa: "هم‌نشینِ معادلِ مجاز در گویش‌های انگلیسی:",
  comparisons: [
    {
      generalEn: "Let's take a short break.",
      specialEn: "Let's have a short break.",
      noteFa: "هر دو عبارت برای «استراحت کردن» طبیعی و درست‌اند؛ معیار جدول درس take a break است.",
      origin: "supplementary",
    },
    {
      generalEn: "She made a good decision.",
      specialEn: "NOT She did a good decision.",
      noteFa: "فعل do هیچ‌گاه با decision هم‌نشین نمی‌شود.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "colloc-g-1-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Which sentence is DEFINITELY WRONG in both British and American English?",
    promptFa: "کدام جمله در هر دو گویش انگلیسی قطعاً نادرست است؟",
    cueHighlight: "decision هیچ‌گاه با do هم‌نشین نمی‌شود",
    options: [
      "She did a good decision.",
      "She made a good decision.",
      "Let's take a break.",
      "Let's have a break.",
    ],
    acceptedAnswers: ["She did a good decision."],
    optionErrorMap: {
      0: "colloc-g-1-make-do-confusion",
    },
    correctReasonFa: "ترکیب do a decision در هیچ گویشی درست نیست؛ صورت استاندارد make a decision است.",
    fullSentenceEn: "She made a good decision.",
  },
  focusedHintFa:
    "تست سریع: آیا break با take و have می‌آید؟ بله! آیا decision با do می‌آید؟ هرگز (معیار: make a decision)!",
  consolidationItems: [
    {
      id: "colloc-g-1-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "You look tired. Let's ___ a short break.",
      promptFa: "تثبیت ۱: فعل هم‌نشین مناسب برای a short break را بنویسید (take یا معادل مجاز have):",
      cueHighlight: "break → take (معیار درس) یا have (معادل مجاز)",
      acceptedAnswers: ["take", "have"],
      itemErrorRules: [
        { errorCode: "colloc-g-1-literal-persian-verb", exactWrong: ["get", "give"], pattern: /^(?:get|give)$/i },
      ],
      correctReasonFa: "معیار اصلی درس take a break است و have a break هم در انگلیسی طبیعی پذیرفته می‌شود.",
      fullSentenceEn: "You look tired. Let's take a short break.",
    },
    {
      id: "colloc-g-1-sc1-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Yesterday, Sara ___ a final decision about her major. (Use the past form)",
      promptFa: "تثبیت ۲: شکل گذشتهٔ فعل هم‌نشین برای decision را بنویسید:",
      cueHighlight: "Yesterday → شکل گذشتهٔ make (یا take در بریتانیایی)",
      acceptedAnswers: ["made", "took"],
      itemErrorRules: [
        { errorCode: "colloc-g-1-make-do-confusion", exactWrong: ["did"], pattern: /^did$/i },
        { errorCode: "colloc-g-1-tense-form-ignored", exactWrong: ["make"], pattern: /^make$/i },
      ],
      correctReasonFa: "با توجه به قید Yesterday، شکل گذشتهٔ make یعنی made درست است (did همیشه غلط است).",
      fullSentenceEn: "Yesterday, Sara made a final decision about her major.",
    },
  ],
};

/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [g9-4-1] (صفحات ۷۰ و ۷۱ کتاب پایه نهم):
 * دسته اول اسم‌گیر (How many / How much / Whose / Which + اسم) در برابر دسته دوم و فعل گذشته با did.
 */

import type { SpecialCaseModule } from "../types";

export const G9_4_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "g9-4-1-sc-group1-noun-and-did",
  titleFa: "مورد ویژه: ۴ کلمهٔ پرسشیِ اسم‌گیر (دسته اول) و ساده شدن فعل پس از did",
  sourceRefFa: "کتاب پایه نهم (Prospect 3 — درس ۴، صفحات ۷۰ و ۷۱: جدول دو دسته کلمات پرسشی)",
  generalRuleFa:
    "در قاعدهٔ عمومیِ دسته دوم (What, When, Where, Who, How و...)، بلافاصله پس از کلمهٔ پرسشی جمله به شکل سؤالی می‌آید (فعل کمکی + فاعل) مانند Where is he? و When did they see him?.",
  specialConditionFa:
    "شرط ویژهٔ مهم (اصلاح شده بر اساس دو جدول کتاب): اگر کلمهٔ پرسشی جزء دسته اول (How many، How much، Whose، Which) باشد، ابتدا اسم بلافاصله پس از کلمهٔ پرسشی می‌آید و سپس فعل کمکی و فاعل قرار می‌گیرند. همچنین در مثال گذشته ساده با did، فعل اصلی به شکل ساده برمی‌گردد.",
  generalLabelFa: "دسته دوم (مستقیم فعل کمکی + فاعل):",
  specialLabelFa: "دسته اول اسم‌گیر (ابتدا اسم، سپس فعل کمکی):",
  comparisons: [
    {
      generalEn: "Where is he? (Group 2: auxiliary immediately)",
      specialEn: "How many books are there? (Group 1: noun first)",
      noteFa: "پس از How many ابتدا اسم (books) می‌آید و سپس فعل کمکی (are there).",
      origin: "supplementary",
    },
    {
      generalEn: "They saw him yesterday. -> When did they see him?",
      specialEn: "He drinks a little milk. -> How much milk does he drink?",
      noteFa: "در اولی پس از did فعل saw به see ساده برمی‌گردد؛ در دومی اسم milk بلافاصله پس از How much می‌آید.",
      origin: "textbook",
    },
    {
      generalEn: "He is Mr Irani. -> Who is he?",
      specialEn: "This is Ali's bag. -> Whose bag is this?",
      noteFa: "در دسته اول (Whose) اسم bag بی‌واسطه بعد از کلمهٔ پرسشی می‌نشیند.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g9-4-1-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the correct word order for both Group 1 and Group 2 questions:",
    promptFa: "کدام گزینه ترتیب صحیح هر دو سؤال (دسته اول با How many و دسته دوم با When) را نشان می‌دهد؟",
    cueHighlight: "دسته اول: How many + اسم + فعل کمکی | دسته دوم: When + did + فاعل + فعل ساده",
    options: [
      "How many books do you have? / When did they see him?",
      "How many do you have books? / When did they see him?",
      "How many books do you have? / When did they saw him?",
      "How many do you have books? / When did they saw him yesterday?",
    ],
    acceptedAnswers: ["How many books do you have? / When did they see him?"],
    optionErrorMap: {
      1: "g9-4-1-splitting-noun-from-group1-wh",
      2: "g9-4-1-keeping-past-verb-after-did",
      3: "g9-4-1-splitting-noun-from-group1-wh",
    },
    correctReasonFa: "در سؤال اول books بلافاصله بعد از How many می‌آید و در سؤال دوم saw پس از did به see ساده برمی‌گردد.",
    fullSentenceEn: "How many books do you have? When did they see him?",
  },
  focusedHintFa:
    "یادتان باشد: ۴ کلمهٔ اسم‌گیر = [How many / How much / Whose / Which] + NOUN + Aux + Subject ...? و با did همیشه فعل ساده می‌آید.",
  consolidationItems: [
    {
      id: "g9-4-1-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "He drinks a little water. -> ___ does he drink?",
      promptFa: "تثبیت ۱ (دسته اول با غیرقابل‌شمارش): سه واژهٔ آغاز سؤال (کلمهٔ پرسشی + اسم) را بنویسید:",
      cueHighlight: "water غیرقابل‌شمارش است -> How much + اسم",
      acceptedAnswers: ["How much water", "how much water"],
      itemErrorRules: [
        { errorCode: "g9-4-1-wrong-wh-choice", exactWrong: ["How many water", "how many water"], pattern: /how\s+many\s+water/i },
        { errorCode: "g9-4-1-splitting-noun-from-group1-wh", exactWrong: ["How much", "how much"], pattern: /^how\s+much$/i },
      ],
      correctReasonFa: "چون water غیرقابل‌شمارش است و How much اسم‌گیر است، سؤال با How much water آغاز می‌شود.",
      fullSentenceEn: "How much water does he drink?",
    },
    {
      id: "g9-4-1-sc1-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "She goes to the park on Fridays. -> ___ does she go to the park?",
      promptFa: "تثبیت ۲ (دسته دوم — زمان/روز هفته): کلمهٔ پرسشی مناسب (When یا What day) را بنویسید:",
      cueHighlight: "بخش پاسخ on Fridays (زمان/روز) است و باید از سؤال حذف شود",
      acceptedAnswers: ["When", "when", "What day", "what day"],
      itemErrorRules: [
        { errorCode: "g9-4-1-wrong-wh-choice", exactWrong: ["Where", "where"], pattern: /^where$/i },
      ],
      correctReasonFa: "برای پرسش از on Fridays هر دو گزینهٔ When و What day درست هستند.",
      fullSentenceEn: "When does she go to the park?",
    },
  ],
};

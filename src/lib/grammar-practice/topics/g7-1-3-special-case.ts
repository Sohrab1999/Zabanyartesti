/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث `[g7-1-3]` — القاب احترام (پایه هفتم، درس ۱، صفحه ۵۰).
 * محور کاربردی: تفاوت `Ms.` با `Mrs.` و `Miss` در وضعیت نامشخص تأهل + پذیرش دو نگارش `Miss` و `Miss.`.
 */

import type { SpecialCaseModule } from "../types";

export const G7_1_3_SPECIAL_CASE: SpecialCaseModule = {
  id: "g7-1-3-sc-ms-unknown-marital-status",
  titleFa: "مورد ویژه: کاربرد دقیق Ms. در وضعیت نامشخص تأهل (در برابر Mrs. و Miss)",
  sourceRefFa: "کتاب پایه هفتم (Prospect 1 — درس ۱، صفحه ۵۰: جدول چهار لقب احترام و یادداشت نگارشی Miss / Miss.)",
  generalRuleFa:
    "در انگلیسی برای خطاب محترمانه به خانم متأهل از Mrs. و برای خانم مجرد از Miss (که در جدول چاپی کتاب به شکل Miss. هم آمده است) استفاده می‌کنیم.",
  specialConditionFa:
    "هرگاه از مجرد یا متأهل بودن خانمی اطلاعی نداشته باشیم (یا نخواهیم وضعیت تأهل او را مشخص کنیم)، نباید از Mrs. یا Miss استفاده کنیم؛ در این حالت همیشه لقب دقیق و محترمانه Ms. است.",
  generalLabelFa: "تأهل مشخص (Mrs. متأهل / Miss مجرد):",
  specialLabelFa: "تأهل نامشخص (همیشه Ms.):",
  comparisons: [
    {
      generalEn: "Mrs. Alavi (married) / Miss Alavi (single)",
      specialEn: "Ms. Alavi (marital status unknown)",
      noteFa: "وقتی دربارهٔ تأهل خانم علوی خبری نداریم، تنها انتخاب امن و دقیق Ms. Alavi است.",
      origin: "supplementary",
    },
    {
      generalEn: "Mrs. Karimi is married. / Miss Rezaei is single.",
      specialEn: "Ms. Mohammadi is our new principal.",
      noteFa: "در معرفی همکار یا مدیر جدید که وضعیت تأهلش در متن نیامده است، از Ms. استفاده می‌کنیم.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g7-1-3-sc1-diag",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "A new female teacher (Rezaei) joins our school and we do not know if she is married or single. How should we address her?",
    promptFa: "خانم رضایی تازه به مدرسه آمده و از وضعیت تأهل او خبری نداریم؛ کدام لقب برای خطاب به او کاملاً درست است؟",
    cueHighlight: "نشانهٔ کلیدی: «از وضعیت تأهل او خبری نداریم» ← Ms. (نه Mrs. و نه Miss)",
    options: ["Mr. Rezaei", "Mrs. Rezaei", "Miss Rezaei", "Ms. Rezaei"],
    acceptedAnswers: ["Ms. Rezaei"],
    optionErrorMap: {
      0: "g7-1-3-mr-mrs-confusion",
      1: "g7-1-3-miss-mrs-ms-confusion",
      2: "g7-1-3-miss-mrs-ms-confusion",
    },
    correctReasonFa: "چون از مجرد یا متأهل بودن خانم رضایی اطلاعی نداریم، مطابق جدول صفحه ۵۰ باید از Ms. Rezaei استفاده کنیم.",
    fullSentenceEn: "Ms. Rezaei is our new teacher.",
  },
  focusedHintFa:
    "دوباره به عبارت «خبری نداریم / اطلاعی نداریم» توجه کن: Mrs. فقط برای خانم متأهل و Miss فقط برای خانم مجرد است؛ وقتی وضعیت تأهل نامشخص است همیشه Ms. انتخاب می‌شود.",
  consolidationItems: [
    {
      id: "g7-1-3-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Dear ___ Naderi, welcome to our school.",
      promptFa: "در این نامهٔ رسمی خطاب به معلم خانم جدید، اطلاعی از وضعیت تأهل او نداریم؛ جای‌خالی را با لقب درست پر کنید:",
      cueHighlight: "وضعیت تأهل نامشخص ← هر دو شکل Ms. و Ms پذیرفته می‌شوند",
      acceptedAnswers: ["ms.", "ms"],
      itemErrorRules: [
        {
          errorCode: "g7-1-3-miss-mrs-ms-confusion",
          exactWrong: ["mrs.", "mrs", "miss", "miss."],
          pattern: /^(?:mrs|miss)\.?$/i,
        },
        {
          errorCode: "g7-1-3-mr-mrs-confusion",
          exactWrong: ["mr.", "mr"],
          pattern: /^mr\.?$/i,
        },
      ],
      correctReasonFa: "در خطاب رسمی به بانویی که وضعیت تأهلش مشخص نیست، لقب Ms. (یا Ms) کاملاً درست و محترمانه است.",
      fullSentenceEn: "Dear Ms. Naderi, welcome to our school.",
    },
    {
      id: "g7-1-3-sc1-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "___ Rezaei is a single English teacher.",
      promptFa: "در این جمله صریحاً گفته شده خانم رضایی مجرد (single) است؛ جای‌خالی را با لقب درست تکمیل کنید:",
      cueHighlight: "نشانهٔ single (مجرد) ← هر دو نگارش معیار Miss و چاپی کتاب Miss. پذیرفته می‌شوند",
      acceptedAnswers: ["miss", "miss."],
      itemErrorRules: [
        {
          errorCode: "g7-1-3-miss-mrs-ms-confusion",
          exactWrong: ["mrs.", "mrs", "ms.", "ms"],
          pattern: /^(?:mrs|ms)\.?$/i,
        },
        {
          errorCode: "g7-1-3-mr-mrs-confusion",
          exactWrong: ["mr.", "mr"],
          pattern: /^mr\.?$/i,
        },
      ],
      correctReasonFa: "برای خانم مجرد از Miss استفاده می‌شود و هر دو شکل معیار Miss و نگارش چاپی کتاب Miss. صحیح پذیرفته می‌شوند.",
      fullSentenceEn: "Miss Rezaei is a single English teacher.",
    },
  ],
};

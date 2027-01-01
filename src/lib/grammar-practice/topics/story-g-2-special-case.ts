/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [story-g-2]:
 * اختیاری بودن کلمهٔ that در نقل‌قول خبری + عقب نرفتن زمان وقتی فعل گزارشی حال است (says).
 * (نکتهٔ تکمیلی ضروری برای پرهیز از تعمیم غلط.)
 */

import type { SpecialCaseModule } from "../types";

export const STORY_G_2_SPECIAL_CASE: SpecialCaseModule = {
  id: "story-g-2-sc-optional-that-and-present-say",
  titleFa: "مورد ویژه: اختیاری بودن that و نقل‌قول با فعل گزارشی حال (says)",
  sourceRefFa: "بستهٔ سنتزشدهٔ داستان‌ها (نکتهٔ تکمیلی برای جلوگیری از تعمیم غلط)",
  generalRuleFa:
    "در نقل‌قول غیرمستقیم با فعل گزارشی گذشته (said / told / asked)، زمان فعل داخل جمله یک پله به گذشته عقب می‌رود.",
  specialConditionFa:
    "دو نکتهٔ استثنایی: (۱) در جملات خبری پس از said، آوردن یا حذف کلمهٔ that هر دو کاملاً درست است؛ (۲) اگر فعل گزارشی در زمان حال باشد (He says)، زمان فعل داخل نقل‌قول عقب نمی‌رود.",
  generalLabelFa: "فعل گزارشی گذشته (با عقب‌بردن زمان):",
  specialLabelFa: "فعل گزارشی حال (بدون عقب‌بردن زمان) و حذف that:",
  comparisons: [
    {
      generalEn: "He said that he was looking for his hat.",
      specialEn: "He said he was looking for his hat.",
      noteFa: "حذف کلمهٔ that در جملات خبری کاملاً مجاز است و معنی عوض نمی‌شود.",
      origin: "supplementary",
    },
    {
      generalEn: "He said (that) he was looking for his hat.",
      specialEn: "He says (that) he is looking for his hat.",
      noteFa: "چون says زمان حال ساده است، زمان is looking عقب نمی‌رود.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "story-g-2-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the correct reported sentence when the reporting verb is present (says):",
    promptFa: "کدام گزینه با فعل گزارشی زمان حال (says) درست است؟",
    cueHighlight: "says (حال ساده) → زمان فعل داخل نقل‌قول عقب نمی‌رود",
    options: [
      "He says he is looking for his hat.",
      "He says that he was looking for his hat.",
      "He said that he is looking for his hat.",
      "He says that I am looking for my hat.",
    ],
    acceptedAnswers: ["He says he is looking for his hat."],
    optionErrorMap: {
      1: "story-g-2-present-reporting-wrong-backshift",
      2: "story-g-2-no-backshift",
      3: "story-g-2-pronoun-not-shifted",
    },
    correctReasonFa: "هم حذف that مجاز است و هم چون says حال ساده است، is looking بدون عقب‌بردن زمان حفظ می‌شود.",
    fullSentenceEn: "He says he is looking for his hat.",
  },
  focusedHintFa:
    "اول فعل گزارشی را بررسی کن: اگر past (said/asked) بود زمان عقب می‌رود؛ اگر present (says) بود زمان عوض نمی‌شود و that نیز اختیاری است.",
  consolidationItems: [
    {
      id: "story-g-2-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Mina says, 'I can swim well.' -> Mina says she ___ swim well.",
      promptFa: "تثبیت ۱: با توجه به فعل گزارشی حال (says)، شکل درست can را بنویسید:",
      cueHighlight: "says حال است → can بدون تغییر می‌ماند",
      acceptedAnswers: ["can"],
      itemErrorRules: [
        { errorCode: "story-g-2-present-reporting-wrong-backshift", exactWrong: ["could"], pattern: /^could$/i },
      ],
      correctReasonFa: "چون فعل گزارشی says در زمان حال است، can تغییر نمی‌کند: Mina says she can swim well.",
      fullSentenceEn: "Mina says she can swim well.",
    },
    {
      id: "story-g-2-sc1-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Ali said, 'I will help you.' -> Ali said ___ he would help me. (Write optional word or - if omitted)",
      promptFa: "تثبیت ۲: کلمهٔ اختیاری پس از said را بنویسید (یا خط تیره - برای حذف آن):",
      cueHighlight: "حضور that پس از said اختیاری است",
      acceptedAnswers: ["that", "-"],
      correctReasonFa: "در نقل‌قول خبری پس از said، آوردن that یا حذف آن هر دو استاندارد و درست است.",
      fullSentenceEn: "Ali said that he would help me.",
    },
  ],
};

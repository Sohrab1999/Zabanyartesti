/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث `[g7-0-3]` — مرور ضمایر و صفات ملکی (پایه هفتم، درس ۰).
 * محور کاربردی مبتنی بر جدول صفحه ۴۲ منبع: مشترک بودن You و Your برای مفرد و جمع.
 */

import type { SpecialCaseModule } from "../types";

export const G7_0_3_SPECIAL_CASE: SpecialCaseModule = {
  id: "g7-0-3-sc-you-your-singular-plural",
  titleFa: "مورد ویژه: مشترک بودن You و Your برای مفرد و جمع",
  sourceRefFa: "کتاب پایه هفتم (Prospect 1 — صفحه ۴۲، جدول‌های ضمایر فاعلی و صفات ملکی)",
  generalRuleFa:
    "به‌طور معمول هر شخص مفرد و جمع در انگلیسی ضمیر فاعلی و صفت ملکی جداگانه‌ای دارد؛ برای نمونه I/We (من/ما) و He/They (او/آن‌ها) دو شکل متفاوت دارند.",
  specialConditionFa:
    "ضمیر فاعلی You و صفت ملکی Your هم برای یک نفر (مفرد: تو / مال تو) و هم برای بیش از یک نفر (جمع: شما / مال شما) کاملاً یکسان به کار می‌روند و شکل آن‌ها تغییر نمی‌کند.",
  generalLabelFa: "مفرد (خطاب به یک نفر — تو / مال تو):",
  specialLabelFa: "جمع (خطاب به چند نفر — شما / مال شما):",
  comparisons: [
    {
      generalEn: "Ali, you are a student.",
      specialEn: "Ali and Reza, you are students.",
      noteFa: "در جدول منبع، You هم در ردیف مفرد («تو») و هم در ردیف جمع («شما») آمده است؛ در هر دو جمله ضمیر خطاب You است.",
      origin: "supplementary",
    },
    {
      generalEn: "Your bag is here.",
      specialEn: "Your bags are here.",
      noteFa: "در جدول صفات ملکی منبع نیز Your هم معادل «مال تو» و هم معادل «مال شما» است و همیشه دقیقاً قبل از اسم می‌آید.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g7-0-3-sc1-diag",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "You are talking directly to two friends in front of you. Which subject pronoun means «شما»?",
    promptFa: "اگر روبه‌روی دو دوست خودت ایستاده‌ای و مستقیم به آن‌ها می‌گویی «شما دانش‌آموز هستید»، کدام ضمیر فاعلی درست است؟",
    cueHighlight: "مخاطب مستقیم (چه یک نفر و چه چند نفر) ← You | غایب جمع («آن‌ها») ← They",
    options: ["They", "You", "We", "He"],
    acceptedAnswers: ["You"],
    optionErrorMap: {
      0: "g7-0-3-gender-mismatch-he-she",
      2: "g7-0-3-gender-mismatch-he-she",
      3: "g7-0-3-gender-mismatch-he-she",
    },
    correctReasonFa: "چون مستقیم با دو دوست روبه‌روی خودت صحبت می‌کنی، مخاطب «شما» است و ضمیر فاعلی آن You است (نه They که برای «آن‌ها» به کار می‌رود).",
    fullSentenceEn: "Ali and Reza, you are students.",
  },
  focusedHintFa:
    "دقت کن: وقتی مستقیم روبه‌روی دو دوست خودت حرف می‌زنی، مخاطب «شما» است نه «آن‌ها» (They). در جدول منبع برای «شما» دقیقاً همان ضمیر You به کار می‌رود.",
  consolidationItems: [
    {
      id: "g7-0-3-sc1-c1",
      difficulty: "medium",
      format: "mcq",
      origin: "supplementary",
      promptEn: "Choose the correct phrase for «کیف‌های شما» when speaking to two classmates:",
      promptFa: "برای بیان «کیف‌های شما» (هنگام صحبت مستقیم با دو هم‌کلاسی) کدام عبارت درست است؟",
      cueHighlight: "قبل از اسم (bags) باید صفت ملکی بیاید ← Your bags (نه ضمیر فاعلی You)",
      options: ["You bags", "Their bags", "Your bags", "Our bags"],
      acceptedAnswers: ["Your bags"],
      optionErrorMap: {
        0: "g7-0-3-subject-instead-of-possessive",
        1: "g7-0-3-gender-mismatch-he-she",
        3: "g7-0-3-gender-mismatch-he-she",
      },
      correctReasonFa: "برای «مال شما» قبل از اسم جمع bags از صفت ملکی Your استفاده می‌کنیم: Your bags.",
      fullSentenceEn: "Your bags are on the desk.",
    },
    {
      id: "g7-0-3-sc1-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Ali and Reza, ___ are good students. (شما دانش‌آموزان خوبی هستید)",
      promptFa: "جای‌خالی را با ضمیر فاعلی درست برای خطاب به «علی و رضا» (شما) کامل کنید:",
      cueHighlight: "قبل از فعل are و خطاب به دو نفر ← you (بدون حساسیت به حروف بزرگ)",
      acceptedAnswers: ["you"],
      itemErrorRules: [
        { errorCode: "g7-0-3-subject-instead-of-possessive", exactWrong: ["your"], pattern: /^your$/i },
        { errorCode: "g7-0-3-gender-mismatch-he-she", exactWrong: ["they", "we", "he", "she"], pattern: /^(?:they|we|he|she)$/i },
      ],
      correctReasonFa: "چون مستقیم با علی و رضا صحبت می‌کنیم («شما») و جای‌خالی قبل از فعل are است، ضمیر فاعلی you درست است.",
      fullSentenceEn: "Ali and Reza, you are good students.",
    },
  ],
};

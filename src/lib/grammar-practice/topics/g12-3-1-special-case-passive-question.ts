/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۲ برای مبحث [g12-3-1] (`grade-12:g12-3-1`):
 * مجهول زمان گذشتهٔ کامل (`had been + P.P.`) در برابر معلوم (`had + P.P.`)
 * و قاعدهٔ طلایی سؤالی کردن مجهول گذشتهٔ کامل: فقط `had` پیش از فاعل می‌آید و `been + P.P.` بعد از فاعل می‌ماند (تست‌های ۶۲ و ۶۴ ص ۱۵۰).
 */

import type { SpecialCaseModule } from "../module-types";

export const G12_3_1_SPECIAL_CASE_PASSIVE_QUESTION: SpecialCaseModule = {
  id: "g12-3-1-sc-passive-question",
  titleFa: "مورد ویژه ۲: مجهول گذشتهٔ کامل (had been + P.P.) و جایگاه فقط «had» در سؤالی مجهول",
  sourceRefFa: "کتاب جامع Vision Three — بلوک ۷ (`g12-1-1` خطوط ۲۷۵–۲۸۳) و تست‌های کنکوری ص ۱۵۰ (`questions-lesson-3.ts` خطوط ۶۲ و ۶۴)",
  generalRuleFa:
    "در جملهٔ معلوم گذشتهٔ کامل، ساختار «Subject + had + P.P.» است و در سؤالی معلوم «had» پیش از فاعل قرار می‌گیرد (Had they learnt French?).",
  specialConditionFa:
    "دو نکتهٔ کنکوریِ حیاتی در مجهول گذشتهٔ کامل: (۱) هرگاه فاعل جمله گیرندهٔ عمل باشد (مانند tickets یا French یا the doctor)، حتماً باید «been» میان had و P.P. بیاید (`had been + P.P.`)؛ (۲) در سؤالیِ مجهول گذشتهٔ کامل، فقط و فقط کلمهٔ «had» پیش از فاعل می‌آید و «been + P.P.» بعد از فاعل باقی می‌ماند (`Why had the doctor been called?` ✓ — هرگز `Why had been the doctor called?` ✗).",
  generalLabelFa: "معلوم گذشتهٔ کامل (had + P.P.)",
  specialLabelFa: "مجهول (had been + P.P.) | سؤالی مجهول (Wh- + had + S + been + P.P.?)",
  comparisons: [
    {
      generalEn: "They had learnt French carefully before they traveled to France.",
      specialEn: "French had been learnt carefully (by them) before they traveled to France.",
      noteFa: "بلوک ۷ منبع (خطوط ۲۸۱–۲۸۲): با آمدن مفعول (French) در آغاز جمله، فعل به «had been learnt» تبدیل می‌شود.",
      origin: "textbook",
    },
    {
      generalEn: "NOT: There were no tickets left. They had sold.",
      specialEn: "By the time I arrived at the theater, there were no tickets left. They had been sold.",
      noteFa: "تست کنکوری خط ۶۲ منبع: بلیت‌ها فروخته شده بودند (مجهول گذشتهٔ کامل: had been sold).",
      origin: "textbook",
    },
    {
      generalEn: "NOT: Why had been the doctor called before I was told?",
      specialEn: "Why had the doctor been called before I was told?",
      noteFa: "تست کنکوری خط ۶۴ منبع: در سؤالیِ مجهول گذشتهٔ کامل، فقط «had» پیش از فاعل (the doctor) می‌آید.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g12-3-1-sc2-diag",
    format: "mcq",
    difficulty: "hard",
    origin: "supplementary",
    promptFa: "کدام جملهٔ سؤالی در مجهول زمان گذشتهٔ کامل از نظر ترتیب اجزا و زمان کاملاً درست است؟",
    promptEn: "Which interrogative Past Perfect Passive sentence is grammatically accurate?",
    cueHighlight: "فقط «had» پیش از فاعل + «been + P.P.» پس از فاعل + بافت گذشته (before I arrived)",
    options: [
      "Why had the bridge been closed before we arrived?",
      "Why had been the bridge closed before we arrived?",
      "Why has the bridge been closed before we arrived?",
      "Why had the bridge closed before we arrived?",
    ],
    acceptedAnswers: ["Why had the bridge been closed before we arrived?"],
    optionErrorMap: {
      1: "g12-3-1-active-vs-passive",
      2: "g12-3-1-present-perfect-instead",
      3: "g12-3-1-active-vs-passive",
    },
    correctReasonFa:
      "در گزینهٔ اول هم زمان گذشتهٔ کامل با بافت گذشته (before we arrived) هماهنگ است و هم فقط «had» پیش از فاعل و «been closed» پس از آن قرار گرفته است.",
    fullSentenceEn: "Why had the bridge been closed before we arrived?",
  },
  focusedHintFa:
    "فرمول دوگانهٔ طلایی: (۱) آیا فاعل کار را انجام داد یا روی آن انجام شد؟ اگر گیرنده بود ← had been + P.P.؛ (۲) در سؤالی، «had» و «been» را از هم جدا کن و فاعل را دقیقاً وسط آن‌ها بگذار (had + Subject + been + P.P.).",
  consolidationItems: [
    {
      id: "g12-3-1-sc2-c1",
      format: "fill-blank",
      difficulty: "medium",
      origin: "textbook",
      promptFa: "تثبیت ۱ (بلوک ۷ منبع خط ۲۸۲ — مجهول گذشتهٔ کامل فعل learn):",
      promptEn: "French ___ carefully by them before they traveled to France. (learn)",
      cueHighlight: "مفعول (French) + گذشتهٔ کامل مجهول ← had been learnt / had been learned",
      acceptedAnswers: ["had been learnt", "had been learned"],
      itemErrorRules: [
        { errorCode: "g12-3-1-active-vs-passive", exactWrong: ["had learnt", "had learned", "was learnt"], pattern: /^(?:had\s+learn(?:t|ed)|was\s+learn(?:t|ed))$/i },
        { errorCode: "g12-3-1-present-perfect-instead", exactWrong: ["has been learnt", "has been learned"], pattern: /^has\s+been\s+learn(?:t|ed)$/i },
      ],
      correctReasonFa: "مطابق خط ۲۸۲ منبع، مجهول گذشتهٔ کاملِ جملهٔ «They had learnt French...» برابر «had been learnt» است.",
      fullSentenceEn: "French had been learnt carefully by them before they traveled to France.",
    },
    {
      id: "g12-3-1-sc2-c2",
      format: "fill-blank",
      difficulty: "hard",
      origin: "supplementary",
      promptFa: "تثبیت ۲ (سؤالی مجهول گذشتهٔ کامل — تکمیل بخش دوم پس از فاعل با فعل repair):",
      promptEn: "Had the old car ___ before you bought it? (repair)",
      cueHighlight: "Had + the old car + ___ (مجهول: been + P.P.)",
      acceptedAnswers: ["been repaired"],
      itemErrorRules: [
        { errorCode: "g12-3-1-active-vs-passive", exactWrong: ["repaired", "be repaired", "was repaired"], pattern: /^(?:repaired|be\s+repaired|was\s+repaired)$/i },
      ],
      correctReasonFa: "چون «Had» به ابتدای جمله آمده و خودرو گیرندهٔ عمل تعمیر است، بعد از فاعل باید «been repaired» قرار گیرد.",
      fullSentenceEn: "Had the old car been repaired before you bought it?",
    },
    {
      id: "g12-3-1-sc2-c3",
      format: "mcq",
      difficulty: "hard",
      origin: "textbook",
      promptFa: "تثبیت ۳ (تست خط ۴۶ منبع — تمایز تصمیم قبلی «I have decided» در مرور زمان‌های درس ۳):",
      promptEn: "I have decided to have a birthday party. I ________ lots of my friends next Wednesday.",
      cueHighlight: "عبارت «I have decided» (تصمیم قبلی از پیش گرفته‌شده) ← am going to invite",
      options: ["invite", "will invite", "am going to invite", "have invited"],
      acceptedAnswers: ["am going to invite"],
      optionErrorMap: {
        0: "g12-3-1-had-without-past-context",
        1: "g12-3-1-had-without-past-context",
        3: "g12-3-1-present-perfect-instead",
      },
      correctReasonFa: "تست خط ۴۶ ص ۱۴۲ منبع: به‌سبب وجود «I have decided» (برنامه و تصمیم از پیش گرفته‌شده)، ساختار «am going to invite» درست است.",
      fullSentenceEn: "I have decided to have a birthday party. I am going to invite lots of my friends next Wednesday.",
    },
  ],
};

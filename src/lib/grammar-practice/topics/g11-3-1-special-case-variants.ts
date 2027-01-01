/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۱ برای مبحث [g11-3-1] (`grade-11:g11-3-1`):
 * گسترش‌های مجاز جواب شرط (ناقص، be going to، امری) و بند if (حال استمراری/کامل)
 * در برابر خط قرمز نکتهٔ ۶ منبع (`src/data/grade-11/grammar.ts` خطوط ۹۹۶–۱۰۶۵).
 */

import type { SpecialCaseModule } from "../module-types";

export const G11_3_1_SPECIAL_CASE_VARIANTS: SpecialCaseModule = {
  id: "g11-3-1-sc-main-and-if-variants",
  titleFa: "مورد ویژه ۱: گسترش‌های مجاز جواب شرط و بند if در برابر خط قرمز نکتهٔ ۶",
  sourceRefFa: "کتاب جامع زبان یازدهم — درس ۳، صفحهٔ ۹۴ (`grammar.ts` خطوط ۹۹۶–۱۰۶۵، نکات ۱، ۳، ۴، ۵ و ۶)",
  generalRuleFa:
    "الگوی پایهٔ شرطی نوع اول «If + Present Simple, will + V1» است (بند شرط در زمان حال ساده و جواب شرط با آیندهٔ ساده will).",
  specialConditionFa:
    "شرط ویژهٔ ۱ (نکات ۱، ۳ و ۴): در جواب شرط به جای will می‌توان از فعل ناقص (can / may / must / should)، ساختار قصد آینده (be going to) یا جملهٔ امری (V1 / Don't + V1) استفاده کرد. شرط ویژهٔ ۲ (نکتهٔ ۵): در بند if نیز به جای حال ساده می‌توان حال استمراری (are studying) یا حال کامل (has written) به کار برد. خط قرمز ثابت نکتهٔ ۶: بلافاصله بعد از if هرگز will، be going to، would یا was نمی‌آید.",
  generalLabelFa: "گسترش مجاز بند if و جواب شرط (نکات ۱ تا ۵)",
  specialLabelFa: "خط قرمز ممنوع نکتهٔ ۶ (will / going to / was بعد از if)",
  comparisons: [
    {
      generalEn: "If you are studying your final exams, you shouldn't use your cell phone.",
      specialEn: "If he was coming, tell him. ✗",
      noteFa: "نکتهٔ ۵ الف + نکتهٔ ۶ (خط ۱۰۵۲ منبع): حال استمراری (are studying) پس از if مجاز است، اما گذشتهٔ was/were ممنوع است.",
      origin: "textbook",
    },
    {
      generalEn: "If he has written the letter, I will post it soon.",
      specialEn: "If he will write the letter, please post it. ✗",
      noteFa: "نکتهٔ ۵ ب + نکتهٔ ۶ (خط ۱۰۵۳ منبع): حال کامل (has written) پس از if مجاز است، اما will پس از if هرگز مجاز نیست.",
      origin: "textbook",
    },
    {
      generalEn: "If he comes here, tell him that I'm not at home.",
      specialEn: "If you will study more, you will learn a lot. ✗",
      noteFa: "نکتهٔ ۳ + خط ۱۰۶۵ منبع: جواب شرط می‌تواند جملهٔ امری (tell him) باشد؛ اما بند if همیشه بدون will است.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g11-3-1-sc1-diag",
    format: "mcq",
    difficulty: "medium",
    origin: "supplementary",
    promptFa: "با توجه به نکات ۵ و ۶ کتاب، کدام جمله از نظر گرامر پایه یازدهم کاملاً درست است؟",
    promptEn: "Which First Conditional sentence is grammatically correct?",
    cueHighlight: "حال استمراری در بند if مجاز است؛ will / be going to / was پس از if ممنوع است",
    options: [
      "If you are studying right now, I won't disturb you.",
      "If you will study hard, you pass.",
      "If he was coming, tell him.",
      "If you are going to study, I won't disturb you.",
    ],
    acceptedAnswers: ["If you are studying right now, I won't disturb you."],
    optionErrorMap: {
      1: "g11-3-1-will-in-if-clause",
      2: "g11-3-1-will-in-if-clause",
      3: "g11-3-1-will-in-if-clause",
    },
    correctReasonFa:
      "طبق نکتهٔ ۵، زمان حال استمراری (are studying) در بند if کاملاً مجاز است؛ اما will، was و be going to بلافاصله پس از if (نکتهٔ ۶) غلط‌اند.",
    fullSentenceEn: "If you are studying right now, I won't disturb you.",
  },
  focusedHintFa:
    "طبق نکات ۵ و ۶ منبع، بعد از if هرگز will، be going to، would یا was نمی‌آید؛ اما حال استمراری (are studying) و حال کامل (has written) در بند شرط و جملهٔ امری/ناقص/be going to در جواب شرط کاملاً مجازند.",
  consolidationItems: [
    {
      id: "g11-3-1-sc1-c1",
      format: "fill-blank",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۱ (جواب شرط امری طبق نکتهٔ ۳): برای دستور یا توصیه در جواب شرط، شکل سادهٔ فعل را بنویسید:",
      promptEn: "If the phone rings, ___ (answer) it.",
      cueHighlight: "جواب شرط امری بدون فاعل → شکل سادهٔ فعل (V1)",
      acceptedAnswers: ["answer"],
      itemErrorRules: [
        { errorCode: "g11-3-1-will-in-if-clause", exactWrong: ["will answer", "'ll answer"], pattern: /^(?:will|'ll)\s+answer$/i },
        { errorCode: "g11-3-1-missing-third-person-s", exactWrong: ["answers"], pattern: /^answers$/i },
        { errorCode: "g11-3-1-would-in-main-clause", exactWrong: ["would answer", "answered"], pattern: /^(?:would\s+answer|answered)$/i },
      ],
      correctReasonFa:
        "چون در جواب شرط فاعلی ذکر نشده، جملهٔ امری (نکتهٔ ۳ منبع) با شکل سادهٔ فعل بدون -s و بدون will ساخته می‌شود ← answer.",
      fullSentenceEn: "If the phone rings, answer it.",
    },
    {
      id: "g11-3-1-sc1-c2",
      format: "fill-blank",
      difficulty: "hard",
      origin: "supplementary",
      promptFa: "تثبیت ۲ (حال کامل در بند شرط طبق نکتهٔ ۵): فعل داخل پرانتز را به صورت زمان حال کامل بنویسید:",
      promptEn: "If you ___ (finish — present perfect) your lunch, you can go out.",
      cueHighlight: "you + have + V3 (حال کامل مجاز در بند if) + جواب شرط با فعل ناقص can",
      acceptedAnswers: ["have finished", "'ve finished"],
      itemErrorRules: [
        { errorCode: "g11-3-1-will-in-if-clause", exactWrong: ["will finish", "will have finished", "are going to finish"], pattern: /^(?:will\s+(?:have\s+)?finish|are\s+going\s+to\s+finish)/i },
        { errorCode: "g11-3-1-missing-third-person-s", exactWrong: ["has finished"], pattern: /^has\s+finished$/i },
        { errorCode: "g11-3-1-would-in-main-clause", exactWrong: ["finished", "had finished", "would finish"], pattern: /^(?:finished|had\s+finished|would\s+finish)$/i },
      ],
      correctReasonFa:
        "طبق نکتهٔ ۵ منبع، برای بیان عملی که تمام شده و اثر آن باقی است، حال کامل (have finished) پس از if همراه با جواب شرط ناقص (can go out) کاملاً درست است.",
      fullSentenceEn: "If you have finished your lunch, you can go out.",
    },
  ],
};

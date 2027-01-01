/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۲ برای مبحث [g12-2-2] (`grade-12:g12-2-2`):
 * تلهٔ کنکوری «had» تکی (نوع دوم) در برابر «had + P.P.» (نوع سوم)،
 * قاعدهٔ فعل مثبت پس از «unless» و ساخت عبارت الحاق روی «جواب شرط».
 */

import type { SpecialCaseModule } from "../module-types";

export const G12_2_2_SPECIAL_CASE_UNLESS_TAG_HAD_TRAP: SpecialCaseModule = {
  id: "g12-2-2-sc-unless-tag-had-trap",
  titleFa: "مورد ویژه ۲: تلهٔ «had» تکی (نوع ۲) در برابر «had + P.P.» (نوع ۳)، «unless» و تگ روی جواب شرط",
  sourceRefFa: "کتاب جامع Vision Three — درس ۲ (`grammar.ts` خطوط ۱۴۳۹، ۱۴۸۳ و ۱۵۱۳–۱۵۵۰)",
  generalRuleFa:
    "در شرطی نوع دوم از گذشتهٔ ساده در بند if و «would/could/might + V1» در جواب شرط، و در شرطی نوع سوم از گذشتهٔ کامل («had + P.P.») و «would/could/might + have + P.P.» استفاده می‌کنیم.",
  specialConditionFa:
    "سه تلهٔ پرتکرار کنکور: (۱) «had» تکی (If I had money) زمان گذشتهٔ ساده و شرطی نوع ۲ است (← would/could + V1)، اما «had + P.P.» (If I had found / had had) شرطی نوع ۳ است (← would have + P.P.)؛ (۲) «unless» معادل «if ... not» است، پس فعل بند متصل به آن باید حتماً مثبت باشد (unless you have)؛ (۳) عبارت الحاق در شرطی‌ها همیشه روی «جواب شرط» (بند مستقل) ساخته می‌شود، نه بند if.",
  generalLabelFa: "ساختار پایه با if / نوع ۲ با had تکی / تگ روی بند مستقل",
  specialLabelFa: "had + P.P. (نوع ۳) | unless + فعل مثبت | تگ فقط روی جواب شرط",
  comparisons: [
    {
      generalEn: "If I had enough money, I could visit 6 countries. (Type 2: had + Noun)",
      specialEn: "If I had found his address, I would have sent him an invitation. (Type 3: had + P.P.)",
      noteFa: "خطوط ۱۴۳۹ و ۱۴۸۳ منبع: بعد از «had» اگر اسم بیاید شرطی نوع ۲ (could visit) و اگر P.P. بیاید شرطی نوع ۳ (would have sent) است.",
      origin: "textbook",
    },
    {
      generalEn: "You can't buy this car if you don't have enough money.",
      specialEn: "You can't buy this car unless you have enough money.",
      noteFa: "خطوط ۱۵۳۵ و ۱۵۳۶ منبع: «unless» خودش بار منفی دارد، بنابراین فعل پس از آن همیشه مثبت (have) می‌آید.",
      origin: "textbook",
    },
    {
      generalEn: "If people eat too much food, they will get fat, won't they?",
      specialEn: "If you want to see me, come to my office, won't you?",
      noteFa: "خطوط ۱۵۲۲ و ۱۵۲۳ منبع: تگ همیشه روی جواب شرط (they will get fat → won't they? | come → won't you?) ساخته می‌شود.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g12-2-2-sc2-diag",
    format: "mcq",
    difficulty: "hard",
    origin: "textbook",
    promptFa: "ترکیب دو نکتهٔ کنکوری صفحهٔ ۹۵ کتاب: (a) فعل پس از «unless» + (b) عبارت الحاق جملهٔ شرطی:",
    promptEn: "(a) You can't buy this car unless you ___ enough money. / (b) If people eat too much food, they will get fat, ___?",
    cueHighlight: "(a) unless + فعل مثبت ← have | (b) تگ روی جواب شرط (they will get fat) ← won't they",
    options: [
      "have / won't they",
      "don't have / won't they",
      "have / don't they",
      "don't have / don't they",
    ],
    acceptedAnswers: ["have / won't they"],
    optionErrorMap: {
      1: "g12-2-2-unless-double-negative",
      2: "g12-2-2-tag-on-if-clause",
      3: "g12-2-2-unless-double-negative",
    },
    correctReasonFa:
      "در (a) پس از unless فعل مثبت (have) می‌آید و در (b) تگ روی جواب شرط «they will get fat» یعنی «won't they» ساخته می‌شود.",
    fullSentenceEn: "You can't buy this car unless you have enough money. / If people eat too much food, they will get fat, won't they?",
  },
  focusedHintFa:
    "سه چک سریع: (۱) بعد از had اسم آمده ← نوع ۲ (would/could + V1)؛ بعد از had قسمت سوم فعل آمده ← نوع ۳ (would have + P.P.)؛ (۲) بعد از unless هرگز don't/doesn't/didn't نیاور؛ (۳) بند if را خط بزن و تگ را فقط از جواب شرط بساز.",
  consolidationItems: [
    {
      id: "g12-2-2-sc2-c1",
      format: "fill-blank",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۱ (تلهٔ «had» تکی — شرطی نوع دوم: فعل ناقص مناسب جواب شرط را بنویسید):",
      promptEn: "If she had a car, she ___ drive to work.",
      cueHighlight: "«had a car» گذشتهٔ ساده (نوع ۲) است ← would / could / might (+ V1 بدون have)",
      acceptedAnswers: ["would", "could", "might"],
      itemErrorRules: [
        { errorCode: "g12-2-2-had-single-confused-with-type3", exactWrong: ["would have", "could have", "might have"], pattern: /^(?:would|could|might)\s+have$/i },
        { errorCode: "g12-2-2-mixed-type1-type2-mismatch", exactWrong: ["will", "can", "may"], pattern: /^(?:will|can|may)$/i },
      ],
      correctReasonFa:
        "چون پس از «had» اسم (a car) آمده، جمله شرطی نوع دوم است و جواب شرط «would / could / might + drive» می‌شود.",
      fullSentenceEn: "If she had a car, she would drive to work.",
    },
    {
      id: "g12-2-2-sc2-c2",
      format: "fill-blank",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۲ (تبدیل «If you don't hurry» به ساختار معادل با ادات شرط منفی):",
      promptEn: "If you don't hurry, you will miss the bus. -> ___ you hurry, you will miss the bus.",
      cueHighlight: "جایگزین «If ... not» همراه با فعل مثبت «hurry» ← Unless",
      acceptedAnswers: ["Unless"],
      itemErrorRules: [
        { errorCode: "g12-2-2-unless-double-negative", exactWrong: ["Unless not", "If", "If not"], pattern: /^(?:unless\s+not|if(?:\s+not)?)$/i },
      ],
      correctReasonFa:
        "«Unless you hurry» دقیقاً هم‌معنای «If you don't hurry» است و دیگر نیازی به فعل منفی ندارد.",
      fullSentenceEn: "Unless you hurry, you will miss the bus.",
    },
    {
      id: "g12-2-2-sc2-c3",
      format: "mcq",
      difficulty: "hard",
      origin: "textbook",
      promptFa: "تثبیت ۳ (تفکیک نوع سومِ «had had» و نوع صفرِ حقیقت علمی خط ۱۵۰۸ منبع):",
      promptEn: "(a) If she had had a car, she ___ driven to work. / (b) If you boil water, it ___ into steam.",
      cueHighlight: "(a) had had = گذشتهٔ کامل (نوع ۳) ← would have | (b) قانون علمی (نوع ۰) ← turns",
      options: ["would have / turns", "would / turns", "would have / would turn", "will have / turns"],
      acceptedAnswers: ["would have / turns"],
      optionErrorMap: {
        1: "g12-2-2-had-single-confused-with-type3",
        2: "g12-2-2-mixed-type1-type2-mismatch",
        3: "g12-2-2-mixed-type1-type2-mismatch",
      },
      correctReasonFa:
        "در (a) ساختار «had had» گذشتهٔ کامل (شرطی نوع ۳) است پس «would have» درست است؛ در (b) حقیقت علمی (شرطی نوع ۰) است پس حال ساده «turns» می‌آید.",
      fullSentenceEn: "If she had had a car, she would have driven to work. / If you boil water, it turns into steam.",
    },
  ],
};

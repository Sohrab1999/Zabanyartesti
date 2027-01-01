/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [g9-4-2] (درس ۴ پایه نهم، صفحه ۷۲ کتاب).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G9_4_2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g9-4-2-adverb-before-to-be",
    titleFa: "قرار دادن قید تکرار پیش از فعل to be",
    signalFa: "نوشتن He always is ill یا We never were tired پیش از am/is/are/was/were.",
    pattern: /\b(?:always|usually|often|sometimes|never)\s+(?:am|is|are|was|were)\b/i,
    hints: {
      hint1Fa: "فعل اصلی این جمله از خانوادهٔ to be (am/is/are/was/were) است؛ طبق قانون ۲ قید تکرار قبل از آن می‌آید یا بعد از آن؟",
      hint2Fa: "قید تکرار را دقیقاً پس از فعل to be قرار دهید.",
      finalAnswerFa: "نمونهٔ درست: He is always ill. / We were never tired at break times.",
      ruleSummaryFa: "To Be + Adverb (بعد از am/is/are/was/were).",
    },
  },
  {
    code: "g9-4-2-adverb-after-main-verb",
    titleFa: "قرار دادن قید تکرار پس از فعل اصلی (غیر to be)",
    signalFa: "نوشتن I watch always TV یا She listens never to music.",
    pattern: /\b(?:watch|watches|listen|listens|go|goes|play|plays|get|gets|study|studies|read|reads)\s+(?:always|usually|often|sometimes|never)\b/i,
    hints: {
      hint1Fa: "فعل watch/listen فعل اصلی است نه to be؛ طبق قانون ۱ قید تکرار کجا می‌نشیند؟",
      hint2Fa: "قید تکرار را دقیقاً پیش از فعل اصلی بیاورید.",
      finalAnswerFa: "نمونهٔ درست: I always watch TV in the morning. / She never listens to music.",
      ruleSummaryFa: "Adverb + Main Verb (قبل از فعل اصلی).",
    },
  },
  {
    code: "g9-4-2-adverb-before-modal-or-aux",
    titleFa: "قرار دادن قید تکرار پیش از فعل کمکی یا مدال",
    signalFa: "نوشتن He never can learn English یا I always have been tired.",
    pattern: /\b(?:always|usually|often|sometimes|never)\s+(?:can|could|will|would|should|must|might|have|has|had)\b/i,
    hints: {
      hint1Fa: "در این جمله هم فعل کمکی (can / have / will) داریم هم فعل اصلی؛ طبق قانون ۳ قید تکرار کجا قرار می‌گیرد؟",
      hint2Fa: "قید تکرار را دقیقاً میان فعل کمکی و فعل اصلی بگذارید.",
      finalAnswerFa: "نمونهٔ درست: He can never learn English. / I have always been tired in my classes.",
      ruleSummaryFa: "Auxiliary + Adverb + Main Verb (بین فعل کمکی و اصلی).",
    },
  },
  {
    code: "g9-4-2-double-negative-with-never",
    titleFa: "نفی مضاعف: آوردن doesn't / can't / wasn't همراه با never",
    signalFa: "نوشتن She doesn't never listen یا He can't never learn.",
    pattern: /\b(?:don't|doesn't|didn't|isn't|aren't|wasn't|weren't|can't|couldn't|won't|not|cannot)\s+never\b/i,
    hints: {
      hint1Fa: "کلمهٔ never خودش معنای منفی (هرگز) دارد؛ آیا در انگلیسی دو نشانهٔ منفی کنار هم می‌آیند؟",
      hint2Fa: "واژهٔ doesn't/can't/not را حذف کنید و جمله را با فعل مثبت + never بنویسید (در سوم شخص مفرد s حفظ می‌شود).",
      finalAnswerFa: "نمونهٔ درست: She never listens to music. / He can never learn English.",
      ruleSummaryFa: "پرهیز از نفی مضاعف: never بدون not/n't (She never listens).",
    },
  },
];

export const G9_4_2_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: چهار قانون طلایی جایگاه قید تکرار",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. جمله فقط فعل اصلی دارد (غیر to be)",
      choiceEn: "Subject + Adverb + Main Verb",
      cuesFa: "قید تکرار پیش از فعل اصلی می‌نشیند (با حفظ s سوم شخص مفرد)",
      exampleEn: "I always watch TV in the morning. / She never listens to music.",
    },
    {
      conditionFa: "۲. فعل اصلی جمله to be است (am/is/are/was/were)",
      choiceEn: "Subject + To Be + Adverb",
      cuesFa: "قید تکرار دقیقاً پس از to be می‌آید",
      exampleEn: "He is always ill. / We were never tired at break times.",
    },
    {
      conditionFa: "۳. فعل کمکی یا مدال همراه فعل اصلی آمده است",
      choiceEn: "Subject + Auxiliary + Adverb + Main Verb",
      cuesFa: "با have, can, must, could, would, should, might, will: دقیقاً وسط دو فعل",
      exampleEn: "He can never learn English. / I have always been tired in my classes.",
    },
    {
      conditionFa: "۴. جمله سؤالی است",
      choiceEn: "Aux + Subject + Adverb + Main Verb?",
      cuesFa: "قید تکرار پس از فاعل قرار می‌گیرد",
      exampleEn: "Why do you always get up so early? / Are you often late for class?",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "پیش از فعل اصلی در برابر پس از to be",
      leftFormulaEn: "I always watch TV. / He is always ill.",
      rightTitleFa: "خطای جابه‌جایی جایگاه قید",
      rightFormulaEn: "NOT I watch always TV. / NOT He always is ill.",
      noteFa: "نوع فعل (اصلی یا to be) جایگاه قید را تعیین می‌کند.",
    },
    {
      leftTitleFa: "میان فعل کمکی و اصلی",
      leftFormulaEn: "I have always been tired. / He can never learn.",
      rightTitleFa: "خطای قرار دادن قید پیش از کمکی",
      rightFormulaEn: "NOT I always have been tired. / NOT He never can learn.",
      noteFa: "در حضور have/can/will قید همیشه بعد از اولین فعل کمکی می‌آید.",
    },
    {
      leftTitleFa: "never بدون نفی مضاعف",
      leftFormulaEn: "She never listens to music.",
      rightTitleFa: "خطای نفی مضاعف با doesn't/can't",
      rightFormulaEn: "NOT She doesn't never listen. / NOT He can't never learn.",
      noteFa: "never خودش منفی‌ساز است و نیاز به not/n't ندارد.",
    },
  ],
  reinforcementItemIds: ["g9-4-2-ref-1", "g9-4-2-ref-2"],
};

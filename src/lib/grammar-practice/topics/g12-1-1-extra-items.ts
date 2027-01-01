/**
 * تمرین‌های تقویتی (۲ مورد برای دو چرخهٔ بازآموزی سند بالادستی: ماتریس ۸ زمان + ۵ فعل لازم کنکور)
 * و تمرین‌های انتقالی (۲ مورد: تمایز معلوم/مجهول دومفعولی و جایگاه قید حالت با پذیرش اختیاری by)
 * برای مبحث [g12-1-1] (`grade-12:g12-1-1`).
 */

import type { PracticeItem } from "../types";

export const G12_1_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-1-1-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "Hurry up! This information should ________ to Mary as soon as possible, and this book ________ into countless languages.",
    promptFa: "تقویت فوری ۱ (ترکیب تست رسمی L45 مجهول فعل ناقص + C30 امتحان نهایی خرداد ۱۴۰۱ مجهول حال کامل):",
    cueHighlight: "فعل ناقص (should + be + P.P.) ← و حال کامل مفرد (this book → has been + P.P.)",
    options: [
      "be sent / has been translated",
      "have sent / had translated",
      "being sent / has been translated",
      "be sent / were translated",
    ],
    acceptedAnswers: ["be sent / has been translated"],
    optionErrorMap: {
      1: "g12-1-1-missing-be-being-been",
      2: "g12-1-1-missing-be-being-been",
      3: "g12-1-1-aux-agreement-old-subject",
    },
    correctReasonFa: "پس از فعل ناقص should همیشه «be + P.P.» (be sent) می‌آید و برای فاعل مفرد this book در حال کامل مجهول «has been translated» درست است.",
    fullSentenceEn: "Hurry up! This information should be sent to Mary as soon as possible, and this book has been translated into countless languages.",
  },
  {
    id: "g12-1-1-ref-2",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the sentence that correctly follows the rule of the 5 high-frequency intransitive verbs (happen, occur, take place, arrive, die):",
    promptFa: "تقویت فوری ۲ (کارت ۵ فعل لازم پرتکرار کنکور — هرگز مجهول نمی‌شوند):",
    cueHighlight: "take place و arrive و die لازم‌اند ← تمام گزینه‌های مجهول را خط بزن",
    options: [
      "The ceremony took place yesterday and the guests arrived on time.",
      "The ceremony was taken place yesterday and the guests arrived on time.",
      "The ceremony took place yesterday and the guests were arrived on time.",
      "The old tree was died last winter after the heavy snow.",
    ],
    acceptedAnswers: ["The ceremony took place yesterday and the guests arrived on time."],
    optionErrorMap: {
      1: "g12-1-1-intransitive-passivized",
      2: "g12-1-1-intransitive-passivized",
      3: "g12-1-1-intransitive-passivized",
    },
    correctReasonFa: "افعال take place، arrive و die لازم‌اند و هرگز ساختار مجهول (was taken place / were arrived / was died) نمی‌گیرند.",
    fullSentenceEn: "The ceremony took place yesterday and the guests arrived on time.",
  },
];

export const G12_1_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-1-1-tr-1",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "I ________ him to drive more slowly, and his piano playing improved since he ________ regular practice.",
    promptFa: "انتقال ۱ (ترکیب دو تست کنکوری رسمی درس ۱ — `questions-lesson-1.ts` خطوط ۵۲ و ۵۳: معلوم در برابر مجهول دومفعولی):",
    cueHighlight: "در اولی «I» کننده‌کار است (معلوم: asked) ← در دومی به «he» تمرین داده شد (مجهول دومفعولی: was given)",
    options: [
      "asked / was given",
      "was asked / gave",
      "asked / gave",
      "was asked / was given",
    ],
    acceptedAnswers: ["asked / was given"],
    optionErrorMap: {
      1: "g12-1-1-missing-be-being-been",
      2: "g12-1-1-missing-be-being-been",
      3: "g12-1-1-missing-be-being-been",
    },
    correctReasonFa: "در جملهٔ اول فاعل (I) خودش از او خواست، پس معلوم «asked» درست است؛ در جملهٔ دوم به او تمرین منظم داده شد، پس مجهول دومفعولی «was given» صحیح است.",
    fullSentenceEn: "I asked him to drive more slowly, and his piano playing improved since he was given regular practice.",
  },
  {
    id: "g12-1-1-tr-2",
    difficulty: "hard",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "Passive of: Behnam ate the dinner rapidly last night. → The dinner ___ last night.",
    promptFa: "انتقال ۲ (مثال رسمی نکتهٔ ۳ — `grammar.ts` خط ۳۶۴: جایگاه قید حالت پیش یا پس از P.P. و اختیاری بودن by):",
    cueHighlight: "هم «was rapidly eaten» و هم «was eaten rapidly» (پیش یا پس از شکل سوم) کاملاً پذیرفته می‌شوند",
    acceptedAnswers: [
      "was rapidly eaten",
      "was eaten rapidly",
      "was rapidly eaten by him",
      "was eaten rapidly by him",
      "was rapidly eaten by Behnam",
      "was eaten rapidly by Behnam",
    ],
    itemErrorRules: [
      { errorCode: "g12-1-1-aux-agreement-old-subject", exactWrong: ["were rapidly eaten", "were eaten rapidly"], pattern: /^were\s+(?:rapidly\s+eaten|eaten\s+rapidly)/i },
      { errorCode: "g12-1-1-pronoun-case-error", pattern: /\bby\s+he\b/i },
      { errorCode: "g12-1-1-missing-be-being-been", exactWrong: ["was rapidly ate", "rapidly eaten", "was ate rapidly"], pattern: /(?:was\s+(?:rapidly\s+)?ate|^rapidly\s+eaten$)/i },
    ],
    correctReasonFa: "در جملهٔ مجهول، قید حالت (rapidly) معمولاً پیش از شکل سوم می‌آید (was rapidly eaten) و قرار دادن آن پس از P.P. (was eaten rapidly) نیز پذیرفته است؛ ذکر «by him / by Behnam» اختیاری است.",
    fullSentenceEn: "The dinner was rapidly eaten last night (by him).",
  },
];

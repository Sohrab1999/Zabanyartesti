/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث `[g7-4-2]` — سؤالی کردن `to be`، پاسخ کوتاه و مالکیت `'s` (پایه هفتم، درس ۴، صفحه ۷۳).
 * محور ویژه: ممنوعیت مخفف در پاسخ کوتاه مثبت (`Yes, she is.` ✓ / `Yes, she's.` ✗) در برابر مجاز بودن مخفف در پاسخ کوتاه منفی (`No, she isn't.`).
 */

import type { SpecialCaseModule } from "../types";

export const G7_4_2_SPECIAL_CASE: SpecialCaseModule = {
  id: "g7-4-2-sc-no-contraction-positive-short-answer",
  titleFa: "مورد ویژه: ممنوعیت مخفف در پاسخ کوتاه مثبت در برابر پاسخ کوتاه منفی",
  sourceRefFa: "کتاب پایه هفتم (Prospect 1 — درس ۴، صفحه ۷۳: پاسخ کوتاه مثبت با ضمیر فاعلی و فعل کامل)",
  generalRuleFa:
    "در جمله‌های خبری عادی انگلیسی می‌توانیم ضمیر فاعلی و فعل to be را مخفف کنیم (مانند she is ← she's یا I am ← I'm).",
  specialConditionFa:
    "در پاسخ کوتاه مثبت (Yes, she is. / Yes, he is. / Yes, I am.) مخفف کردن فعل به هیچ وجه مجاز نیست و باید شکل کامل فعل بیاید؛ اما در پاسخ کوتاه منفی (No, she isn't. / No, he isn't.) مخفف کردن کاملاً رایج و درست است.",
  generalLabelFa: "پاسخ کوتاه درست:",
  specialLabelFa: "تلهٔ رایج (نادرست):",
  comparisons: [
    {
      generalEn: "Yes, she is. / No, she isn't.",
      specialEn: "NOT Yes, she's.",
      noteFa: "در پاسخ کوتاه مثبت بعد از Yes, شکل کامل is می‌آید و مخفف she's نادرست است؛ در منفی No, she isn't. مجاز است.",
      origin: "textbook",
    },
    {
      generalEn: "Yes, he is. / Yes, I am.",
      specialEn: "NOT Yes, he's. / NOT Yes, I'm.",
      noteFa: "برای همهٔ ضمیرها (I / he / she / it / we / you / they) در پاسخ کوتاه مثبت شکل کامل am / is / are الزامی است.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g7-4-2-sc1-diag",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "Is that your father? — Choose the correct positive short answer:",
    promptFa: "کدام پاسخ کوتاه مثبت برای سؤال Is that your father? کاملاً درست است؟",
    cueHighlight: "پاسخ کوتاه مثبت: ضمیر فاعلی he + شکل کامل is (بدون مخفف)",
    options: ["Yes, he's.", "Yes, he is.", "Yes, my father is.", "Yes, she is."],
    acceptedAnswers: ["Yes, he is."],
    optionErrorMap: {
      0: "g7-4-2-contracted-positive-short-answer",
      2: "g7-4-2-noun-instead-of-pronoun-in-short-answer",
      3: "g7-4-2-noun-instead-of-pronoun-in-short-answer",
    },
    correctReasonFa: "در پاسخ کوتاه مثبت هم به جای اسم (your father) ضمیر he می‌آید و هم فعل is به شکل کامل (بدون مخفف) نوشته می‌شود: Yes, he is.",
    fullSentenceEn: "Is that your father? — Yes, he is.",
  },
  focusedHintFa:
    "این یک پاسخ کوتاه مثبت است: پس از Yes, و ضمیر فاعلی he نباید مخفف he's بنویسیم؛ شکل کامل فعل یعنی is را انتخاب کن (Yes, he is.).",
  consolidationItems: [
    {
      id: "g7-4-2-sc1-c1",
      difficulty: "medium",
      format: "mcq",
      origin: "supplementary",
      promptEn: "Are you a student? — Choose the correct positive short answer:",
      promptFa: "کدام پاسخ کوتاه مثبت برای سؤال Are you a student? کاملاً درست است؟",
      cueHighlight: "سؤال با Are you ← پاسخ کوتاه مثبت با ضمیر I و شکل کامل am",
      options: ["Yes, I'm.", "Yes, I am.", "Yes, you are.", "Yes, student is."],
      acceptedAnswers: ["Yes, I am."],
      optionErrorMap: {
        0: "g7-4-2-contracted-positive-short-answer",
        2: "g7-4-2-noun-instead-of-pronoun-in-short-answer",
        3: "g7-4-2-noun-instead-of-pronoun-in-short-answer",
      },
      correctReasonFa: "در پاسخ کوتاه مثبت به Are you...? از ضمیر I همراه با شکل کامل am استفاده می‌کنیم و مخفف I'm نادرست است: Yes, I am.",
      fullSentenceEn: "Are you a student? — Yes, I am.",
    },
    {
      id: "g7-4-2-sc1-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Is Sara your sister? — Yes, ___.",
      promptFa: "پاسخ کوتاه مثبت را با ضمیر فاعلی مناسب و شکل کامل فعل بنویسید (دو کلمه):",
      cueHighlight: "Sara ← ضمیر she + شکل کامل is (بدون مخفف)",
      acceptedAnswers: ["she is"],
      itemErrorRules: [
        {
          errorCode: "g7-4-2-contracted-positive-short-answer",
          exactWrong: ["she's", "Yes, she's", "he's"],
          pattern: /^(?:yes\s*,?\s*)?(?:she's|he's|it's|i'm)$/i,
        },
        {
          errorCode: "g7-4-2-noun-instead-of-pronoun-in-short-answer",
          exactWrong: ["Sara is", "my sister is", "your sister is", "sister is", "he is"],
          pattern: /^(?:sara|my\s+sister|your\s+sister|sister)\s+is$/i,
        },
      ],
      correctReasonFa: "به جای نام Sara ضمیر فاعلی she و سپس شکل کامل فعل is را می‌آوریم: Yes, she is.",
      fullSentenceEn: "Is Sara your sister? — Yes, she is.",
    },
  ],
};

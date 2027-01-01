/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۱ برای مبحث [g11-3-3] (`grade-11:g11-3-3`):
 * نکتهٔ ۶ و کاربرد ۱۰ منبع (`grammar.ts` خطوط ۱۳۳۰–۱۳۴۰ و ۱۴۰۱–۱۴۰۴):
 * دو معنای `make` (وادار کردن + V1 در برابر ساختن برای هدف + to V1)، حالت مجهول `was made to V1`،
 * قانون `let + obj + V1` و دوجوابی مجازِ `help + obj + (to) V1`.
 */

import type { SpecialCaseModule } from "../module-types";

export const G11_3_3_SPECIAL_CASE_MAKE_LET_HELP: SpecialCaseModule = {
  id: "g11-3-3-sc-make-let-help",
  titleFa: "مورد ویژه ۱: دو معنای make، حالت مجهول آن، let بدون to و دوجوابی help",
  sourceRefFa: "کتاب جامع زبان یازدهم — درس ۳، صفحات ۹۸ و ۹۹ (`grammar.ts` کاربرد ۱۰ و نکتهٔ ۶)",
  generalRuleFa:
    "در حالت عادی، فعل دوم پس از افعال و ساختارها با «to + V1» می‌آید؛ اما پس از افعال let (اجازه دادن) و make (به معنای مجبور/وادار کردن در حالت معلوم)، فعل دوم بدون «to» و به‌صورت شکل ساده (V1) می‌آید.",
  specialConditionFa:
    "سه استثنای کلیدی منبع: (۱) اگر make به معنای «ساختن/تولید کردن» باشد برای بیان هدف با «to + V1» می‌آید (make robots to help)؛ (۲) در حالت مجهول (was/were made، کاربرد ۱۰ و پیش‌درآمد پایه دوازدهم) دوباره «to + V1» می‌آید (was made to leave)؛ (۳) پس از help هر دو صورت «V1» و «to + V1» کاملاً درست است.",
  generalLabelFa: "make سببی / let (معلوم ← V1 بدون to)",
  specialLabelFa: "make تولیدی / مجهول (to + V1) و help دوجوابی",
  comparisons: [
    {
      generalEn: "The teacher didn't let the students speak at the class.",
      specialEn: "Raman helped me repair / to repair my car.",
      noteFa: "مثال‌های رسمی خط ۱۴۰۳ منبع: پس از let همیشه V1 بدون to می‌آید، اما پس از help هر دو صورت repair و to repair درست‌اند.",
      origin: "textbook",
    },
    {
      generalEn: "The coach made the players run faster.",
      specialEn: "The factory makes machines to clean the air.",
      noteFa: "تقابل دو معنای make (نکتهٔ ۶): وادار کردن بازیکنان ← run (ساده)، ساختن ماشین برای هدف ← to clean (مصدر با to).",
      origin: "supplementary",
    },
    {
      generalEn: "They made the noisy students leave the class.",
      specialEn: "They were forced to leave the class quickly. / He was made to leave.",
      noteFa: "مثال رسمی خط ۱۳۳۸ (کاربرد ۱۰): پس از ساختار مجهول (were forced / was made) همیشه مصدر با «to + V1» می‌آید.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g11-3-3-sc1-diag",
    format: "mcq",
    difficulty: "medium",
    origin: "supplementary",
    promptFa: "بر اساس دو معنای make در نکتهٔ ۶ منبع، کدام جفت پاسخ برای هر دو جمله درست است؟",
    promptEn: "My parents made me ________. / They make special glasses ________ workers' eyes.",
    cueHighlight: "جمله اول: make = وادار کردن (V1) ← جمله دوم: make = ساختن برای هدف (to + V1)",
    options: [
      "apologize / to protect",
      "to apologize / protect",
      "to apologize / to protect",
      "apologizing / protecting",
    ],
    acceptedAnswers: ["apologize / to protect"],
    optionErrorMap: {
      1: "g11-3-3-to-after-make-let",
      2: "g11-3-3-to-after-make-let",
      3: "g11-3-3-conjugated-after-to",
    },
    correctReasonFa:
      "در جملهٔ اول make به معنای «وادار کردن» است پس مصدر بدون to (apologize) می‌آید؛ در جملهٔ دوم به معنای «ساختن عینک برای هدف» است پس مصدر با to (to protect) صحیح است.",
    fullSentenceEn: "My parents made me apologize. / They make special glasses to protect workers' eyes.",
  },
  focusedHintFa:
    "پیش از حذف «to» بعد از make، معنا و معلوم/مجهول بودن جمله را چک کن: «make + انسان» (وادار کردن معلوم) = V1؛ «make + کالا» (ساختن برای هدف) یا حالت مجهول «was made» = to + V1؛ و بعد از help هر دو شکل مجاز است.",
  consolidationItems: [
    {
      id: "g11-3-3-sc1-c1",
      format: "fill-blank",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۱ (دوجوابی مجازِ help در نکتهٔ ۶ — هر دو صورت V1 و to V1 پذیرفته می‌شوند):",
      promptEn: "Ali helped me ___ (carry) the heavy bags upstairs.",
      cueHighlight: "پس از help + object هر دو شکل carry و to carry کاملاً درست‌اند",
      acceptedAnswers: ["carry", "to carry"],
      itemErrorRules: [
        { errorCode: "g11-3-3-conjugated-after-to", exactWrong: ["carrying", "to carrying", "carried", "carries"], pattern: /^(?:to\s+)?carr(?:ying|ied|ies)$/i },
      ],
      correctReasonFa:
        "طبق توجه ۱ نکتهٔ ۶ منبع، پس از فعل help هر دو صورت «carry» و «to carry» کاملاً درست و مجاز هستند.",
      fullSentenceEn: "Ali helped me (to) carry the heavy bags upstairs.",
    },
    {
      id: "g11-3-3-sc1-c2",
      format: "mcq",
      difficulty: "hard",
      origin: "supplementary",
      promptFa: "تثبیت ۲ (تقابل let معلوم با حالت مجهول was made):",
      promptEn: "My father didn't let me ________ out late, and my brother was made ________ his room.",
      cueHighlight: "let + me + V1 (بدون to) ← اما was made (مجهول) + to V1",
      options: [
        "go / to clean",
        "to go / clean",
        "to go / to clean",
        "going / cleaning",
      ],
      acceptedAnswers: ["go / to clean"],
      optionErrorMap: {
        1: "g11-3-3-to-after-make-let",
        2: "g11-3-3-to-after-make-let",
        3: "g11-3-3-conjugated-after-to",
      },
      correctReasonFa:
        "پس از let همیشه مصدر ساده بدون to (go) می‌آید؛ اما پس از ساختار مجهول was made (کاربرد ۱۰ منبع) همیشه مصدر با to (to clean) به کار می‌رود.",
      fullSentenceEn: "My father didn't let me go out late, and my brother was made to clean his room.",
    },
  ],
};

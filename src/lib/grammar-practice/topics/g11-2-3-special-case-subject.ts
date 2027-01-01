/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۱ برای مبحث [g11-2-3] (`grade-11:g11-2-3`):
 * مطابقت شمار فعل با ۱ اسم مصدر (حتی با مفعول جمع یا درون بند پیرو) در برابر ۲ اسم مصدر متصل با `and`،
 * و تمایز متمم فاعلی (`My favorite hobby is hiking.`) از زمان حال استمراری (`They are studying English now.`).
 */

import type { SpecialCaseModule } from "../module-types";

export const G11_2_3_SPECIAL_CASE_SUBJECT: SpecialCaseModule = {
  id: "g11-2-3-sc-subject-agreement-and-complement",
  titleFa: "مورد ویژه ۱: دو اسم مصدر با and (فعل جمع)، فاعل مصدری با مفعول جمع و متمم فاعلی",
  sourceRefFa: "کتاب جامع زبان یازدهم — درس ۲، صفحات ۶۷ و ۶۸ (`grammar.ts` خطوط ۸۴۱–۸۵۴ و ۹۳۴–۹۳۹)",
  generalRuleFa:
    "یک اسم مصدر در نقش فاعل (چه ابتدای جمله و چه ابتدای بند پیرو مانند I think that learning...) همیشه یک فعالیت واحد محسوب می‌شود و حتی اگر مفعول جمع در میان آن بیاید، فعل مفرد می‌گیرد.",
  specialConditionFa:
    "شرط ویژهٔ ۱ (نکتهٔ کنکوری منبع): هرگاه دو اسم مصدر جداگانه با «and» در جایگاه فاعل به هم وصل شوند، فاعل جمع است و فعل «جمع» می‌گیرد (Fishing and swimming are...). شرط ویژهٔ ۲ (خطوط ۹۳۴–۹۳۹): در جملهٔ «My favorite hobby is hiking.» عبارت «is hiking» زمان حال استمراری نیست، بلکه اسم مصدر در نقش «متمم فاعلی» است (معادل Hiking is my favorite hobby).",
  generalLabelFa: "۱ اسم مصدر (مفرد) / متمم فاعلی",
  specialLabelFa: "۲ اسم مصدر با and (جمع) / حال استمراری",
  comparisons: [
    {
      generalEn: "Swimming in this part of the river is very dangerous. Be careful!",
      specialEn: "Fishing and swimming are my favorite hobbies.",
      noteFa: "یک اسم مصدر ← فعل مفرد (is)؛ دو اسم مصدر متصل با and ← فعل جمع (are).",
      origin: "textbook",
    },
    {
      generalEn: "I think that learning a foreign language isn't difficult.",
      specialEn: "Eating too many sweets causes health problems. (NOT: cause)",
      noteFa: "اسم مصدر درون بند پیرو (that learning...) یا همراه مفعول جمع (sweets) همچنان فاعل مفرد است.",
      origin: "textbook",
    },
    {
      generalEn: "My favorite hobby is hiking. (= Hiking is my favorite hobby.)",
      specialEn: "They are studying English now. (Present Continuous)",
      noteFa: "«سرگرمی» خودش کوهنوردی نمی‌کند پس hiking متمم فاعلی است؛ اما در جملهٔ دوم They عمل مطالعه را در لحظه انجام می‌دهند.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g11-2-3-sc1-diag",
    format: "mcq",
    difficulty: "hard",
    origin: "supplementary",
    promptFa: "کدام جمله هم از نظر مطابقت شمار فعل با فاعل‌های مصدری و هم از نظر ساختار کاملاً «درست» است؟",
    promptEn: "Choose the sentence with completely correct subject-verb agreement:",
    cueHighlight: "1 Gerund (Reading books) → is | 2 Gerunds (fishing and swimming) → are",
    options: [
      "Reading books is useful, and fishing and swimming are my favorite hobbies.",
      "Reading books are useful, and fishing and swimming are my favorite hobbies.",
      "Reading books is useful, and fishing and swimming is my favorite hobbies.",
      "Reading books are useful, and fishing and swimming was my favorite hobbies.",
    ],
    acceptedAnswers: ["Reading books is useful, and fishing and swimming are my favorite hobbies."],
    optionErrorMap: {
      1: "g11-2-3-plural-verb-for-single",
      2: "g11-2-3-singular-verb-for-two",
      3: "g11-2-3-plural-verb-for-single",
    },
    correctReasonFa:
      "در بخش اول هستهٔ فاعل یک اسم مصدر (Reading) است پس با وجود مفعول جمع books فعل مفرد «is» می‌آید؛ در بخش دوم دو اسم مصدر (fishing and swimming) با and به هم وصل شده‌اند پس فعل جمع «are» درست است.",
    fullSentenceEn: "Reading books is useful, and fishing and swimming are my favorite hobbies.",
  },
  focusedHintFa:
    "هسته‌های اسم مصدر را بشمارید: در «Reading books» فقط یک فعالیت (Reading) هستهٔ فاعل است (books مفعول آن است) ← فعل مفرد (is). در «fishing and swimming» دو فعالیت جداگانه با and آمده‌اند ← فعل جمع (are).",
  consolidationItems: [
    {
      id: "g11-2-3-sc1-c1",
      format: "fill-blank",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۱ (یک اسم مصدر با مفعول جمع — فعل اصلی سوم‌شخص مفرد): شکل درست فعل relax را بنویسید.",
      promptEn: "Watching cartoons ___ (relax) me after school.",
      cueHighlight: "Watching (۱ اسم مصدر) → فعل سوم‌شخص مفرد (relaxes)",
      acceptedAnswers: ["relaxes"],
      itemErrorRules: [
        { errorCode: "g11-2-3-plural-verb-for-single", exactWrong: ["relax", "are relaxing"], pattern: /^(?:relax|are\s+relaxing)$/i },
        { errorCode: "g11-2-3-to-inf-after-gerund-verb", exactWrong: ["relaxing", "to relax"], pattern: /^(?:relaxing|to\s+relax)$/i },
      ],
      correctReasonFa: "هستهٔ فاعل یک اسم مصدر (Watching) است نه cartoons؛ پس در زمان حال ساده فعل سوم‌شخص مفرد (relaxes) می‌آید.",
      fullSentenceEn: "Watching cartoons relaxes me after school.",
    },
    {
      id: "g11-2-3-sc1-c2",
      format: "fill-blank",
      difficulty: "hard",
      origin: "supplementary",
      promptFa: "تثبیت ۲ (دو اسم مصدر متصل با and — فعل جمع): شکل درست فعل take را بنویسید.",
      promptEn: "Reading novels and writing stories ___ (take) a lot of time.",
      cueHighlight: "Reading novels and writing stories (۲ اسم مصدر با and) → فعل جمع (take)",
      acceptedAnswers: ["take"],
      itemErrorRules: [
        { errorCode: "g11-2-3-singular-verb-for-two", exactWrong: ["takes", "is taking", "has taken"], pattern: /^(?:takes|is\s+taking|has\s+taken)$/i },
      ],
      correctReasonFa: "دو اسم مصدر جداگانه (Reading novels و writing stories) با and به هم متصل شده‌اند؛ پس فاعل جمع است و فعل بدون s (take) درست است.",
      fullSentenceEn: "Reading novels and writing stories take a lot of time.",
    },
  ],
};

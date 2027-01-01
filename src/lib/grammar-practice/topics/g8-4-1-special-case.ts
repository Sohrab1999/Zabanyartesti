/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [g8-4-1] (صفحهٔ ۴۰ کتاب):
 * استثنای حرف تعریف the flu در برابر a headache/toothache + استثناهای تلفظی ch -> /k/ و ea -> /e/.
 */

import type { SpecialCaseModule } from "../types";

export const G8_4_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "g8-4-1-sc-the-flu-and-ch-ea-exceptions",
  titleFa: "مورد ویژه: تقابل a headache با the flu و استثناهای تلفظی ch=/k/ و ea=/e/",
  sourceRefFa: "کتاب پایه هشتم (Prospect 2 — درس ۴، صفحهٔ ۴۰: بیماری‌ها و نکات تلفظی ch و ea)",
  generalRuleFa:
    "نام اغلب دردهای درس ۴ با حرف تعریف a می‌آید (a headache, a toothache)؛ همچنین به‌طور معمول ترکیب ch صدای «چ» (chair) و ترکیب ea صدای «ای» (tea) دارد.",
  specialConditionFa:
    "شرط ویژهٔ منبع: (۱) واژهٔ flu به جای a با the می‌آید (I have the flu.)؛ (۲) ترکیب ch در واژه‌های school, backache, mechanic, zucchini, stomachache صدای /k/ («ک») و ترکیب ea در واژه‌های headache, bread, health, sweater, weather صدای /e/ («اِ» کوتاه) می‌دهد.",
  generalLabelFa: "قاعدهٔ عمومی (دردها با a و تلفظ معمول ch/ea):",
  specialLabelFa: "استثنای درس ۴ (the flu و گروه آوایی ch=/k/ و ea=/e/):",
  comparisons: [
    {
      generalEn: "I have a headache. / chair (ch = /tʃ/)",
      specialEn: "I have the flu. / backache (ch = /k/)",
      noteFa: "در صفحهٔ ۴۰ کتاب: I have a headache با a آمده، اما برای آنفلوانزا I have the flu نوشته شده است؛ همچنین backache مثل school با /k/ تلفظ می‌شود.",
      origin: "textbook",
    },
    {
      generalEn: "tea / meat (ea = /iː/)",
      specialEn: "headache / bread / weather (ea = /e/)",
      noteFa: "حروف ea در کلمه‌های headache، bread، health، sweater و weather صدای /e/ کوتاه (مثل «بْرِد») می‌دهند.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g8-4-1-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "A: What's the problem? — B: I have ___ flu.",
    promptFa: "مطابق مثال صفحهٔ ۴۰ کتاب، کدام حرف تعریف پیش از flu درست است؟",
    cueHighlight: "دقت کنید: flu جزو استثناهای درس است و مثل headache از a استفاده نمی‌کند",
    options: ["the", "a", "an", "no article"],
    acceptedAnswers: ["the"],
    optionErrorMap: {
      1: "g8-4-1-missing-a-or-the-before-illness",
      2: "g8-4-1-missing-a-or-the-before-illness",
      3: "g8-4-1-missing-a-or-the-before-illness",
    },
    correctReasonFa: "طبق مثال دقیق کتاب (I have the flu.) برای آنفلوانزا همیشه the flu به کار می‌رود.",
    fullSentenceEn: "I have the flu.",
  },
  focusedHintFa:
    "یادآوری: کلمهٔ flu همیشه با the می‌آید (the flu) و هر کلمه‌ای که پسوند -ache دارد (backache / stomachache) با صدای «ک» تلفظ می‌شود.",
  consolidationItems: [
    {
      id: "g8-4-1-sc1-c1",
      difficulty: "medium",
      format: "mcq",
      origin: "textbook",
      promptEn: "Which word has the /k/ sound for 'ch' (like 'school')?",
      promptFa: "تثبیت ۱ (تلفظ ch): در کدام کلمه ترکیب ch صدای «ک» (/k/) می‌دهد؟",
      cueHighlight: "گروه ۵گانهٔ کتاب: school, backache, mechanic, zucchini, stomachache",
      options: ["stomachache", "chair", "teacher", "watch"],
      acceptedAnswers: ["stomachache"],
      optionErrorMap: {
        1: "g8-4-1-wrong-pronunciation-group",
        2: "g8-4-1-wrong-pronunciation-group",
        3: "g8-4-1-wrong-pronunciation-group",
      },
      correctReasonFa: "در کلمهٔ stomachache (مانند backache و school) حروف ch صدای «ک» (/k/) می‌دهند.",
      fullSentenceEn: "In stomachache, ch sounds like /k/.",
    },
    {
      id: "g8-4-1-sc1-c2",
      difficulty: "hard",
      format: "fill-blank",
      origin: "textbook",
      promptEn: "A: What's ___? — B: I have a toothache.",
      promptFa: "تثبیت ۲ (مکالمه): عبارت پرسش سلامتی درس ۴ را با یکی از سه صورت درست تکمیل کنید (wrong / the matter / the problem):",
      cueHighlight: "هر سه عبارت What's wrong? / What's the matter? / What's the problem? درست و هم‌معنا هستند",
      acceptedAnswers: ["wrong", "the matter", "the problem"],
      itemErrorRules: [
        { errorCode: "g8-4-1-yes-no-for-whats-wrong", exactWrong: ["ok", "all right", "yes", "no"], pattern: /^(?:ok|all\s+right|yes|no)$/i },
      ],
      correctReasonFa: "برای پرسیدن مشکل سلامتی هر سه عبارت What's wrong? / What's the matter? / What's the problem? درست هستند.",
      fullSentenceEn: "What's the matter?",
    },
  ],
};

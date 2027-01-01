/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۱ برای مبحث [g12-1-1] (`grade-12:g12-1-1`):
 * خط قرمز ۲۸ فعل لازم ص ۲۷ (بدون `understand`)، کاربرد `with` برای عامل غیرانسان/پوشش،
 * و نکات ۴ تا ۷ منبع (`being + P.P.`، `to be + P.P.` و قاعدهٔ `Passive + to V1`).
 */

import type { SpecialCaseModule } from "../module-types";

export const G12_1_1_SPECIAL_CASE_INTRANSITIVE_NONFINITE: SpecialCaseModule = {
  id: "g12-1-1-sc-intransitive-and-nonfinite",
  titleFa: "مورد ویژه ۱: افعال لازم مجهول‌ناپذیر، حرف اضافهٔ with و مجهولِ being / to be + P.P. و Passive + to V1",
  sourceRefFa: "کتاب جامع Vision Three — درس ۱، صفحات ۲۷، ۲۹ و ۳۴ (`grammar.ts` جدول افعال لازم و نکات ۴ تا ۷)",
  generalRuleFa:
    "در حالت کلی، هر جملهٔ معلوم دارای مفعول با الگوی «مفعول + شکل مناسب to be + P.P. + (by + عامل)» مجهول می‌شود و فعلِ پس از افعالی مانند like/enjoy معمولاً به صورت V-ing می‌آید.",
  specialConditionFa:
    "چهار استثنای کلیدی کنکور: (۱) ۲۸ فعل لازم جدول ص ۲۷ (happen, occur, take place, arrive, die, appear, disappear, fall, rise, seem, belong, ...) مفعول ندارند و هرگز مجهول نمی‌شوند؛ (۲) برای عامل غیرانسان یا مادهٔ پوشش‌دهنده به جای by از with استفاده می‌شود (covered with snow)؛ (۳) مجهول اسم مصدر و فعل پس از حروف اضافه «being + P.P.» و مجهول مصدر با to «to be + P.P.» است؛ (۴) بعد از هر ساختار مجهول، فعل بعدی همیشه «to + V1» است (were forced to leave).",
  generalLabelFa: "مجهول عادی با فعل متعدی و عامل انسانی (by)",
  specialLabelFa: "فعل لازم (معلوم) / عامل غیرانسان (with) / being & to be + P.P. / Passive + to V1",
  comparisons: [
    {
      generalEn: "The book was written in his hometown last year (by him).",
      specialEn: "The accident happened last night. / The yard was covered with snow.",
      noteFa: "فعل لازم happen هرگز was happened نمی‌شود؛ و برای پوشش برف (عامل غیرانسان) از with استفاده می‌شود (مثال خط ۱۶۹ منبع).",
      origin: "textbook",
    },
    {
      generalEn: "I like my father taking me to the zoo.",
      specialEn: "I like being taken to the zoo by my father. / He is looking forward to being sent to a mission.",
      noteFa: "مثال‌های رسمی خطوط ۳۷۷ و ۴۱۴ منبع (نکات ۴ و ۷): مجهول اسم مصدر و فعل پس از حرف اضافه با «being + P.P.» ساخته می‌شود.",
      origin: "textbook",
    },
    {
      generalEn: "My father wanted my brother to post the letter yesterday.",
      specialEn: "My father wanted the letter to be posted yesterday. / They were forced to leave the class quickly.",
      noteFa: "مثال‌های رسمی خطوط ۳۹۰ و ۴۰۲ منبع (نکات ۵ و ۶): مجهول مصدر با to = «to be + P.P.» و فعل بعد از ساختار مجهول همیشه «to + V1» است.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g12-1-1-sc1-diag",
    format: "mcq",
    difficulty: "hard",
    origin: "supplementary",
    promptFa: "بر اساس خط قرمز افعال لازم و نکات ۶ و ۷ منبع، کدام جمله از نظر گرامری کاملاً درست است؟",
    promptEn: "Choose the ONLY grammatically correct sentence:",
    cueHighlight: "بررسی کن: occur لازم است؟ بعد از look forward to چه می‌آید؟ بعد از were forced چه شکلی می‌آید؟",
    options: [
      "A strange thing was occurred yesterday.",
      "He is looking forward to being sent to Shiraz.",
      "They were forced leaving the room quickly.",
      "The yard was covered by snow last winter.",
    ],
    acceptedAnswers: ["He is looking forward to being sent to Shiraz."],
    optionErrorMap: {
      0: "g12-1-1-intransitive-passivized",
      2: "g12-1-1-missing-be-being-been",
      3: "g12-1-1-by-instead-of-with-instrument",
    },
    correctReasonFa:
      "فعل occur لازم است و مجهول نمی‌شود؛ بعد از ساختار مجهول were forced باید to leave بیاید؛ برای پوشش برف with snow درست است؛ بنابراین پس از حرف اضافهٔ to در look forward to ساختار «being sent» کاملاً درست است.",
    fullSentenceEn: "He is looking forward to being sent to Shiraz.",
  },
  focusedHintFa:
    "سه چک سریع کنکوری: (۱) occur/happen/arrive/die لازم‌اند ← هرگز مجهول نکن؛ (۲) پس از حرف اضافه (مثل look forward to) مجهول با «being + P.P.» است؛ (۳) پس از ساختار مجهول (were forced) همیشه «to + V1» بیاور.",
  consolidationItems: [
    {
      id: "g12-1-1-sc1-c1",
      format: "mcq",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۱ (نکتهٔ ۴ مجهول اسم مصدر + نکتهٔ with برای پوشش برف):",
      promptEn: "I like ________ to the museum by my uncle, and the yard ________ snow.",
      cueHighlight: "like + being + P.P. (مجهول اسم مصدر) ← covered with snow (عامل غیرانسان)",
      options: [
        "being taken / was covered with",
        "to taking / was covered by",
        "been taken / was covered by",
        "taking / covered with",
      ],
      acceptedAnswers: ["being taken / was covered with"],
      optionErrorMap: {
        1: "g12-1-1-by-instead-of-with-instrument",
        2: "g12-1-1-by-instead-of-with-instrument",
        3: "g12-1-1-missing-be-being-been",
      },
      correctReasonFa:
        "برای مجهول کردن اسم مصدر پس از like از «being taken» و برای پوشش برف (عامل غیرانسان) از «was covered with» استفاده می‌شود.",
      fullSentenceEn: "I like being taken to the museum by my uncle, and the yard was covered with snow.",
    },
    {
      id: "g12-1-1-sc1-c2",
      format: "mcq",
      difficulty: "hard",
      origin: "supplementary",
      promptFa: "تثبیت ۲ (نکتهٔ ۵ مجهول مصدر با to + خط قرمز فعل لازم happen):",
      promptEn: "My father wanted the report ________ before noon, and the accident ________ at midnight.",
      cueHighlight: "wanted + object + to be + P.P. ← فعل لازم happen فقط به صورت معلوم (happened)",
      options: [
        "to be sent / happened",
        "to be sent / was happened",
        "to send / happened",
        "being sent / was happened",
      ],
      acceptedAnswers: ["to be sent / happened"],
      optionErrorMap: {
        1: "g12-1-1-intransitive-passivized",
        2: "g12-1-1-missing-be-being-been",
        3: "g12-1-1-intransitive-passivized",
      },
      correctReasonFa:
        "مجهول مصدر با to پس از want به صورت «to be sent» ساخته می‌شود و فعل happen لازم است و هرگز was happened نمی‌شود.",
      fullSentenceEn: "My father wanted the report to be sent before noon, and the accident happened at midnight.",
    },
    {
      id: "g12-1-1-sc1-c3",
      format: "mcq",
      difficulty: "hard",
      origin: "supplementary",
      promptFa: "تثبیت ۳ (نکتهٔ ۶ «Passive + to V1» + خط قرمز فعل لازم occur):",
      promptEn: "The students were forced ________ the hall early because a small fire ________ suddenly.",
      cueHighlight: "ساختار مجهول (were forced) + to + V1 ← فعل لازم occur فقط معلوم (occurred)",
      options: [
        "to leave / occurred",
        "leaving / occurred",
        "to leave / was occurred",
        "leave / was occurred",
      ],
      acceptedAnswers: ["to leave / occurred"],
      optionErrorMap: {
        1: "g12-1-1-missing-be-being-been",
        2: "g12-1-1-intransitive-passivized",
        3: "g12-1-1-intransitive-passivized",
      },
      correctReasonFa:
        "بعد از هر ساختار مجهول (were forced) فعل بعدی همیشه مصدر با to است (to leave) و فعل occur لازم بوده و فقط به صورت معلوم (occurred) می‌آید.",
      fullSentenceEn: "The students were forced to leave the hall early because a small fire occurred suddenly.",
    },
  ],
};

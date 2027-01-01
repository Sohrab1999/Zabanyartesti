/**
 * ۵ تمرین اصلی پیشرفته (`q6..q10`) مبحث [g12-3-2] — مجهول افعال ناقص (`Modal Passive`).
 * شامل تلهٔ حذف «be» با ۳ گزینهٔ هم‌کد برای بازآموزی (`q6`) + ۳ تست رسمی (`L58`، `L66`، `L63`) + مرتب‌سازی+استدلال (`q10`).
 */

import type { PracticeItem } from "../types";

export const G12_3_2_ADVANCED_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-3-2-q6",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Structure Check: Choose the ONLY sentence with a complete modal passive (no missing 'be'):",
    promptFa: "کدام جمله قالب قفل‌شدهٔ `[Modal] + [be] + [P.P.]` را بدون خطای حذف «be» رعایت کرده است؟",
    cueHighlight: "خط قرمز تستی: Modal + P.P. بدون «be» همیشه غلط است!",
    options: [
      "The parents should called by the principal.",
      "Some useful information must found in this dictionary.",
      "Solar panels can be installed on the roofs of houses.",
      "Renewable energy must used more widely.",
    ],
    acceptedAnswers: ["Solar panels can be installed on the roofs of houses."],
    optionErrorMap: {
      0: "g12-3-2-missing-be",
      1: "g12-3-2-missing-be",
      3: "g12-3-2-missing-be",
    },
    correctReasonFa:
      "تنها «can be installed» حضور «be» را میان فعل ناقص و شکل سوم رعایت کرده است؛ هر سه گزینهٔ دیگر «be» را جا انداخته‌اند.",
    fullSentenceEn: "Solar panels can be installed on the roofs of houses.",
  },
  {
    id: "g12-3-2-q7",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "I believe that this discussion ________ an end to before something serious happens.",
    promptFa: "تست رسمی درس ۳ (ص ۱۴۹ کتاب، خط ۵۸ — عبارت `put an end to` و الزام فوری): کدام گزینه درست است؟",
    cueHighlight: "this discussion (پذیرنده) + before something serious happens (الزام قوی) ← must be put (an end to)",
    options: ["can be put", "must be put", "may be put", "should put"],
    acceptedAnswers: ["must be put"],
    optionErrorMap: {
      0: "g12-3-2-wrong-modal-meaning",
      2: "g12-3-2-wrong-modal-meaning",
      3: "g12-3-2-active-for-passive",
    },
    correctReasonFa:
      "بافت هشداردهندهٔ «before something serious happens» بیانگر الزام قوی است و «this discussion» پذیرندهٔ عمل است؛ پس «must be put (an end to)» درست است.",
    fullSentenceEn: "I believe that this discussion must be put an end to before something serious happens.",
  },
  {
    id: "g12-3-2-q8",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "I believe more apartments must ________ to the workers.",
    promptFa: "تست کنکوری رسمی درس ۳ (ص ۱۵۰ کتاب، خط ۶۶ — دو فعل مجهول موازی با `and`): کدام گزینه درست است؟",
    cueHighlight: "must + be + P.P. (built) + and + P.P. (given) — «be» تکرار نمی‌شود ولی هر دو P.P. هستند",
    options: ["be built and given", "be built and give", "be built given", "built and give"],
    acceptedAnswers: ["be built and given"],
    optionErrorMap: {
      1: "g12-3-2-v1-instead-of-pp",
      2: "g12-3-2-v1-instead-of-pp",
      3: "g12-3-2-missing-be",
    },
    correctReasonFa:
      "هر دو فعل زیر چتر «must be» قرار دارند؛ پس «be» یک بار پیش از فعل اول می‌آید و هر دو فعل به شکل سوم می‌روند: «be built and given».",
    fullSentenceEn: "I believe more apartments must be built and given to the workers.",
  },
  {
    id: "g12-3-2-q9",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "I have heard that a new house ________ next to ours next year.",
    promptFa: "تست کنکوری رسمی درس ۳ (ص ۱۵۰ کتاب، خط ۶۳ — تلهٔ `could be build` و قید `next year`): کدام گزینه درست است؟",
    cueHighlight: "could be build (Modal + be + V1 = خط قرمز!) | next year + مجهول ← is going to be built",
    options: ["must build", "could be build", "is going to be built", "has been built"],
    acceptedAnswers: ["is going to be built"],
    optionErrorMap: {
      0: "g12-3-2-active-for-passive",
      1: "g12-3-2-v1-instead-of-pp",
      3: "g12-3-2-wrong-modal-meaning",
    },
    correctReasonFa:
      "گزینهٔ «must build» معلوم است، گزینهٔ «could be build» خط قرمز `Modal + be + V1` دارد و «has been built» با «next year» ناسازگار است؛ پس «is going to be built» درست است.",
    fullSentenceEn: "I have heard that a new house is going to be built next to ours next year.",
  },
  {
    id: "g12-3-2-q10",
    difficulty: "hard",
    format: "word-order",
    origin: "textbook",
    promptEn: "Arrange the chunks to form the parallel modal passive sentence from Lesson 3 (line 66):",
    promptFa: "قطعات جملهٔ مجهول دوفعلی (برگرفته از تست کنکوری خط ۶۶ منبع) را به ترتیب دقیق کنار هم بچینید:",
    cueHighlight: "More apartments + must be built + and given + to the workers.",
    wordBank: ["and given", "More apartments", "to the workers.", "must be built"],
    acceptedAnswers: [
      "More apartments must be built and given to the workers.",
      "More apartments must be built and given to the workers",
    ],
    itemErrorRules: [
      { errorCode: "g12-3-2-v1-instead-of-pp", pattern: /and\s+give\b/i },
    ],
    reasoningQuestionFa: "کدام دو شرط در ساختن این جملهٔ مجهول دوفعلی رعایت شده است؟",
    reasoningChoicesFa: [
      "پس از فعل ناقص «must»، یک «be» آمده و هر دو فعلِ دو سوی «and» شکل سوم (built and given) هستند",
      "بعد از «and» باید دوباره «must» و شکل سادهٔ فعل (give) بیاید",
      "چون «apartments» جمع است، باید به‌جای «be» از «are» استفاده کرد",
    ],
    correctReasonFa:
      "تست خط ۶۶ ص ۱۵۰ منبع: «More apartments must be built and given to the workers.» ترتیب دقیق مفعول + فعل ناقص + be + دو شکل سوم هم‌پایه است.",
    fullSentenceEn: "More apartments must be built and given to the workers.",
  },
];

/**
 * ۵ تمرین اصلی نخست (`q1..q5`) مبحث [g12-3-2] — مجهول افعال ناقص (`Modal Passive`).
 * شامل ۳ تست عینی رسمی منبع (`L55`، امتحان نهایی خرداد ۱۴۰۱ `COMP L31`، `L57`) + تبدیل بلوک ۸ و جملهٔ تکمیلی درس ۳.
 */

import type { PracticeItem } from "../types";

export const G12_3_2_CORE_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-3-2-q1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "Some useful information on how to use this dictionary ________ at the beginning of the book.",
    promptFa: "تست رسمی درس ۳ (ص ۱۴۹ کتاب، خط ۵۵): فاعل «Some useful information» پذیرندهٔ عمل است؛ کدام گزینه درست است؟",
    cueHighlight: "اطلاعات «پیدا می‌شود» (مجهول) ← can be found (تلهٔ must found فاقد be است)",
    options: ["can find", "must found", "must find", "can be found"],
    acceptedAnswers: ["can be found"],
    optionErrorMap: {
      0: "g12-3-2-active-for-passive",
      1: "g12-3-2-missing-be",
      2: "g12-3-2-active-for-passive",
    },
    correctReasonFa:
      "اطلاعات پذیرندهٔ عمل است (مجهول) و پس از فعل ناقص حضور «be + P.P.» الزامی است: «can be found» (گزینهٔ must found به‌علت حذف be غلط است).",
    fullSentenceEn: "Some useful information on how to use this dictionary can be found at the beginning of the book.",
  },
  {
    id: "g12-3-2-q2",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "A: This summer is really hot and lots of animals are in danger. B: Something ________ about global warming, or some types of animals will die out.",
    promptFa: "سؤال رسمی امتحان نهایی خرداد ۱۴۰۱ (خط ۳۱ منبع جامع): برای «Something» به‌عنوان پذیرندهٔ عمل چه ساختاری لازم است؟",
    cueHighlight: "Something (پذیرندهٔ عمل) + توصیه/ضرورت ← should be done",
    options: ["must do", "were done", "should be done", "are doing"],
    acceptedAnswers: ["should be done"],
    optionErrorMap: {
      0: "g12-3-2-active-for-passive",
      1: "g12-3-2-wrong-modal-meaning",
      3: "g12-3-2-active-for-passive",
    },
    correctReasonFa:
      "توضیح رسمی کلید امتحان نهایی خرداد ۱۴۰۱: مجهول با افعال ناقص (`should be + شکل سوم فعل`) برای «Something» می‌شود «should be done».",
    fullSentenceEn: "Something should be done about global warming, or some types of animals will die out.",
  },
  {
    id: "g12-3-2-q3",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "You really ________ TV too much because it may have harmful effects on your vision.",
    promptFa: "تست رسمی درس ۳ (ص ۱۴۹ کتاب، خط ۵۷): فاعل «You» کننده‌کار است و بافت جمله توصیهٔ سلامتی است؛ کدام گزینه درست است؟",
    cueHighlight: "You (کننده‌کار = معلوم) + توصیهٔ سلامتی (harmful effects) ← should not watch",
    options: ["can not watch", "may not watch", "should not watch", "must be watched"],
    acceptedAnswers: ["should not watch"],
    optionErrorMap: {
      0: "g12-3-2-wrong-modal-meaning",
      1: "g12-3-2-wrong-modal-meaning",
      3: "g12-3-2-active-for-passive",
    },
    correctReasonFa:
      "چون «You» خودش تلویزیون تماشا می‌کند جمله معلوم است (نه must be watched) و برای توصیهٔ سلامتی «should not watch» دقیق‌ترین معناست.",
    fullSentenceEn: "You really should not watch TV too much because it may have harmful effects on your vision.",
  },
  {
    id: "g12-3-2-q4",
    difficulty: "easy",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "The parents ________ by the principal. (should / call)",
    promptFa: "مثال رسمی بلوک ۸ منبع (`g12-1-1` خطوط ۳۰۲–۳۰۳): جملهٔ «The principal should call the parents.» را به مجهول تبدیل کنید:",
    cueHighlight: "Object (The parents) + Modal (should) + be + P.P. (called)",
    acceptedAnswers: ["should be called"],
    itemErrorRules: [
      { errorCode: "g12-3-2-missing-be", exactWrong: ["should called"], pattern: /^should\s+called$/i },
      { errorCode: "g12-3-2-v1-instead-of-pp", exactWrong: ["should be call"], pattern: /^should\s+be\s+call$/i },
      { errorCode: "g12-3-2-active-for-passive", exactWrong: ["should call"], pattern: /^should\s+call$/i },
    ],
    correctReasonFa: "طبق فرمول بلوک ۸ (`Object + Modal + be + P.P.`)، تبدیل دقیق می‌شود «should be called».",
    fullSentenceEn: "The parents should be called by the principal.",
  },
  {
    id: "g12-3-2-q5",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Clean water ________ because it is a vital natural resource. (must / not / waste)",
    promptFa: "مجهول منفی با فعل ناقص (تکمیلی — همسو با موضوع درس ۳ `Renewable Energy`؛ مخفف منفی نیز پذیرفته می‌شود):",
    cueHighlight: "Modal + not + be + P.P. (must not be wasted / mustn't be wasted)",
    acceptedAnswers: ["must not be wasted", "mustn't be wasted", "should not be wasted", "shouldn't be wasted"],
    itemErrorRules: [
      { errorCode: "g12-3-2-missing-be", pattern: /^(?:must|should)(?:n't|\s+not)\s+wasted$/i },
      { errorCode: "g12-3-2-v1-instead-of-pp", pattern: /^(?:must|should)(?:n't|\s+not)\s+be\s+waste$/i },
      { errorCode: "g12-3-2-active-for-passive", pattern: /^(?:must|should)(?:n't|\s+not)\s+waste$/i },
    ],
    correctReasonFa: "در مجهول منفی، «not» پس از فعل ناقص و پیش از «be + P.P.» می‌آید: «must not be wasted / mustn't be wasted».",
    fullSentenceEn: "Clean water must not be wasted because it is a vital natural resource.",
  },
];

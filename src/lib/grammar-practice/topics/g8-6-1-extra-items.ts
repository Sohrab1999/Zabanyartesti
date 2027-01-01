/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای [g8-6-1].
 */

import type { PracticeItem } from "../types";

export const G8_6_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g8-6-1-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "A: Is it snowy in winter? — B: No, ___.",
    promptFa: "تمرین تقویتی ۱ (پاسخ کوتاه آب‌وهوا): کدام پاسخ منفی کوتاه مطابق صفحهٔ ۵۹ کتاب درست است؟",
    cueHighlight: "سؤال با Is it پرسیده شده است؛ مراقب تلهٔ there isn't یا doesn't باشید",
    options: ["it isn't", "there isn't", "it doesn't", "it is"],
    acceptedAnswers: ["it isn't"],
    optionErrorMap: {
      1: "g8-6-1-missing-it-or-using-there-for-weather",
      2: "g8-6-1-missing-it-or-using-there-for-weather",
    },
    correctReasonFa: "پاسخ کوتاه منفی به پرسش Is it...? همیشه به شکل No, it isn't. نوشته می‌شود.",
    fullSentenceEn: "No, it isn't.",
  },
  {
    id: "g8-6-1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "It's ___ (sun) and hot in summer.",
    promptFa: "تمرین تقویتی ۲ (تشدید صفت هوا): شکل صفت درست از واژهٔ sun را با املای دقیق بنویسید:",
    cueHighlight: "فراموش نکنید پیش از افزودن -y به sun حرف پایانی دو برابر می‌شود",
    acceptedAnswers: ["sunny"],
    itemErrorRules: [
      { errorCode: "g8-6-1-noun-instead-of-weather-adj", exactWrong: ["sun", "suny"], pattern: /^(?:sun|suny)$/i },
    ],
    correctReasonFa: "با دو برابر شدن حرف n از اسم sun صفت sunny ساخته می‌شود: It's sunny and hot in summer.",
    fullSentenceEn: "It's sunny and hot in summer.",
  },
];

export const G8_6_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g8-6-1-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Which sentence has NO grammar mistake?",
    promptFa: "تمرین انتقالی ۱ (شکار تله‌ها): کدام جمله از نظر ضمیر آب‌وهوا، صفت هوا و حرف اضافهٔ فصل کاملاً درست است؟",
    cueHighlight: "سه گزینه دارای تله‌های There is cloudy، اسم wind یا حرف اضافهٔ on autumn هستند",
    options: [
      "It's windy and cloudy in autumn.",
      "There is cloudy and windy in autumn.",
      "It's wind and cloudy in autumn.",
      "It's windy and cloudy on autumn.",
    ],
    acceptedAnswers: ["It's windy and cloudy in autumn."],
    optionErrorMap: {
      1: "g8-6-1-missing-it-or-using-there-for-weather",
      2: "g8-6-1-noun-instead-of-weather-adj",
      3: "g8-6-1-wrong-preposition-before-season",
    },
    correctReasonFa: "جملهٔ نخست با It's، دو صفت -y-دار (windy و cloudy) و حرف اضافهٔ درست in پیش از autumn کاملاً استاندارد است.",
    fullSentenceEn: "It's windy and cloudy in autumn.",
  },
  {
    id: "g8-6-1-tr-2",
    difficulty: "hard",
    format: "word-order",
    origin: "textbook",
    caseSensitive: true,
    promptEn: "Order the blocks to form the exact village description sentence from Lesson 6:",
    promptFa: "تمرین انتقالی ۲: واژه‌های زیر را مرتب کنید تا جملهٔ توصیف روستای امیرآباد در صفحهٔ ۵۹ کتاب ساخته شود:",
    cueHighlight: "ساختار توصیف روستا: It's + a mountain village + with many farms + and a river + .",
    wordBank: ["with many farms", "a mountain village", "It's", "and a river", "."],
    acceptedAnswers: [
      "It's a mountain village with many farms and a river.",
      "It's a mountain village with many farms and a river .",
      "It's a mountain village with many farms and a river",
    ],
    correctReasonFa: "ترتیب دقیق جملهٔ توصیف روستا عبارت است از: It's a mountain village with many farms and a river.",
    fullSentenceEn: "It's a mountain village with many farms and a river.",
  },
];

/**
 * تمرین‌های تقویتی پس از بازآموزی (`reinforcementItems`) و تمرین‌های انتقالی پس از پلهٔ ۳ (`transferItems`)
 * برای مبحث [l2-g1] (`vision-one:l2-g1`) — برگرفته از تست‌های واقعی درس ۲ و نکتهٔ کنکوری خط ۲۰۴.
 */

import type { PracticeItem } from "../types";

export const V1_L2_G1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-l2-g1-ref-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Which sport is ___ dangerous of all the sports in the Olympics?",
    promptFa: "نشانهٔ صفت برترین را برای dangerous در حضور عبارت of all انتخاب کنید.",
    cueHighlight: "___ dangerous of all",
    options: ["the most", "least", "more", "many"],
    acceptedAnswers: ["the most"],
    optionErrorMap: {
      1: "l2g1-missing-the-in-superlative",
      2: "l2g1-wrong-degree-for-cue",
      3: "l2g1-wrong-degree-for-cue",
    },
    correctReasonFa: "عبارت of all نشانهٔ صفت برترین است و چون dangerous چندبخشی است، ساختار درست the most dangerous می‌باشد.",
    fullSentenceEn: "Which sport is the most dangerous of all the sports in the Olympics?",
  },
  {
    id: "v1-l2-g1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "My ___ (elder / older) sister is a doctor, and she is ___ (much / very) taller than me. (دو واژه را با / بنویس)",
    promptFa: "نکتهٔ کنکوری elder پیش از عضو خانواده و تشدیدکنندهٔ مجاز پیش از taller را با / بنویسید.",
    cueHighlight: "My ___ sister (بدون than) · ___ taller than",
    acceptedAnswers: ["elder / much", "elder / a lot", "elder/much", "elder/a lot", "elder, much", "elder, a lot"],
    itemErrorRules: [
      { errorCode: "l2g1-very-before-comparative", pattern: /\bvery\b/i },
      { errorCode: "l2g1-double-comparative", pattern: /\bmore\b/i },
      { errorCode: "l2g1-ed-ing-with-er-or-elder-with-than", exactWrong: ["older / much", "older/much", "older / a lot", "older/a lot"] },
    ],
    correctReasonFa: "پیش از اسم عضو خانواده بدون than از elder (elder sister) و پیش از صفت برتری taller از much یا a lot استفاده می‌کنیم.",
    fullSentenceEn: "My elder sister is a doctor, and she is much taller than me.",
  },
];

export const V1_L2_G1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-l2-g1-tr-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "The man is 70 kilos. The woman is 67 kilos. The man is ___ the woman.",
    promptFa: "با توجه به مقایسهٔ دو نفر (۷۰ کیلو در برابر ۶۷ کیلو)، ساختار برتری دقیق را انتخاب کنید.",
    cueHighlight: "70 kilos vs 67 kilos · دو نفر",
    options: ["heavier than", "the heaviest", "as heavy as", "heavier"],
    acceptedAnswers: ["heavier than"],
    optionErrorMap: {
      1: "l2g1-wrong-degree-for-cue",
      2: "l2g1-wrong-degree-for-cue",
      3: "l2g1-wrong-degree-for-cue",
    },
    correctReasonFa: "برای مقایسهٔ دو نفر از صفت برتری همراه با than استفاده می‌شود و y در heavy به i تبدیل می‌گردد: heavier than.",
    fullSentenceEn: "The man is 70 kilos. The woman is 67 kilos. The man is heavier than the woman.",
  },
  {
    id: "v1-l2-g1-tr-2",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "There are many cheap things in the shop, but the cake is ___ thing of all.",
    promptFa: "با توجه به عبارت of all، شکل برترین صفت یک‌بخشی cheap را انتخاب کنید.",
    cueHighlight: "___ thing of all",
    options: ["the cheapest", "cheap", "cheaper than", "cheaper"],
    acceptedAnswers: ["the cheapest"],
    optionErrorMap: {
      1: "l2g1-wrong-degree-for-cue",
      2: "l2g1-wrong-degree-for-cue",
      3: "l2g1-wrong-degree-for-cue",
    },
    correctReasonFa: "عبارت of all نشان می‌دهد کیک با همهٔ اجناس مغازه مقایسه شده؛ پس صفت برترین همراه با the یعنی the cheapest درست است.",
    fullSentenceEn: "There are many cheap things in the shop, but the cake is the cheapest thing of all.",
  },
];

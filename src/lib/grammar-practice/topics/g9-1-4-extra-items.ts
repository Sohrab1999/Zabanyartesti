/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای [g9-1-4].
 */

import type { PracticeItem } from "../types";

export const G9_1_4_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-1-4-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "___ an eraser in the classroom.",
    promptFa: "تمرین تقویتی ۱: برای وجود داشتن یک پاک‌کن (مفرد قابل‌شمارش) کدام گزینه درست است؟",
    cueHighlight: "an eraser یک اسم مفرد قابل‌شمارش است",
    options: ["There is", "There are", "These are", "Those are"],
    acceptedAnswers: ["There is"],
    correctReasonFa: "برای اسم مفرد قابل‌شمارش (an eraser) از There is استفاده می‌کنیم.",
    fullSentenceEn: "There is an eraser in the classroom.",
  },
  {
    id: "g9-1-4-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "Write the plural form of box:",
    promptFa: "تمرین تقویتی ۲: شکل جمع کلمهٔ box را بنویسید:",
    cueHighlight: "اسم‌های مختوم به x برای جمع بستن -es می‌گیرند",
    acceptedAnswers: ["boxes"],
    itemErrorRules: [
      { errorCode: "g9-1-4-wrong-es-or-radioes", exactWrong: ["boxs"], pattern: /^boxs$/i },
    ],
    correctReasonFa: "چون box به x ختم می‌شود، هنگام جمع بستن -es می‌گیرد: boxes.",
    fullSentenceEn: "These boxes are heavy.",
  },
];

export const G9_1_4_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-1-4-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "There ___ any milk in the glass.",
    promptFa: "تمرین انتقالی ۱: برای جملهٔ منفی با اسم غیرقابل‌شمارش milk کدام گزینه درست است؟",
    cueHighlight: "milk غیرقابل‌شمارش است و نیاز به فعل مفرد منفی دارد",
    options: ["isn't", "aren't", "are", "were"],
    acceptedAnswers: ["isn't"],
    optionErrorMap: {
      1: "g9-1-4-there-are-with-uncountable",
      2: "g9-1-4-there-are-with-uncountable",
    },
    correctReasonFa: "شیر (milk) غیرقابل‌شمارش و مفرد است؛ پس در منفی isn't می‌گیرد: There isn't any milk in the glass.",
    fullSentenceEn: "There isn't any milk in the glass.",
  },
  {
    id: "g9-1-4-tr-2",
    difficulty: "hard",
    format: "word-order",
    origin: "textbook",
    caseSensitive: true,
    promptEn: "Order the blocks to form the question about water in the jug:",
    promptFa: "تمرین انتقالی ۲: واژه‌ها را مرتب کنید تا سؤال «آیا آب در کوزه هست؟» ساخته شود:",
    cueHighlight: "با اسم غیرقابل‌شمارش water سؤال را با Is there آغاز کنید",
    wordBank: ["water", "there", "jug", "any", "Is", "in", "the", "?"],
    acceptedAnswers: [
      "Is there any water in the jug?",
      "Is there any water in the jug ?",
      "Is there any water in the jug",
    ],
    correctReasonFa: "چون water غیرقابل‌شمارش است، ساختار درست سؤالی Is there any water in the jug? است.",
    fullSentenceEn: "Is there any water in the jug?",
  },
];

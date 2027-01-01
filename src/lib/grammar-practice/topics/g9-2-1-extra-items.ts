/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای [g9-2-1].
 */

import type { PracticeItem } from "../types";

export const G9_2_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-2-1-ref-1",
    difficulty: "easy",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "He isn't ___ (come) to the party tonight.",
    promptFa: "تمرین تقویتی ۱: شکل درست -ing فعل come را بنویسید:",
    cueHighlight: "فعل come به e خاموش ختم می‌شود",
    acceptedAnswers: ["coming"],
    itemErrorRules: [
      { errorCode: "g9-2-1-keeping-final-e-before-ing", exactWrong: ["comeing"], pattern: /^comeing$/i },
    ],
    correctReasonFa: "با حذف e پایانی از come شکل درست coming ساخته می‌شود: He isn't coming.",
    fullSentenceEn: "He isn't coming.",
  },
  {
    id: "g9-2-1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "I'm ___ (run) in the park at present.",
    promptFa: "تمرین تقویتی ۲: شکل درست -ing فعل run را بنویسید:",
    cueHighlight: "run الگوی CVC (u+n) دارد",
    acceptedAnswers: ["running"],
    itemErrorRules: [
      { errorCode: "g9-2-1-not-doubling-cvc-consonant", exactWrong: ["runing"], pattern: /^runing$/i },
    ],
    correctReasonFa: "چون run الگوی CVC دارد، حرف n تکرار می‌شود: I'm running.",
    fullSentenceEn: "I'm running.",
  },
];

export const G9_2_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-2-1-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Listen! Someone ___ on the door.",
    promptFa: "تمرین انتقالی ۱: با توجه به نشانهٔ Listen! در ابتدای جمله، کدام گزینه درست است؟",
    cueHighlight: "Listen! نشانهٔ کار در حال انجام در همین لحظه است",
    options: ["is knocking", "are knocking", "knocking", "does knock"],
    acceptedAnswers: ["is knocking"],
    optionErrorMap: {
      2: "g9-2-1-missing-be-or-wrong-auxiliary",
      3: "g9-2-1-missing-be-or-wrong-auxiliary",
    },
    correctReasonFa: "پس از Listen! و با فاعل مفرد Someone، حال استمراری is knocking درست است.",
    fullSentenceEn: "Listen! Someone is knocking on the door.",
  },
  {
    id: "g9-2-1-tr-2",
    difficulty: "hard",
    format: "word-order",
    origin: "supplementary",
    caseSensitive: true,
    promptEn: "Order the blocks to form a correct present continuous question with swim:",
    promptFa: "تمرین انتقالی ۲: واژه‌ها را مرتب کنید تا سؤال «آیا آن‌ها همین الان در استخر شنا می‌کنند؟» ساخته شود:",
    cueHighlight: "سؤال حال استمراری با Are آغاز می‌شود و swim با دو m نوشته می‌شود",
    wordBank: ["swimming", "Are", "they", "in", "the", "pool", "right now", "?"],
    acceptedAnswers: [
      "Are they swimming in the pool right now?",
      "Are they swimming in the pool right now ?",
      "Are they swimming in the pool right now",
    ],
    correctReasonFa: "ساختار درست سؤالی حال استمراری: Are they swimming in the pool right now?",
    fullSentenceEn: "Are they swimming in the pool right now?",
  },
];

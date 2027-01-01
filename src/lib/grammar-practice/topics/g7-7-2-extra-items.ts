/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای `[g7-7-2]`.
 */

import type { PracticeItem } from "../types";

export const G7_7_2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-7-2-ref-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the English equivalent of: Isfahan, Bahar Street, No. 8",
    promptFa: "تمرین تقویتی ۱: معادل انگلیسی «اصفهان، خیابان بهار، پلاک ۸» کدام گزینه است؟",
    cueHighlight: "کوچک‌ترین واحد (8) ← نام خیابان (Bahar) + Street ← شهر (Isfahan.)",
    options: [
      "8 Bahar Street, Isfahan.",
      "Isfahan, Bahar Street, 8.",
      "Isfahan, 8 Bahar Street.",
      "8 Street Bahar, Isfahan.",
    ],
    acceptedAnswers: ["8 Bahar Street, Isfahan."],
    optionErrorMap: {
      1: "g7-7-2-persian-address-order",
      2: "g7-7-2-persian-address-order",
      3: "g7-7-2-street-before-name",
    },
    correctReasonFa: "ترتیب انگلیسی از پلاک (8) به نام خیابان + Street (Bahar Street) و سپس شهر (Isfahan.) است.",
    fullSentenceEn: "8 Bahar Street, Isfahan.",
  },
  {
    id: "g7-7-2-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Tehran, Azadi Street, No. 24 -> ___",
    promptFa: "تمرین تقویتی ۲: آدرس «تهران، خیابان آزادی، پلاک ۲۴» را به انگلیسی بنویسید:",
    cueHighlight: "پلاک (24) اول جمله و Street بعد از Azadi",
    acceptedAnswers: ["24 Azadi Street, Tehran.", "24 Azadi Street, Tehran"],
    itemErrorRules: [
      {
        errorCode: "g7-7-2-street-before-name",
        exactWrong: ["24 Street Azadi, Tehran", "24 Street Azadi, Tehran."],
        pattern: /\bstreet\s+azadi\b/i,
      },
      {
        errorCode: "g7-7-2-persian-address-order",
        exactWrong: ["Tehran, Azadi Street, 24", "Tehran, Azadi Street, 24.", "Tehran, 24 Azadi Street."],
        pattern: /^tehran|\b24\.?$/i,
      },
    ],
    correctReasonFa: "آدرس درست انگلیسی از پلاک ۲۴ شروع شده و به تهران ختم می‌شود: 24 Azadi Street, Tehran.",
    fullSentenceEn: "24 Azadi Street, Tehran.",
  },
];

export const G7_7_2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-7-2-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "How do you read the phone number 804-2901?",
    promptFa: "تمرین انتقالی ۱: خوانش انگلیسی شماره تلفن 804-2901 کدام است؟",
    cueHighlight: "هر رقم تک‌به‌تک و هر دو صفر به‌شکل O",
    options: [
      "eight – O – four – two – nine – O – one",
      "eighty-four – twenty-nine – O – one",
      "eight – O – four – twenty-nine – O – one",
      "eight hundred four – two – nine – O – one",
    ],
    acceptedAnswers: ["eight – O – four – two – nine – O – one"],
    optionErrorMap: {
      1: "g7-7-2-reading-phone-as-multi-digit",
      2: "g7-7-2-reading-phone-as-multi-digit",
      3: "g7-7-2-reading-phone-as-multi-digit",
    },
    correctReasonFa: "تمامی ۷ رقم یک‌به‌یک و صفرها به صورت O خوانده می‌شوند: eight – O – four – two – nine – O – one.",
    fullSentenceEn: "eight – O – four – two – nine – O – one",
  },
  {
    id: "g7-7-2-tr-2",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Which address places Street and the city in the correct English order?",
    promptFa: "تمرین انتقالی ۲: کدام آدرس از نظر جایگاه Street و ترتیب واحدها کاملاً درست است؟",
    cueHighlight: "پلاک + نام خیابان + Street + ویرگول + شهر",
    options: [
      "12 Ferdowsi Street, Tehran.",
      "12 Street Ferdowsi, Tehran.",
      "Tehran, Ferdowsi Street, 12.",
      "Ferdowsi Street, Tehran, 12.",
    ],
    acceptedAnswers: ["12 Ferdowsi Street, Tehran."],
    optionErrorMap: {
      1: "g7-7-2-street-before-name",
      2: "g7-7-2-persian-address-order",
      3: "g7-7-2-persian-address-order",
    },
    correctReasonFa: "پلاک 12 در ابتدا، نام خیابان قبل از Street و شهر Tehran در انتها قرار می‌گیرد: 12 Ferdowsi Street, Tehran.",
    fullSentenceEn: "12 Ferdowsi Street, Tehran.",
  },
];

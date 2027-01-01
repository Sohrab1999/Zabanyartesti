/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای [g9-1-1].
 */

import type { PracticeItem } from "../types";

export const G9_1_1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-1-1-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "Sara is absent today. I think ___ is sick.",
    promptFa: "تمرین تقویتی ۱: مطابق مثال صفحهٔ ۱۷ کتاب، ضمیر فاعلی درست به‌جای «Sara» را انتخاب کنید:",
    cueHighlight: "سارا مؤنث مفرد و غایب است؛ ضمیر فاعلی متناظر آن چیست؟",
    options: ["she", "he", "it", "they"],
    acceptedAnswers: ["she"],
    optionErrorMap: {
      1: "g9-1-1-he-she-for-unknown-animal",
    },
    correctReasonFa: "برای شخص مؤنث مفرد (Sara) از ضمیر فاعلی she استفاده می‌کنیم.",
    fullSentenceEn: "Sara is absent today. I think she is sick.",
  },
  {
    id: "g9-1-1-ref-2",
    difficulty: "medium",
    format: "word-order",
    origin: "supplementary",
    caseSensitive: true,
    promptEn: "Order the blocks using Place -> Time:",
    promptFa: "تمرین تقویتی ۲: واژه‌ها را با ترتیب درست انگلیسی (قید مکان پیش از قید زمان) مرتب کنید:",
    cueHighlight: "در انگلیسی ابتدا قید مکان (in the park) و سپس قید زمان (every day) می‌آید",
    wordBank: ["every day", "in the park", "plays", "He", "."],
    acceptedAnswers: [
      "He plays in the park every day.",
      "He plays in the park every day .",
      "He plays in the park every day",
    ],
    correctReasonFa: "قید مکان (in the park) حتماً پیش از قید زمان (every day) می‌آید: He plays in the park every day.",
    fullSentenceEn: "He plays in the park every day.",
  },
];

export const G9_1_1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-1-1-tr-1",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Look at the clock! ___ is 8 o'clock now.",
    promptFa: "تمرین انتقالی ۱ (کاربرد It برای زمان): جای‌خالی را با ضمیر فاعلی مناسب برای بیان ساعت کامل کنید:",
    cueHighlight: "طبق نکتهٔ صفحهٔ ۱۷ کتاب، برای بیان زمان و ساعت چه ضمیر فاعلی‌ای به کار می‌رود؟",
    acceptedAnswers: ["It", "it"],
    correctReasonFa: "برای بیان ساعت و زمان همیشه از ضمیر فاعلی It استفاده می‌کنیم: It is 8 o'clock now.",
    fullSentenceEn: "Look at the clock! It is 8 o'clock now.",
  },
  {
    id: "g9-1-1-tr-2",
    difficulty: "hard",
    format: "word-order",
    origin: "supplementary",
    caseSensitive: true,
    promptEn: "Order the blocks to form a Yes/No question with Aux + S + V + O + M + P + T:",
    promptFa: "تمرین انتقالی ۲: واژه‌ها را مرتب کنید تا یک پرسش کامل با فعل کمکی و هر سه قید ساخته شود:",
    cueHighlight: "ترتیب پرسشی: فعل کمکی (Can) + فاعل (she) + فعل (speak) + مفعول (English) + حالت + مکان + زمان + ?",
    wordBank: ["every morning", "in class", "Can", "clearly", "speak", "English", "she", "?"],
    acceptedAnswers: [
      "Can she speak English clearly in class every morning?",
      "Can she speak English clearly in class every morning ?",
      "Can she speak English clearly in class every morning",
    ],
    correctReasonFa: "در سؤال با فعل کمکی، Can پیش از she می‌آید و سه قید پایان جمله به ترتیب clearly -> in class -> every morning چیده می‌شوند.",
    fullSentenceEn: "Can she speak English clearly in class every morning?",
  },
];

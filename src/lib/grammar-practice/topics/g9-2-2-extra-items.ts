/**
 * تمرین‌های تقویتی (Reinforcement) پس از بازآموزی و انتقالی (Transfer) پس از پلهٔ ۳ برای [g9-2-2].
 */

import type { PracticeItem } from "../types";

export const G9_2_2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-2-2-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "Choose the correct English phrase for \"درب کلاس\":",
    promptFa: "تمرین تقویتی ۱: برای ترکیب «درب کلاس» (شیء به شیء) کدام گزینه درست است؟",
    cueHighlight: "کلاس و درب هر دو شیء بی‌جان هستند -> of",
    options: ["The door of the class", "The class's door", "The class of the door", "Classes' door"],
    acceptedAnswers: ["The door of the class"],
    optionErrorMap: {
      1: "g9-2-2-using-s-for-inanimate-objects",
      2: "g9-2-2-reversed-order-in-of-or-s",
    },
    correctReasonFa: "برای تعلق شیء به شیء از of با ترتیب هم‌جهت فارسی استفاده می‌کنیم: The door of the class.",
    fullSentenceEn: "The door of the class is closed.",
  },
  {
    id: "g9-2-2-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "Write the plural possessive form for \"قلاده‌های سگ‌ها\" (dogs + collars):",
    promptFa: "تمرین تقویتی ۲: شکل مالکیت جمع برای «قلاده‌های سگ‌ها» را بنویسید:",
    cueHighlight: "dogs جمع است و به s ختم می‌شود؛ فقط آپاستروف بگذارید",
    acceptedAnswers: ["Dogs' collars", "dogs' collars"],
    itemErrorRules: [
      { errorCode: "g9-2-2-double-s-on-plural-nouns", exactWrong: ["Dogs's collars", "dogs's collars"], pattern: /dogs's/i },
    ],
    correctReasonFa: "اسم جمعِ مختوم به s فقط یک آپاستروف می‌گیرد: Dogs' collars.",
    fullSentenceEn: "The dogs' collars are blue.",
  },
];

export const G9_2_2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g9-2-2-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the correct phrase for \"تاریخ ایران\" (country):",
    promptFa: "تمرین انتقالی ۱: مطابق متن کتاب که کشورها را نیز جزو کاربرد 's آورده، کدام گزینه درست است؟",
    cueHighlight: "متن کتاب: اشخاص، حیوانات، کشورها و سازمان‌ها با 's می‌آیند",
    options: ["Iran's history", "history's Iran", "the Iran of the history", "Irans' history"],
    acceptedAnswers: ["Iran's history"],
    optionErrorMap: {
      1: "g9-2-2-reversed-order-in-of-or-s",
    },
    correctReasonFa: "طبق متن کتاب، برای کشورها نیز از 's استفاده می‌کنیم: Iran's history.",
    fullSentenceEn: "Iran's history is very rich.",
  },
  {
    id: "g9-2-2-tr-2",
    difficulty: "hard",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "Write the English phrase for \"پنجره‌های اتاق\":",
    promptFa: "تمرین انتقالی ۲: عبارت «پنجره‌های اتاق» را با الگوی درست مالکیت اشیاء بنویسید:",
    cueHighlight: "هر دو اسم شیء بی‌جان هستند: the + جزء + of + the + کل",
    acceptedAnswers: ["the windows of the room", "The windows of the room"],
    itemErrorRules: [
      { errorCode: "g9-2-2-using-s-for-inanimate-objects", exactWrong: ["the room's windows", "room's windows"], pattern: /room's\s+windows/i },
    ],
    correctReasonFa: "برای تعلق شیء به شیء از of استفاده می‌کنیم: the windows of the room.",
    fullSentenceEn: "The windows of the room are clean.",
  },
];

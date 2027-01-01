/**
 * تمرین‌های تقویتی (۲ مورد پس از بازآموزی هدف و make/let) و تمرین‌های انتقالی (۲ مورد)
 * برای مبحث [g11-3-3] (`grade-11:g11-3-3`) با پوشش خط ۱۳۹۸، ۱۴۱۵، ۱۳۳۸ و تست L67 منبع.
 */

import type { PracticeItem } from "../types";

export const G11_3_3_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g11-3-3-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "Yesterday, he went to the library ________ study his lessons there.",
    promptFa: "تقویت فوری ۱ (مثال رسمی خط ۱۳۹۸ منبع — آزمون یک‌ثانیه‌ای: بلافاصله بعد از جای خالی فعل ساده study آمده است):",
    cueHighlight: "بلافاصله پس از جای خالی فعل ساده (study) آمده ← ساختار هدف عبارتی (in order to)",
    options: ["in order to", "so that", "in order that", "so that to"],
    acceptedAnswers: ["in order to"],
    optionErrorMap: {
      1: "g11-3-3-so-that-vs-in-order-to",
      2: "g11-3-3-so-that-vs-in-order-to",
      3: "g11-3-3-so-that-vs-in-order-to",
    },
    correctReasonFa: "چون بلافاصله پس از جای خالی فقط شکل سادهٔ فعل (study) بدون فاعل آمده است، ساختار هدف عبارتی in order to (یا so as to / to) درست است.",
    fullSentenceEn: "Yesterday, he went to the library in order to study his lessons there.",
  },
  {
    id: "g11-3-3-ref-2",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "The coach made the players ________ faster before the final match.",
    promptFa: "تقویت فوری ۲ (نکتهٔ ۶ منبع — make به معنای وادار کردن در حالت معلوم بدون to):",
    cueHighlight: "make + انسان (وادار کردن در حالت معلوم) → شکل سادهٔ فعل (V1) بدون to",
    options: ["run", "to run", "running", "ran"],
    acceptedAnswers: ["run"],
    optionErrorMap: {
      1: "g11-3-3-to-after-make-let",
      2: "g11-3-3-conjugated-after-to",
      3: "g11-3-3-conjugated-after-to",
    },
    correctReasonFa: "در این جمله make به معنای «وادار کردن» در حالت معلوم است؛ پس فعل دوم بدون to و به‌صورت ساده (run) می‌آید.",
    fullSentenceEn: "The coach made the players run faster before the final match.",
  },
];

export const G11_3_3_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g11-3-3-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Do you really think this water is safe ________? I stopped for a minute ________ a newspaper.",
    promptFa: "انتقال ۱ (ترکیب تست رسمی L67 صفت safe + مثال رسمی خط ۱۴۱۵ توقف موقت برای هدف با stop + to V1):",
    cueHighlight: "صفت safe + to V1 (نه to drinking) و توقف یک‌دقیقه‌ای برای خرید ← to buy",
    options: [
      "to drink / to buy",
      "to drinking / to buy",
      "to drink / buying",
      "drinking / buy",
    ],
    acceptedAnswers: ["to drink / to buy"],
    optionErrorMap: {
      1: "g11-3-3-conjugated-after-to",
      2: "g11-3-3-stop-meaning-swap",
      3: "g11-3-3-conjugated-after-to",
    },
    correctReasonFa: "پس از صفت safe مصدر با to (to drink) می‌آید و در جملهٔ دوم توقف موقت برای خرید روزنامه است، پس stop + to V1 (to buy) صحیح است.",
    fullSentenceEn: "Do you really think this water is safe to drink? I stopped for a minute to buy a newspaper.",
  },
  {
    id: "g11-3-3-tr-2",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "They were forced ________ the class quickly, and that dress is the best choice ________ at the party.",
    promptFa: "انتقال ۲ (ترکیب مثال‌های رسمی خطوط ۱۳۳۸ و ۱۳۶۲ منبع — کاربرد ۱۰ پس از مجهول + کاربرد ۱۲ پس از صفت عالی):",
    cueHighlight: "ساختار مجهول (were forced) + صفت عالی (the best choice) → هر دو مصدر با to",
    options: [
      "to leave / to wear",
      "leave / wear",
      "leaving / wearing",
      "to leaving / to wearing",
    ],
    acceptedAnswers: ["to leave / to wear"],
    optionErrorMap: {
      1: "g11-3-3-conjugated-after-to",
      2: "g11-3-3-conjugated-after-to",
      3: "g11-3-3-conjugated-after-to",
    },
    correctReasonFa: "طبق کاربرد ۱۰ (پس از ساختار مجهول و پیش‌درآمد پایه دوازدهم) و کاربرد ۱۲ (پس از صفات عالی و the only)، هر دو جای خالی مصدر با to می‌گیرند ← to leave / to wear.",
    fullSentenceEn: "They were forced to leave the class quickly, and that dress is the best choice to wear at the party.",
  },
];

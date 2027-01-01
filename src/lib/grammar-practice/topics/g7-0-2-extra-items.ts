/**
 * تمرین‌های تقویتی (پس از بازآموزی ۶ ترکیب h-دار) و انتقالی (پس از پلهٔ ۳) مبحث `[g7-0-2]` — حروف ترکیبی.
 */

import type { PracticeItem } from "../types";

export const G7_0_2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-0-2-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "Choose the accurate sound match for the two textbook h-digraphs 'kh' (khazar) and 'zh' (zhila):",
    promptFa: "تقویتی ۱ — کدام گزینه هر دو ترکیب h-دار منبع یعنی kh (در khazar) و zh (در zhila) را درست با صدای فارسی تطبیق داده است؟",
    cueHighlight: "در جدول منبع: Kh ← خ (khazar) و Zh ← ژ (zhila)",
    options: [
      "kh: ژ | zh: خ",
      "kh: چ | zh: ش",
      "kh: خ | zh: ژ",
      "kh: ک | zh: ز",
    ],
    acceptedAnswers: ["kh: خ | zh: ژ"],
    optionErrorMap: {
      0: "g7-0-2-ch-sh-swap",
      1: "g7-0-2-ch-sh-swap",
      3: "g7-0-2-c-single-sound",
    },
    correctReasonFa: "طبق جدول منبع، ترکیب kh صدای «خ» (khazar — دریای خزر) و ترکیب zh صدای «ژ» (zhila) می‌سازد.",
    fullSentenceEn: "kh -> khazar (خ), zh -> zhila (ژ)",
  },
  {
    id: "g7-0-2-ref-2",
    difficulty: "easy",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "Complete the 2-letter combination for /sh/ (ش): __ine (درخشیدن)",
    promptFa: "تقویتی ۲ — ترکیب دوحرفی ابتدای واژهٔ منبع «__ine» (شاین — درخشیدن) را بنویسید:",
    cueHighlight: "صدای «ش» با ترکیب sh ساخته می‌شود (shine — بدون حساسیت به بزرگ/کوچک)",
    acceptedAnswers: ["sh"],
    itemErrorRules: [
      { errorCode: "g7-0-2-ch-sh-swap", exactWrong: ["ch"], pattern: /^ch$/i },
      { errorCode: "g7-0-2-ph-as-p-h", exactWrong: ["ph", "f"], pattern: /^(?:ph|f)$/i },
    ],
    correctReasonFa: "در واژهٔ shine (درخشیدن)، ترکیب دوحرفی sh صدای واحد «ش» می‌سازد.",
    fullSentenceEn: "shine (شاین — درخشیدن)",
  },
];

export const G7_0_2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g7-0-2-tr-1",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Which fresh word group matches the combinations ch, sh, ph, and th in exact order?",
    promptFa: "انتقالی ۱ — در کدام گروه از واژه‌های تازه به ترتیب ترکیب‌های ch، sh، ph و th دیده می‌شوند؟",
    cueHighlight: "chair (چ) | fish (ش) | phone (ف) | three (ث)",
    options: [
      "fish / chair / phone / three",
      "chair / fish / three / phone",
      "chair / fish / phone / three",
      "phone / fish / chair / three",
    ],
    acceptedAnswers: ["chair / fish / phone / three"],
    optionErrorMap: {
      0: "g7-0-2-ch-sh-swap",
      1: "g7-0-2-ph-as-p-h",
      3: "g7-0-2-ph-as-p-h",
    },
    correctReasonFa: "ترتیب دقیق ترکیب‌های چهارگانه در واژه‌های تازه می‌شود: chair (ch)، fish (sh)، phone (ph) و three (th).",
    fullSentenceEn: "chair (ch) | fish (sh) | phone (ph) | three (th)",
  },
  {
    id: "g7-0-2-tr-2",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "According to the textbook note on 'Z' and 'E' (page 37), which statement is completely accurate?",
    promptFa: "انتقالی ۲ — بر اساس بخش «نکات جالب الفبا» در کتاب (ص ۳۷)، کدام جمله کاملاً درست است؟",
    cueHighlight: "Z در آمریکایی «زی» و در بریتانیایی «زِد» است؛ E پرکاربردترین و Z کم‌کاربردترین حرف است",
    options: [
      "حرف Z در آمریکایی «زی» و در بریتانیایی «زِد» است؛ E پرکاربردترین و Z کم‌کاربردترین حرف است",
      "حرف Z در آمریکایی «زِد» و در بریتانیایی «زی» است؛ Z پرکاربردترین حرف انگلیسی است",
      "حرف C پرکاربردترین حرف الفباست و همیشه فقط یک صدای «ک» دارد",
      "حرف E کم‌کاربردترین حرف انگلیسی است و در هیچ ترکیبی مثل ee نمی‌آید",
    ],
    acceptedAnswers: [
      "حرف Z در آمریکایی «زی» و در بریتانیایی «زِد» است؛ E پرکاربردترین و Z کم‌کاربردترین حرف است",
    ],
    optionErrorMap: {
      1: "g7-0-2-ch-sh-swap",
      2: "g7-0-2-c-single-sound",
      3: "g7-0-2-gh-position-missed",
    },
    correctReasonFa: "طبق نکتهٔ ص ۳۷ کتاب، Z در آمریکایی «زی» و در بریتانیایی «زِد» خوانده می‌شود؛ E پرکاربردترین و Z کم‌کاربردترین حرف است.",
    fullSentenceEn: "Z = Zee (US) / Zed (UK); E is the most frequent letter and Z is the least frequent.",
  },
];

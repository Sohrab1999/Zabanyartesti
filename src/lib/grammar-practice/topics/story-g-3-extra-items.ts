/**
 * تمرین‌های تثبیت و انتقال بافت مبحث [story-g-3]
 * (جمله‌واره‌های موصولی و ربط‌دهنده‌های داستان).
 * کاملاً تکمیلی، خالص و بدون بک‌تیک خام.
 */

import type { PracticeItem } from "../types";

export const STORY_G_3_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "story-g-3-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "The key ___ he found was very old.",
    promptFa: "تثبیت ۱: برای شیء (the key) کدام ضمیر درست است؟",
    cueHighlight: "شیء بدون ضمیر تکراری → which / that",
    options: ["which", "who", "where"],
    acceptedAnswers: ["which"],
    optionErrorMap: {
      1: "story-g-3-who-which-swap",
    },
    correctReasonFa: "کلید یک شیء است؛ پس which (یا that) درست است.",
    fullSentenceEn: "The key which he found was very old.",
  },
  {
    id: "story-g-3-ref-2",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "He knocked twice. ___, a stranger opened the door and invited him in.",
    promptFa: "تثبیت ۲: کدام ربط‌دهنده برای رویداد ناگهانیِ بعد مناسب است؟",
    cueHighlight: "تغییر ناگهانی صحنه → Suddenly,",
    options: ["Suddenly", "First", "Finally"],
    acceptedAnswers: ["Suddenly"],
    optionErrorMap: {
      1: "story-g-3-wrong-story-connector",
      2: "story-g-3-wrong-story-connector",
    },
    correctReasonFa: "باز شدن ناگهانی در توسط یک غریبه با Suddenly, طبیعی‌تر و دقیق‌تر است.",
    fullSentenceEn: "He knocked twice. Suddenly, a stranger opened the door and invited him in.",
  },
];

export const STORY_G_3_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "story-g-3-tr-1",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "The quiet village ___ had a stone bridge was famous for its old stories.",
    promptFa: "انتقال بافت: کدام ضمیر موصولی برای اسم مکان در نقش فاعل فعل had درست است؟",
    cueHighlight: "روستا خودش فاعل فعل had است → which / that",
    options: [
      "which",
      "where",
      "who",
      "where it",
    ],
    acceptedAnswers: ["which"],
    optionErrorMap: {
      1: "story-g-3-where-instead-of-which-for-place-subject",
      2: "story-g-3-who-which-swap",
      3: "story-g-3-where-instead-of-which-for-place-subject",
    },
    correctReasonFa: "بلافاصله پس از جای‌خالی فعل had آمده و روستا فاعل آن است؛ بنابراین which درست است نه where.",
    fullSentenceEn: "The quiet village which had a stone bridge was famous for its old stories.",
  },
];

/**
 * تمرین‌های تقویتی پس از کارت بازآموزی (Reinforcement) و تمرین‌های انتقالی پس از پلهٔ ۳ (Transfer)
 * برای مبحث آینده ساده (`vision-one:l1-g1`)، برگرفته از تست‌های درس ۱ کتاب Vision 1.
 */

import type { PracticeItem } from "../types";

export const V1_L1_G1_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-l1-g1-ref-1",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "My parents have decided to have a great birthday party. They ___ (invite) my best friends next Wednesday.",
    promptFa: "تمرین تقویتی ۱: با توجه به نشانهٔ have decided جای‌خالی را کامل کنید.",
    cueHighlight: "have decided · next Wednesday",
    acceptedAnswers: ["are going to invite", "'re going to invite"],
    itemErrorRules: [
      { errorCode: "l1g1-will-vs-going-to-confusion", exactWrong: ["will invite", "'ll invite", "invite"] },
      { errorCode: "l1g1-missing-be-in-going-to", exactWrong: ["be going to invite", "going to invite"] },
    ],
    correctReasonFa: "عبارت have decided نشان‌دهندهٔ تصمیم و برنامهٔ قبلی است؛ پس are going to invite درست است.",
    fullSentenceEn: "My parents have decided to have a great birthday party. They are going to invite my best friends next Wednesday.",
  },
  {
    id: "v1-l1-g1-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "My flight ___ (leave) at 9:30 tomorrow, so I need to get to the airport by 9:00.",
    promptFa: "تمرین تقویتی ۲: با توجه به جدول زمانی رسمی پرواز، شکل درست فعل leave را بنویسید.",
    cueHighlight: "My flight · at 9:30 tomorrow",
    acceptedAnswers: ["leaves"],
    itemErrorRules: [
      {
        errorCode: "l1g1-timetable-missed",
        pattern: /^(?:will\s+leave|'ll\s+leave|is\s+going\s+to\s+leave|is\s+leaving|left|leave)$/i,
      },
    ],
    correctReasonFa: "ساعت پرواز تابع جدول زمانی رسمی است؛ بنابراین حتی با tomorrow از حال ساده (leaves) استفاده می‌شود.",
    fullSentenceEn: "My flight leaves at 9:30 tomorrow, so I need to get to the airport by 9:00.",
  },
];

export const V1_L1_G1_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "v1-l1-g1-tr-1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "The hard-working zookeepers in our city's zoo ___ the endangered animals more seriously.",
    promptFa: "تمرین انتقالی در بافت تازه: ساختار سالم دستوری را انتخاب کنید.",
    cueHighlight: "zookeepers (جمع)",
    options: ["will protects", "are going to protect", "protecting", "to protect"],
    acceptedAnswers: ["are going to protect"],
    optionErrorMap: {
      0: "l1g1-inflected-verb-after-will",
      2: "l1g1-missing-be-in-going-to",
      3: "l1g1-missing-be-in-going-to",
    },
    correctReasonFa: "گزینهٔ will protects به دلیل داشتن -s بعد از will غلط است؛ ساختار درست are going to protect است.",
    fullSentenceEn: "The hard-working zookeepers in our city's zoo are going to protect the endangered animals more seriously.",
  },
  {
    id: "v1-l1-g1-tr-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "A: I don't have any pens and pencils in my school bag today. B: Really? Well, I ___ (lend) you some.",
    promptFa: "تمرین انتقالی در بافت تازه: با توجه به کلیدواژهٔ Really? جای‌خالی را پر کنید.",
    cueHighlight: "Really? Well,",
    acceptedAnswers: ["will lend", "'ll lend"],
    itemErrorRules: [
      { errorCode: "l1g1-will-vs-going-to-confusion", exactWrong: ["am going to lend", "'m going to lend", "am lending"] },
    ],
    correctReasonFa: "پاسخ گویندهٔ B یک پیشنهاد و تصمیم لحظه‌ای پس از شنیدن خبر (Really?) است؛ پس will lend / 'll lend درست است.",
    fullSentenceEn: "A: I don't have any pens and pencils in my school bag today. B: Really? Well, I will lend you some.",
  },
];

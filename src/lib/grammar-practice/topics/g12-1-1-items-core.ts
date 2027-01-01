/**
 * ۵ تمرین اصلی پایه و میانی (`q1` تا `q5`) برای مبحث [g12-1-1] (`grade-12:g12-1-1`):
 * پوشش تست‌های رسمی امتحان نهایی و کنکوری منبع (`C41, L43, L44, L48`) و مثال رسمی ضمیر (`grammar.ts` خط ۱۲۲)
 * در زمان‌های حال ساده، گذشته ساده، گذشته استمراری، حال کامل جمع و تبدیل ضمیر فاعلی/مفعولی.
 */

import type { PracticeItem } from "../types";

export const G12_1_1_CORE_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-1-1-q1",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "English ________ in many countries.",
    promptFa: "تست رسمی امتحان نهایی شهریور ۱۴۰۱ (`questions-comprehensive.ts` خط ۴۱ — مجهول حال ساده):",
    cueHighlight: "انگلیسی کننده‌کار نیست بلکه صحبت می‌شود ← مجهول حال ساده (is + P.P.)",
    options: ["speaks", "is speaking", "is spoken", "has spoken"],
    acceptedAnswers: ["is spoken"],
    optionErrorMap: {
      0: "g12-1-1-missing-be-being-been",
      1: "g12-1-1-missing-be-being-been",
      3: "g12-1-1-missing-be-being-been",
    },
    correctReasonFa: "فاعل جمله (English) پذیرندهٔ عمل است و واقعیت کلی در زمان حال بیان می‌شود، پس مجهول حال ساده «is spoken» درست است.",
    fullSentenceEn: "English is spoken in many countries.",
  },
  {
    id: "g12-1-1-q2",
    difficulty: "easy",
    format: "mcq",
    origin: "textbook",
    promptEn: "The house is very old. It ________ over 100 years ago.",
    promptFa: "تست کنکوری رسمی درس ۱ (`questions-lesson-1.ts` خط ۴۳ — مجهول گذشته ساده با نشانهٔ ago):",
    cueHighlight: "قید زمان «100 years ago» + نائب فاعل مفرد (It) ← was + P.P.",
    options: ["built", "builds", "is built", "was built"],
    acceptedAnswers: ["was built"],
    optionErrorMap: {
      0: "g12-1-1-missing-be-being-been",
      1: "g12-1-1-missing-be-being-been",
      2: "g12-1-1-missing-be-being-been",
    },
    correctReasonFa: "خانه ساخته شده است (مجهول) و قید «over 100 years ago» نشانهٔ گذشته ساده است؛ با نائب فاعل مفرد It، صورت «was built» صحیح است.",
    fullSentenceEn: "The house is very old. It was built over 100 years ago.",
  },
  {
    id: "g12-1-1-q3",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "The coffee ________ when I walked into the kitchen.",
    promptFa: "تست کنکوری رسمی درس ۱ (`questions-lesson-1.ts` خط ۴۴ — مجهول گذشته استمراری):",
    cueHighlight: "عمل در حال انجام در لحظهٔ «when I walked» ← was + being + P.P.",
    options: ["was make", "was being made", "has made", "had made"],
    acceptedAnswers: ["was being made"],
    optionErrorMap: {
      0: "g12-1-1-missing-be-being-been",
      2: "g12-1-1-missing-be-being-been",
      3: "g12-1-1-missing-be-being-been",
    },
    correctReasonFa: "قهوه هنگام ورود به آشپزخانه «در حال آماده شدن بود»؛ مجهول گذشته استمراری با «was being made» (شامل جزء میانی being و شکل سوم made) ساخته می‌شود.",
    fullSentenceEn: "The coffee was being made when I walked into the kitchen.",
  },
  {
    id: "g12-1-1-q4",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Many apartments ________ for the poor employees during the last five years.",
    promptFa: "تست کنکوری رسمی درس ۱ (`questions-lesson-1.ts` خط ۴۸ — مجهول حال کامل + مطابقت نائب فاعل جمع):",
    cueHighlight: "قید «during the last five years» (حال کامل) + نائب فاعل جمع (Many apartments) ← have been + P.P.",
    options: ["has been built", "were building", "have built", "have been built"],
    acceptedAnswers: ["have been built"],
    optionErrorMap: {
      0: "g12-1-1-aux-agreement-old-subject",
      1: "g12-1-1-missing-be-being-been",
      2: "g12-1-1-missing-be-being-been",
    },
    correctReasonFa: "قید «during the last five years» نشانهٔ حال کامل است و چون نائب فاعل (Many apartments) جمع است، ساختار مجهول «have been built» درست است.",
    fullSentenceEn: "Many apartments have been built for the poor employees during the last five years.",
  },
  {
    id: "g12-1-1-q5",
    difficulty: "medium",
    format: "fill-blank",
    origin: "textbook",
    promptEn: "Active: They saw him in the park yesterday. → ___ in the park yesterday (by them).",
    promptFa: "مثال رسمی نکتهٔ ضمایر (`grammar.ts` خط ۱۲۲ — تبدیل ضمیر مفعولی him به فاعلی He و گذشته ساده مجهول):",
    cueHighlight: "him (مفعولی) ← He (فاعلی) + was seen (گذشته ساده مجهول؛ نوشتن «by them» اختیاری است)",
    acceptedAnswers: [
      "He was seen",
      "He was seen in the park yesterday",
      "He was seen in the park yesterday by them",
      "He was seen in the park yesterday by them.",
    ],
    itemErrorRules: [
      { errorCode: "g12-1-1-pronoun-case-error", exactWrong: ["Him was seen", "Him were seen", "He was seen by they"], pattern: /^(?:him\s+(?:was|were)|.*\bby\s+they\b)/i },
      { errorCode: "g12-1-1-aux-agreement-old-subject", exactWrong: ["He were seen", "He are seen"], pattern: /^he\s+(?:were|are)\s+seen$/i },
      { errorCode: "g12-1-1-missing-be-being-been", exactWrong: ["He seen", "He was saw", "He saw"], pattern: /^he\s+(?:seen|saw|was\s+saw)$/i },
    ],
    transferItemId: "g12-1-1-tr-1",
    correctReasonFa: "در تبدیل به مجهول، ضمیر مفعولی him در جایگاه نائب فاعل به ضمیر فاعلی «He» تبدیل می‌شود و با فعل گذشته سادهٔ مفرد به شکل «He was seen» می‌آید.",
    fullSentenceEn: "He was seen in the park yesterday (by them).",
  },
];

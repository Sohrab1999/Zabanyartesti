/**
 * بستهٔ کامل مبحث [l3-g2] پایه دهم Vision 1:
 * «ضمایر انعکاسی و تأکیدی (Reflexive & Emphatic Pronouns)»
 * برگرفته از src/data/vision-one/grammar.ts (خطوط ۲۵۷–۲۸۱) و ۶ تست درس ۳ (خطوط ۶۳–۶۸، بدون تغییر فایل‌های منبع).
 */

import type { GrammarPracticeTopic } from "../types";
import { V1_L3_G2_REINFORCEMENT_ITEMS, V1_L3_G2_TRANSFER_ITEMS } from "./v1-l3-g2-extra-items";
import { V1_L3_G2_ITEMS } from "./v1-l3-g2-items";
import { V1_L3_G2_ERROR_RULES, V1_L3_G2_REMEDIATION } from "./v1-l3-g2-rules";
import { V1_L3_G2_SPECIAL_CASES } from "./v1-l3-g2-special-cases";

export const V1_L3_G2_TOPIC: GrammarPracticeTopic = {
  bookId: "vision-one",
  lessonId: "l3-g2",
  lessonNumber: 3,
  titleFa: "ضمایر انعکاسی و تأکیدی",
  titleEn: "Reflexive & Emphatic Pronouns",
  prerequisites: [
    { id: "g9-1-1", labelFa: "ضمایر فاعلی (I, you, he, she, it, we, they — پایه نهم)" },
    { id: "g9-6-1", labelFa: "ضمایر مفعولی (me, you, him, her, it, us, them — پایه نهم)" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای خطای مشخص منطبق نبود. لطفاً این چک‌لیست ۳مرحله‌ای را بررسی کنید: (۱) کل فاعل جمله را به یک ضمیر ساده تبدیل کنید (Pari's father = he، Maryam and I = we)؛ (۲) از صورت‌های جعلی مانند hisself، theirselves یا ourself پرهیز کنید؛ (۳) ببینید آیا حرف اضافهٔ مکان (among، behind، beside ← ضمیر مفعولی) یا معنای «همدیگر» (each other) در جمله هست یا نه.",
  diagnosticItems: [
    {
      id: "v1-l3-g2-diag-1",
      promptFa: "برای فاعل‌های مرکب و ملکی «Maryam and I» و «Pari's father» کدام ضمیر فاعلی و ضمیر انعکاسی درست است؟",
      promptEn: "Maryam and I → ___   /   Pari's father → ___",
      options: [
        "Maryam and I = we (ourselves) و Pari's father = he (himself)",
        "Maryam and I = I (myself) و Pari's father = she (herself)",
        "هر دو فاعل با themselves می‌آیند",
      ],
      correctIndex: 0,
      explanationFa:
        "در فاعل مرکب «Maryam and I» جمع اول‌شخص (we ← ourselves) است و در «Pari's father» هستهٔ فاعل father (مفرد مذکر = he ← himself) است.",
    },
    {
      id: "v1-l3-g2-diag-2",
      promptFa: "در جملهٔ «Let's clean the room ___.» چرا همیشه ضمیر ourselves می‌آید؟",
      promptEn: "Let's clean the room ___.",
      options: [
        "چون Let's مخفف Let us (اول‌شخص جمع) است و همیشه با ourselves می‌آید",
        "چون فعل clean همیشه فقط با ourselves ترکیب می‌شود",
        "چون در جملات پیشنهادی می‌توان هر ضمیر جمعی مثل yourselves یا themselves آورد",
      ],
      correctIndex: 0,
      explanationFa: "Let's مخفف Let us (ما) است؛ بنابراین ضمیر متناظر آن همیشه ourselves است.",
    },
  ],
  examples: [
    {
      en: "They themselves cleaned the room.",
      fa: "خودشان اتاق را تمیز کردند.",
      origin: "textbook",
      noteFa: "مثال رسمی درون نکتهٔ ۱ منبع (خط ۲۷۸ — کتاب منبع بلوک مثال مستقل ندارد): ضمیر تأکیدی بعد از فاعل و قابل حذف است.",
    },
    {
      en: "I saw myself in the mirror.",
      fa: "خودم را در آینه دیدم.",
      origin: "textbook",
      noteFa: "مثال رسمی درون نکتهٔ ۴ منبع (خط ۲۷۸): ضمیر انعکاسی مفعول فعل saw است و قابل حذف نیست.",
    },
    {
      en: "They divided the money among them.",
      fa: "پول را میان خودشان تقسیم کردند.",
      origin: "textbook",
      noteFa: "مثال رسمی درون نکتهٔ ۵ منبع (خط ۲۷۸): پس از حرف اضافهٔ مکان among ضمیر مفعولی them می‌آید.",
    },
    {
      en: "Let's paint the room ourselves.",
      fa: "بیایید خودمان اتاق را رنگ بزنیم.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای نکتهٔ ۲ منبع: همراه با Let's همیشه ourselves می‌آید.",
    },
    {
      en: "She made this cake by herself.",
      fa: "او این کیک را به‌تنهایی درست کرد.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای نکتهٔ ۳ منبع: ساختار by + ضمیر انعکاسی به معنای «به‌تنهایی».",
    },
    {
      en: "Boys, please do the homework yourselves.",
      fa: "پسرها، لطفاً تکالیف را خودتان انجام دهید.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای تمایز مخاطب جمع (yourselves) از مخاطب مفرد (yourself).",
    },
    {
      en: "Ali and Reza help each other.",
      fa: "علی و رضا به همدیگر کمک می‌کنند.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای نکتهٔ ۷ منبع: کاربرد each other برای عمل متقابل («همدیگر»).",
    },
  ],
  errorTaxonomy: V1_L3_G2_ERROR_RULES,
  specialCases: V1_L3_G2_SPECIAL_CASES,
  remediation: V1_L3_G2_REMEDIATION,
  items: V1_L3_G2_ITEMS,
  transferItems: V1_L3_G2_TRANSFER_ITEMS,
  reinforcementItems: V1_L3_G2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی شخصی: ۲ جمله با ضمایر انعکاسی و تأکیدی",
    instructionsFa:
      "۲ جملهٔ تازه بنویسید: (۱) یک جمله با ساختار «by + ضمیر انعکاسی استاندارد» به معنای «به‌تنهایی»، و (۲) یک جمله با ساختار «Let's ... ourselves».",
    prompts: [
      {
        id: "l3g2-ret-by-self",
        labelFa: "جملهٔ ۱ — ساختار by + ضمیر انعکاسی (به‌تنهایی):",
        placeholderEn: "She made this cake by herself.",
        requiredCues: [],
        targetTense: "reflexive-by-self",
      },
      {
        id: "l3g2-ret-lets",
        labelFa: "جملهٔ ۲ — ساختار پیشنهادی با Let's ... ourselves:",
        placeholderEn: "Let's paint the room ourselves.",
        requiredCues: [],
        targetTense: "reflexive-lets-ourselves",
      },
    ],
  },
  completionRule: {
    minCorrect: 5,
    minDistinctFormats: 3,
    requireSpecialCase: true,
  },
};

/**
 * تمرین‌های تقویتی (پس از بازآموزی) و انتقالی (پس از خطا) برای مبحث [g11-2-2] (`grade-11:g11-2-2`)
 * با پوشش عین‌به‌عین تست‌های واقعی منبع (`QUESTIONS_LESSON_2` خط ۴۰ و `QUESTIONS_COMPREHENSIVE` خط ۸۲).
 */

import type { PracticeItem } from "../types";

export const G11_2_2_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g11-2-2-ref-1",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "I want to go back to work if I can find somebody to ________ the children.",
    promptFa: "تقویتی ۱ — تست واقعی درس ۲ (خط ۴۰): برای «مراقبت کردن از بچه‌ها» کدام فعل دوکلمه‌ای جدانشدنی جدول ص ۶۵ درست است؟",
    cueHighlight: "look after (مراقبت کردن از — جدانشدنی خط ۷۵۴) + the children",
    options: ["call up", "call out", "look for", "look after"],
    acceptedAnswers: ["look after"],
    optionErrorMap: {
      0: "g11-2-2-split-inseparable",
      1: "g11-2-2-split-inseparable",
      2: "g11-2-2-split-inseparable",
    },
    correctReasonFa: "فعل دوکلمه‌ای جدانشدنی look after (جدول خط ۷۵۴) به معنی «مراقبت کردن از» است و مفعول (the children / them) همیشه بعد از after می‌آید.",
    fullSentenceEn: "I want to go back to work if I can find somebody to look after the children.",
  },
  {
    id: "g11-2-2-ref-2",
    difficulty: "medium",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "They are waiting for the bus at the station. -> They are ___ (wait for / it) at the station.",
    promptFa: "تقویتی ۲ (تک‌تغییری جدانشدنی با ضمیر): مفعول the bus را به ضمیر مناسب تبدیل کنید (فعل wait for جدول ص ۶۵).",
    cueHighlight: "wait for (جدانشدنی ص ۶۵) + the bus (مفرد → it) → waiting for it",
    acceptedAnswers: ["waiting for it"],
    itemErrorRules: [
      {
        errorCode: "g11-2-2-split-inseparable",
        exactWrong: ["waiting it for"],
        pattern: /^waiting\s+it\s+for$/i,
      },
      {
        errorCode: "g11-2-2-pronoun-agreement",
        exactWrong: ["waiting for them"],
        pattern: /^waiting\s+for\s+them$/i,
      },
      {
        errorCode: "g11-2-2-subject-pronoun-used",
        exactWrong: ["waiting for he", "waiting for they"],
        pattern: /^waiting\s+for\s+(?:he|she|they)$/i,
      },
    ],
    correctReasonFa: "فعل wait for جدانشدنی است و مرجع the bus مفرد است؛ پس ضمیر مفعولی it بلافاصله پس از حرف اضافهٔ for می‌آید (waiting for it).",
    fullSentenceEn: "They are waiting for it at the station.",
  },
];

export const G11_2_2_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g11-2-2-tr-1",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "The car parked just on the corner of the street ________ the richest man in the town.",
    promptFa: "انتقالی ۱ — تست واقعی آزمون جامع (خط ۸۲): کدام فعل دوکلمه‌ای جدانشدنی به معنی «متعلق بودن به» با جمله سازگار است؟",
    cueHighlight: "تقابل افعال دوکلمه‌ای (belongs to / depends on / gives up / keeps off) → belongs to",
    options: ["belongs to", "depends on", "gives up", "keeps off"],
    acceptedAnswers: ["belongs to"],
    optionErrorMap: {
      1: "g11-2-2-split-inseparable",
      2: "g11-2-2-pronoun-after-separable",
      3: "g11-2-2-split-inseparable",
    },
    correctReasonFa: "فعل دوکلمه‌ای جدانشدنی belong to به معنی «متعلق بودن به» است؛ دقت کنید شکل درست keep off نیز در گزینهٔ چهارم همین تست آمده است.",
    fullSentenceEn: "The car parked just on the corner of the street belongs to the richest man in the town.",
  },
  {
    id: "g11-2-2-tr-2",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "These old papers are useless; ________, because nobody is ________.",
    promptFa: "انتقالی ۲ (تلهٔ ترکیبی throw away جداشدنی + interested in صفت با حرف اضافه): کدام جفت درست است؟",
    cueHighlight: "papers (جمع → them) + throw away (جداشدنی → throw them away) + interested in (جدانشدنی → interested in them)",
    options: [
      "throw them away / interested in them",
      "throw away them / interested in them",
      "throw them away / interested them in",
      "throw it away / interested in they",
    ],
    acceptedAnswers: ["throw them away / interested in them"],
    optionErrorMap: {
      1: "g11-2-2-pronoun-after-separable",
      2: "g11-2-2-split-inseparable",
      3: "g11-2-2-subject-pronoun-used",
    },
    correctReasonFa: "مرجع papers جمع است (ضمیر مفعولی them)؛ throw away جداشدنی است (throw them away ✓) و interested in صفت+حرف‌اضافهٔ جدانشدنی است (interested in them ✓).",
    fullSentenceEn: "These old papers are useless; throw them away, because nobody is interested in them.",
  },
];

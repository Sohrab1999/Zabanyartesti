/**
 * ماژول کامل تمرین تطبیقی مبحث [g8-3-2] — بیان توانایی‌ها (Expressing Abilities).
 * پایه هشتم · grade-8 (Prospect 2) · درس ۳ (صفحهٔ ۳۴).
 */

import type { GrammarPracticeTopic } from "../types";
import { G8_3_2_REINFORCEMENT_ITEMS, G8_3_2_TRANSFER_ITEMS } from "./g8-3-2-extra-items";
import { G8_3_2_ITEMS } from "./g8-3-2-items";
import { G8_3_2_ERROR_RULES, G8_3_2_REMEDIATION } from "./g8-3-2-rules";
import { G8_3_2_SPECIAL_CASE } from "./g8-3-2-special-case";

export const G8_3_2_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-8",
  lessonId: "g8-3-2",
  lessonNumber: 3,
  titleFa: "بیان توانایی‌ها",
  titleEn: "Expressing Abilities",
  prerequisites: [
    { id: "g7-1-2", labelFa: "شناخت افعال to be (am / is / are) برای ساخت be + good at از مبحث g7-1-2" },
    { id: "g7-5-3", labelFa: "آشنایی اولیه با افزودن پسوند -ing به انتهای فعل از مبحث g7-5-3" },
  ],
  diagnosticItems: [
    {
      id: "g8-3-2-diag-1",
      promptFa: "در جملهٔ «He is good at ___ (take / taking) photos.» کدام شکل فعل درست است؟",
      promptEn: "He is good at ___ photos.",
      options: ["taking (پس از حرف اضافهٔ at فعل با -ing می‌آید)", "take (فعل ساده بدون -ing)"],
      correctIndex: 0,
      explanationFa: "در روش الف (be + good at + Verb-ing)، پس از good at فعل حتماً -ing می‌گیرد و حرف e پایانی take حذف می‌شود.",
    },
    {
      id: "g8-3-2-diag-2",
      promptFa: "در جملهٔ «He can ___ (take / takes / taking) photos.» کدام شکل فعل درست است؟",
      promptEn: "He can ___ photos.",
      options: ["take (پس از فعل کمکی can همیشه فعل ساده می‌آید)", "takes یا taking (با پسوند)"],
      correctIndex: 0,
      explanationFa: "در روش ب (can + فعل ساده)، فعل پس از can حتی برای he/she/it هم ساده می‌ماند و نه -s می‌گیرد و نه -ing.",
    },
  ],
  examples: [
    {
      en: "I am good at drawing.",
      fa: "من در نقاشی کشیدن خوب هستم. (روش الف: am + good at + Verb-ing — ص ۳۴)",
      origin: "textbook",
    },
    {
      en: "He is good at taking photos.",
      fa: "او در عکس گرفتن خوب است. (روش الف با حذف e در taking — ص ۳۴)",
      origin: "textbook",
    },
    {
      en: "I can draw.",
      fa: "من می‌توانم نقاشی بکشم. (روش ب: can + فعل ساده — ص ۳۴)",
      origin: "textbook",
    },
    {
      en: "He can take photos.",
      fa: "او می‌تواند عکس بگیرد. (ثابت ماندن فعل ساده برای He — ص ۳۴)",
      origin: "textbook",
    },
    {
      en: "They can play basketball.",
      fa: "آن‌ها می‌توانند بسکتبال بازی کنند. (روش ب — ص ۳۴)",
      origin: "textbook",
    },
    {
      en: "She is good at swimming. / She can swim.",
      fa: "او در شنا کردن خوب است. ↔ او می‌تواند شنا کند. (مثال تکمیلی تبدیل دو روش)",
      origin: "supplementary",
    },
    {
      en: "Can you ride a bicycle? — Yes, I can. / I can't speak Chinese.",
      fa: "آیا می‌توانی دوچرخه‌سواری کنی؟ — بله، می‌توانم. / نمی‌توانم چینی صحبت کنم. (مثال تکمیلی سؤالی و منفی)",
      origin: "supplementary",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. دو فرمول صفحهٔ ۳۴ را با هم مقایسه کنید: (۱) فاعل + am/is/are + good at + Verb-ing در برابر (۲) فاعل + can + فعل ساده.",
  errorTaxonomy: G8_3_2_ERROR_RULES,
  specialCase: G8_3_2_SPECIAL_CASE,
  remediation: G8_3_2_REMEDIATION,
  items: G8_3_2_ITEMS,
  transferItems: G8_3_2_TRANSFER_ITEMS,
  reinforcementItems: G8_3_2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: بیان یک توانایی شخصی تازه به هر دو روش (can و good at)",
    instructionsFa:
      "بدون نگاه به صفحهٔ ۳۴ کتاب، یک توانایی شخصی تازهٔ خودتان را در دو بخش بنویسید: (۱) با روش ب (I can + فعل ساده ...)؛ (۲) همان توانایی را با روش الف (I am good at + Verb-ing ...).",
    prompts: [
      {
        id: "g8-3-2-ret-can",
        labelFa: "۱. بیان توانایی با ساختار I can + فعل ساده:",
        placeholderEn: "I can swim fast.",
        requiredCues: [],
        targetTense: "g8-3-2-can-ability",
      },
      {
        id: "g8-3-2-ret-good-at",
        labelFa: "۲. بیان همان توانایی با ساختار I am good at + Verb-ing:",
        placeholderEn: "I am good at swimming.",
        requiredCues: [],
        targetTense: "g8-3-2-good-at-ability",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};

/**
 * بستهٔ جامع و منبع‌محور مبحث [r1] مرور حال ساده و حال استمراری (Vision 1 — درس ۰).
 * تجمیع متادیتا، پیش‌نیازها، مثال‌های متمایز منبع/تکمیلی، خطاها، مورد ویژه، تمرین‌ها و بازیابی.
 */

import type { GrammarPracticeTopic } from "../types";
import { V1_R1_REINFORCEMENT_ITEMS, V1_R1_TRANSFER_ITEMS } from "./v1-r1-extra-items";
import { V1_R1_DIAGNOSTIC_ITEMS, V1_R1_MAIN_ITEMS } from "./v1-r1-items";
import {
  V1_R1_AMBIGUOUS_FALLBACK_FA,
  V1_R1_ERROR_TAXONOMY,
  V1_R1_REMEDIATION,
  V1_R1_SPECIAL_CASE,
} from "./v1-r1-rules";

export const V1_R1_TOPIC: GrammarPracticeTopic = {
  bookId: "vision-one",
  lessonId: "r1",
  lessonNumber: 0,
  titleFa: "زمان حال ساده و حال استمراری (مرور پایه ۷ تا ۹)",
  titleEn: "Present Simple & Present Continuous",
  prerequisites: [
    { id: "g9-2-1", labelFa: "حال استمراری پایه نهم (g9-2-1)" },
    { id: "g9-3-1", labelFa: "حال ساده پایه نهم (g9-3-1)" },
    { id: "g9-4-2", labelFa: "جایگاه قیدهای تکرار (g9-4-2)" },
  ],
  ambiguousFallbackFa: V1_R1_AMBIGUOUS_FALLBACK_FA,
  diagnosticItems: V1_R1_DIAGNOSTIC_ITEMS,
  examples: [
    {
      en: "He plays football in the park each day.",
      fa: "او هر روز در پارک فوتبال بازی می‌کند.",
      origin: "textbook",
      noteFa: "مثال مستقیم کتاب (خط ۳۹) — عادت روزانه با each day و s سوم شخص مفرد.",
    },
    {
      en: "They are eating dinner right now.",
      fa: "آن‌ها هم‌اکنون در حال خوردن شام هستند.",
      origin: "textbook",
      noteFa: "مثال مستقیم کتاب (خط ۴۰) — عمل در حال انجام با right now و are + V-ing.",
    },
    {
      en: "Does she usually eat pizza for lunch?",
      fa: "آیا او معمولاً برای نهار پیتزا می‌خورد؟",
      origin: "textbook",
      noteFa: "مثال مستقیم کتاب (خط ۴۱) — سؤالی با Does، قید usually قبل از فعل اصلی و شکل سادهٔ eat.",
    },
    {
      en: "She doesn't drink coffee on Fridays.",
      fa: "او جمعه‌ها قهوه نمی‌نوشد.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی — منفی‌سازی حال ساده با doesn't + شکل سادهٔ فعل.",
    },
    {
      en: "He is usually tired after school.",
      fa: "او معمولاً بعد از مدرسه خسته است.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی — جایگاه قید تکرار بعد از فعل to be (is).",
    },
    {
      en: "We are working on a project at present.",
      fa: "ما در حال حاضر روی یک پروژه کار می‌کنیم.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی — هر دو صورت at present و at the present (صورت خط ۳۳ کتاب) معتبرند.",
    },
  ],
  errorTaxonomy: V1_R1_ERROR_TAXONOMY,
  specialCase: V1_R1_SPECIAL_CASE,
  remediation: V1_R1_REMEDIATION,
  items: V1_R1_MAIN_ITEMS,
  transferItems: V1_R1_TRANSFER_ITEMS,
  reinforcementItems: V1_R1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی شخصی (۲ جمله از خودتان بنویسید)",
    instructionsFa:
      "یک جمله دربارهٔ عادت هفتگی خود با حال ساده و یک جمله دربارهٔ کاری که همین الان در حال انجامش هستید با حال استمراری بنویسید.",
    prompts: [
      {
        id: "r1-ret-habit",
        labelFa: "جملهٔ ۱ — عادت و تکرار (مثلاً با on Fridays / every day / usually)",
        placeholderEn: "Example: I usually visit my grandparents on Fridays.",
        requiredCues: ["on fridays", "every", "each", "usually", "always", "often", "sometimes", "never"],
        targetTense: "present-simple",
      },
      {
        id: "r1-ret-moment",
        labelFa: "جملهٔ ۲ — لحظهٔ اکنون (مثلاً با at the moment / right now / at present)",
        placeholderEn: "Example: I am studying English grammar at the moment.",
        requiredCues: ["at the moment", "right now", "now", "at present", "at the present"],
        targetTense: "present-continuous",
      },
    ],
  },
  completionRule: {
    minCorrect: 4,
    minDistinctFormats: 2,
    requireSpecialCase: true,
  },
};

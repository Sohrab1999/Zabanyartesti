/**
 * ماژول ۶مرحله‌ای مورد ویژهٔ مبحث r1: جایگاه قیدهای تکرار کنار فعل اصلی و افعال to be
 * به همراه کاربرد صحیح قیدهای منفی hardly و never (بر اساس خط ۲۳ جزوهٔ Vision 1).
 */

import type { SpecialCaseModule } from "../types";

export const V1_R1_SPECIAL_CASE: SpecialCaseModule = {
  id: "v1-r1-special-freq-adverb",
  titleFa: "مورد ویژه: جایگاه قید تکرار کنار فعل اصلی، افعال to be و قیدهای hardly / never",
  sourceRefFa: "کتاب Vision 1 — درس ۰، بخش مشخصه‌های حال ساده (خط ۲۳)",
  generalRuleFa:
    "قیدهای تکرار (always, usually, often, sometimes, hardly, never) در جمله‌های عادی دقیقاً «قبل از فعل اصلی» می‌آیند (مثلاً: He usually walks).",
  specialConditionFa:
    "اما وقتی فعل جمله از خانوادهٔ to be (am / is / are) یا فعل کمکی باشد، قید تکرار «بعد از آن» می‌آید (مثلاً: He is usually tired). همچنین hardly و never خودشان معنای منفی دارند و با don't/doesn't یا aren't همراه نمی‌شوند.",
  comparisons: [
    {
      generalEn: "He usually walks to school.",
      specialEn: "He is usually tired after school.",
      noteFa: "قبل از فعل اصلی (walks)، اما بعد از فعل to be (is).",
      origin: "supplementary",
    },
    {
      generalEn: "Does she usually eat pizza for lunch?",
      specialEn: "She is never late for lunch.",
      noteFa: "در سؤال کتاب، usually قبل از فعل اصلی eat است؛ اما در جملهٔ دوم never بعد از is آمده و بدون فعل منفی، جمله را منفی کرده است.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "v1-r1-sc-diag",
    difficulty: "medium",
    format: "word-order",
    origin: "supplementary",
    promptEn: "واژه‌ها را مرتب کنید تا جملهٔ درست ساخته شود:",
    promptFa: "به نوع فعل جمله (is از خانوادهٔ to be) دقت کنید.",
    cueHighlight: "is + always",
    wordBank: ["is", "always", "on time", "Sara", "."],
    acceptedAnswers: ["Sara is always on time.", "Sara is always on time"],
    itemErrorRules: [
      {
        errorCode: "r1-freq-adverb-order",
        exactWrong: [
          "Sara always is on time.",
          "Sara always is on time",
          "Always Sara is on time.",
          "Sara is on time always.",
        ],
        pattern: /\balways\s+is\b/i,
      },
    ],
    correctReasonFa: "چون is فعل to be است، قید تکرار always باید دقیقاً بعد از is قرار بگیرد.",
    fullSentenceEn: "Sara is always on time.",
  },
  focusedHintFa:
    "به فعل جمله یعنی «is» دقت کنید! is از خانوادهٔ افعال to be است؛ پس قید تکرار باید «بعد از is» بیاید نه قبل از آن.",
  consolidationItems: [
    {
      id: "v1-r1-sc-cons-1",
      difficulty: "medium",
      format: "word-order",
      origin: "supplementary",
      promptEn: "واژه‌ها را به ترتیب درست بچینید:",
      promptFa: "جایگاه قید منفی never را نسبت به are رعایت کنید.",
      cueHighlight: "are + never",
      wordBank: ["absent", "never", "are", "They", "."],
      acceptedAnswers: ["They are never absent.", "They are never absent"],
      itemErrorRules: [
        {
          errorCode: "r1-freq-adverb-order",
          exactWrong: [
            "They never are absent.",
            "They never are absent",
            "Never they are absent.",
            "They are absent never.",
          ],
          pattern: /\b(?:never\s+are|aren't\s+never|don't\s+never)\b/i,
        },
      ],
      correctReasonFa:
        "قید never بعد از are قرار می‌گیرد و چون خودش معنای منفی دارد، به منفی‌ساز اضافه نیازی نیست.",
      fullSentenceEn: "They are never absent.",
    },
    {
      id: "v1-r1-sc-cons-2",
      difficulty: "hard",
      format: "fill-blank",
      origin: "textbook",
      promptEn: "Does she ___ pizza for lunch? (usually / eat)",
      promptFa: "قید usually و شکل درست فعل eat را به ترتیب صحیح بنویسید.",
      cueHighlight: "Does she ... (فعل اصلی)",
      acceptedAnswers: ["usually eat"],
      itemErrorRules: [
        {
          errorCode: "r1-double-inflection-with-does",
          exactWrong: ["usually eats"],
          pattern: /\busually\s+eats\b/i,
        },
        {
          errorCode: "r1-freq-adverb-order",
          exactWrong: ["eat usually", "eats usually"],
          pattern: /\beats?\s+usually\b/i,
        },
      ],
      correctReasonFa:
        "قید usually قبل از فعل اصلی eat می‌آید و به‌خاطر وجود Does، فعل eat به‌صورت ساده (بدون s) نوشته می‌شود.",
      fullSentenceEn: "Does she usually eat pizza for lunch?",
    },
  ],
};

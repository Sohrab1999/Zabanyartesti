/**
 * ۵ کد خطای اختصاصی مبحث [r2] (گذشته ساده) با نردبان ۳پله‌ای و کارت بازآموزی.
 * متصل به جدول ۸۹ فعل بی‌قاعده از طریق irregular-verb-detector.ts.
 */

import {
  DID_WITH_IRREGULAR_V2_PATTERN,
  REGULARIZED_IRREGULAR_PATTERN,
} from "../irregular-verb-detector";
import type { GrammarErrorRule, RemediationPack } from "../types";

export const V1_R2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "r2-regularized-irregular",
    titleFa: "افزودن -ed به فعل بی‌قاعده",
    signalFa: "ساختن گذشتهٔ افعال بی‌قاعدهٔ جدول کتاب با پسوند -ed (مانند eated، drinked، goed، buyed).",
    pattern: REGULARIZED_IRREGULAR_PATTERN,
    hints: {
      hint1Fa: "این فعل جزو افعال بی‌قاعده است و با افزودن -ed به زمان گذشته نمی‌رود.",
      hint2Fa: "شکل دوم (Past) آن را از جدول افعال بی‌قاعده به یاد بیاورید (مانند eat → ate، drink → drank، go → went، buy → bought).",
      finalAnswerFa: "برای افعال بی‌قاعده در جملهٔ مثبت از شکل دوم واقعی جدول (ate / drank / went / bought) استفاده می‌شود.",
      ruleSummaryFa: "افعال بی‌قاعده -ed نمی‌گیرند و در جملهٔ مثبت شکل دوم (V2) دارند.",
    },
  },
  {
    code: "r2-did-with-be",
    titleFa: "آوردن did / didn't کنار was / were یا صفت و مکان",
    signalFa: "ترکیب did / didn't با صفت، مکان یا فعل بودن (مانند Did you tired یا didn't was).",
    pattern:
      /\b(?:did|didn't|did not)\s+(?:(?:i|you|he|she|it|we|they|my\s+\w+|the\s+\w+)\s+)?(?:was|were|be|am|is|are|tired|ready|happy|sad|angry|hungry|late|sick|busy|at\s+home|interesting)\b/i,
    hints: {
      hint1Fa: "آیا در این جمله فعلِ کار داریم یا صفت و حالت (مانند tired، interesting، ready یا at home)؟",
      hint2Fa: "وقتی فعل «بودن» داریم، منفی و سؤالی با خود was / were ساخته می‌شود و did باید حذف شود.",
      finalAnswerFa: "در کنار صفت یا مکان از Was / Were / wasn't / weren't استفاده می‌کنیم (مثلاً Were you tired? / wasn't interesting).",
      ruleSummaryFa: "فعل was / were خودکفاست و هرگز همراه did / didn't نمی‌آید.",
    },
  },
  {
    code: "r2-past-after-did",
    titleFa: "آوردن شکل دوم (V2 یا -ed) پس از did / didn't",
    signalFa: "هم‌نشینی did یا didn't با فعل گذشته‌شده (مانند Did she drank، didn't went، did played).",
    pattern: new RegExp(
      `(?:${DID_WITH_IRREGULAR_V2_PATTERN.source})|(?:\\b(?:did|didn't|did not)\\s+(?:(?:i|you|he|she|it|we|they)\\s+)?(?:played|watched|walked|visited|cleaned|worked|studied|cooked|helped|liked|wanted)\\b)`,
      "i",
    ),
    hints: {
      hint1Fa: "وقتی did یا didn't در جمله حضور دارد، فعل اصلی باید به چه شکلی باشد؟",
      hint2Fa: "نشانهٔ زمان گذشته را did گرفته است؛ فعل اصلی را به شکل ساده (V1) برگردانید.",
      finalAnswerFa: "پس از did و didn't همیشه شکل سادهٔ فعل (V1) می‌آید (مثلاً Did she drink...? / He didn't go.).",
      ruleSummaryFa: "did / didn't + شکل سادهٔ فعل (V1) — هرگز V2 یا -ed نمی‌آید.",
    },
  },
  {
    code: "r2-was-were-agreement",
    titleFa: "عدم تطابق was و were با فاعل",
    signalFa: "به کار بردن was با you/we/they یا were با I/he/she/it.",
    pattern:
      /\b(?:(?:you|we|they)\s+(?:was|wasn't|was not)|(?:i|he|she|it|the\s+movie)\s+(?:were|weren't|were not))\b/i,
    hints: {
      hint1Fa: "به فاعل جمله دقت کنید؛ آیا مفرد است یا جمع (یا ضمیر you)؟",
      hint2Fa: "با I / he / she / it از was (wasn't) و با you / we / they از were (weren't) استفاده می‌کنیم.",
      finalAnswerFa: "تطابق درست: I/he/she/it → was (wasn't) و you/we/they → were (weren't).",
      ruleSummaryFa: "مفرد (I/he/she/it) ← was | جمع و you (you/we/they) ← were.",
    },
  },
  {
    code: "r2-present-instead-of-past",
    titleFa: "استفاده از زمان حال ساده در حضور قید گذشته",
    signalFa: "آوردن فعل حال ساده (play/eat/do/does/is/are) کنار yesterday / last / ago.",
    hints: {
      hint1Fa: "به قید زمان جمله (yesterday / last ... / ago) دقت کنید؛ این کار در چه زمانی انجام شده است؟",
      hint2Fa: "نشانهٔ زمان گذشته در جمله هست؛ از شکل دوم فعل (V2)، یا didn't + V1 یا was / were استفاده کنید.",
      finalAnswerFa: "در حضور yesterday، last و ago فعل جمله باید به زمان گذشته ساده برود.",
      ruleSummaryFa: "با yesterday / last / ago همیشه زمان گذشته ساده به کار می‌رود.",
    },
  },
];

export const V1_R2_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: تقابل Did + V1 در برابر Was / Were و افعال بی‌قاعده",
  comparisonRows: [
    {
      leftTitleFa: "جمله با فعل اصلی (کار)",
      leftFormulaEn: "S + V2 | S + didn't + V1 | Did + S + V1?",
      rightTitleFa: "جمله با فعل بودن (صفت / اسم / مکان)",
      rightFormulaEn: "S + was/were | wasn't/weren't | Was/Were + S...?",
      noteFa:
        "اگر فعل کار داریم (go, eat, drink, sleep)، با did / didn't + V1 منفی و سؤالی می‌شود؛ اگر صفت یا مکان داریم (tired, ready, at home)، خود was / were کافی است.",
    },
    {
      leftTitleFa: "افعال بی‌قاعده (مثبت ← V2)",
      leftFormulaEn: "eat → ate · drink → drank · go → went · buy → bought",
      rightTitleFa: "پس از did / didn't (همیشه V1)",
      rightFormulaEn: "didn't go · didn't eat · Did she drink?",
      noteFa:
        "افعال بی‌قاعده -ed نمی‌گیرند (eated/buyed ✗)؛ و به‌محض ورود did یا didn't دوباره به شکل اول (V1) برمی‌گردند.",
    },
  ],
  referenceAction: {
    labelFa: "مرور جدول افعال بی‌قاعده (۸۹ فعل)",
    viewId: "verbs",
  },
  reinforcementItemIds: ["v1-r2-ref-1", "v1-r2-ref-2"],
};

/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [g9-1-3] (صفحات ۱۹ تا ۲۶ کتاب پایه نهم):
 * سه استثنای طلایی: some در سؤال پیشنهاد، the برای کشورهای جمع/States/Kingdom/Republic و حذف the پیش از Mount.
 */

import type { SpecialCaseModule } from "../types";

export const G9_1_3_SPECIAL_CASE: SpecialCaseModule = {
  id: "g9-1-3-sc-some-offer-and-the-exceptions",
  titleFa: "مورد ویژه: استثنای some در پیشنهاد، the برای کشورهای خاص و حذف the قبل از Mount",
  sourceRefFa: "کتاب پایه نهم (Prospect 3 — درس ۱، صفحات ۲۱ تا ۲۶: نکته‌های طلایی some و جداول the)",
  generalRuleFa:
    "در قاعدهٔ عمومی، در سؤال‌ها از any استفاده می‌کنیم و پیش از نام کشورها حرف تعریف the نمی‌آوریم.",
  specialConditionFa:
    "شرط استثنای کتاب: (۱) اگر در سؤال انتظار پاسخ مثبت/تعارف وجود داشته باشد از some استفاده می‌کنیم؛ (۲) اگر نام کشور جمع یا دارای States / Kingdom / Republic باشد the می‌گیرد؛ (۳) پیش از نام تک‌کوه‌ها با کلمهٔ Mount حرف the حذف می‌شود.",
  generalLabelFa: "قاعدهٔ عمومی (سؤال خنثی و کشور ساده):",
  specialLabelFa: "استثنای کتاب (انتظار مثبت، کشور جمع/States، Mount):",
  comparisons: [
    {
      generalEn: "Do you want any water?",
      specialEn: "I think you are hungry. Do you want some food?",
      noteFa: "در سؤال خنثی any می‌آید، اما در پیشنهاد یا وقتی انتظار جواب مثبت داریم از some استفاده می‌کنیم.",
      origin: "textbook",
    },
    {
      generalEn: "Iran is a beautiful country.",
      specialEn: "They work in the United States. / the Netherlands",
      noteFa: "قبل از کشور ساده the نمی‌آید، اما کشورهای دارای States یا شکل جمع با the می‌آیند.",
      origin: "textbook",
    },
    {
      generalEn: "The Nile is the longest river in the world.",
      specialEn: "Mount Damavand / Mount Everest (no the)",
      noteFa: "نام رودها با the می‌آید، اما پیش از Mount (تک‌کوه) حرف the نمی‌آوریم.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g9-1-3-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the correct sequence for: (1) ___ Iran, (2) ___ United States, (3) ___ Mount Everest, (4) ___ Nile",
    promptFa: "ترتیب درست حرف تعریف (یا Ø برای نبود حرف تعریف) برای چهار نام جغرافیایی زیر کدام است؟",
    cueHighlight: "کشور ساده (Ø)، کشور با States (the)، تک‌کوه با Mount (Ø)، نام رود (the)",
    options: [
      "Ø, the, Ø, the",
      "the, the, the, the",
      "Ø, Ø, the, the",
      "the, Ø, Ø, Ø",
    ],
    acceptedAnswers: ["Ø, the, Ø, the"],
    optionErrorMap: {
      1: "g9-1-3-the-before-countries-languages-meals-mount",
      2: "g9-1-3-missing-the-for-second-mention-or-unique",
      3: "g9-1-3-the-before-countries-languages-meals-mount",
    },
    correctReasonFa: "ترتیب درست: Iran (Ø)، the United States (the)، Mount Everest (Ø)، the Nile (the).",
    fullSentenceEn: "Iran, the United States, Mount Everest, the Nile.",
  },
  focusedHintFa:
    "نکتهٔ کلیدی: کشور ساده و Mount -> Ø | کشور جمع یا با States و نام رود -> the | سؤال پیشنهاد با انتظار مثبت -> some.",
  consolidationItems: [
    {
      id: "g9-1-3-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "She doesn't have ___ pens.",
      promptFa: "تثبیت ۱ (جملهٔ منفی): جای‌خالی را با some یا any پر کنید:",
      cueHighlight: "به نشانهٔ منفی doesn't در جمله دقت کنید",
      acceptedAnswers: ["any"],
      itemErrorRules: [
        { errorCode: "g9-1-3-some-in-negative-sentence", exactWrong: ["some"], pattern: /^some$/i },
      ],
      correctReasonFa: "چون جمله منفی است (doesn't)، از any استفاده می‌کنیم: She doesn't have any pens.",
      fullSentenceEn: "She doesn't have any pens.",
    },
    {
      id: "g9-1-3-sc1-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "You look thirsty. Do you want ___ water?",
      promptFa: "تثبیت ۲ (سؤال پیشنهاد در بافت تازه): جای‌خالی را با some یا any پر کنید:",
      cueHighlight: "گوینده می‌داند مخاطب تشنه است و انتظار پاسخ مثبت دارد",
      acceptedAnswers: ["some"],
      correctReasonFa: "در سؤال تعارف/پیشنهاد با انتظار جواب مثبت (You look thirsty.) از some استفاده می‌کنیم.",
      fullSentenceEn: "You look thirsty. Do you want some water?",
    },
  ],
};

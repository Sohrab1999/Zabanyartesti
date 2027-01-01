/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [g9-2-2] (صفحات ۴۵ و ۴۶ کتاب پایه نهم):
 * جمعِ مختوم به -s فقط با آپاستروف (Dogs' collars) در برابر اسم مفرد خاص مختوم به s (Charles's یا Charles').
 */

import type { SpecialCaseModule } from "../types";

export const G9_2_2_SPECIAL_CASE: SpecialCaseModule = {
  id: "g9-2-2-sc-plural-apostrophe-and-charles",
  titleFa: "مورد ویژه: آپاستروف تنها در جمعِ -s-دار و اسم مفرد مختوم به s (Charles)",
  sourceRefFa: "کتاب پایه نهم (Prospect 3 — درس ۲، صفحات ۴۵ و ۴۶: نکتهٔ جمع با s' و اسم خاص Charles)",
  generalRuleFa:
    "در قاعدهٔ عمومی، برای مالکیت انسان و حیوان به انتهای مالک 's اضافه می‌کنیم (مانند Dog's collar و Sister's backpack).",
  specialConditionFa:
    "شرط ویژهٔ کتاب: (۱) اگر مالک اسم جمعِ باقاعده باشد و به s ختم شود، فقط آپاستروف (') می‌گذاریم و دیگر s اضافه نمی‌کنیم (Dogs' collars)؛ (۲) اگر اسم مفرد باشد و به s ختم شود (مانند Charles)، بیشتر افراد از 's (Charles's) و برخی فقط از آپاستروف (Charles') استفاده می‌کنند.",
  generalLabelFa: "قاعدهٔ عمومی (مالک مفرد با 's):",
  specialLabelFa: "مورد ویژه (جمع با ' تنها و اسم مفرد مختوم به s):",
  comparisons: [
    {
      generalEn: "My sister's backpack (one sister)",
      specialEn: "My sisters' backpacks (more than one sister)",
      noteFa: "جای آپاستروف معنای جمله را عوض می‌کند: پیش از s یعنی مفرد و پس از s یعنی جمع.",
      origin: "textbook",
    },
    {
      generalEn: "Dog's collar (one dog)",
      specialEn: "Dogs' collars (several dogs — NO extra s)",
      noteFa: "برای اسم جمعِ مختوم به s نباید s's بنویسیم؛ فقط یک آپاستروف پس از s کافی است.",
      origin: "textbook",
    },
    {
      generalEn: "Ali's book",
      specialEn: "Charles's book / Charles' book (both accepted)",
      noteFa: "اسم خاص مفرد مختوم به s (مثل Charles) هم با 's (رایج‌تر) و هم با آپاستروف تنها درست است.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g9-2-2-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the correct form for \"the books belonging to several students\":",
    promptFa: "برای ترکیب «کتاب‌های دانش‌آموزان (چند دانش‌آموز)» کدام گزینه درست است؟",
    cueHighlight: "کلمهٔ students جمع است و خودش به s ختم می‌شود",
    options: [
      "the students' books",
      "the students's books",
      "the student's books",
      "the books of the students",
    ],
    acceptedAnswers: ["the students' books"],
    optionErrorMap: {
      1: "g9-2-2-double-s-on-plural-nouns",
      3: "g9-2-2-using-of-for-people",
    },
    correctReasonFa: "چون students جمع و مختوم به s است، فقط یک آپاستروف بعد از s می‌آید: the students' books.",
    fullSentenceEn: "The students' books are on the desk.",
  },
  focusedHintFa:
    "نکتهٔ کلیدی: یک مالک -> 's | چند مالکِ مختوم به s -> فقط ' (students') | اسم مفرد خاص مثل Charles -> Charles's یا Charles'.",
  consolidationItems: [
    {
      id: "g9-2-2-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "textbook",
      promptEn: "Write the English phrase for \"سقف خانه\" using of:",
      promptFa: "تثبیت ۱ (شیء به شیء با of): عبارت «سقف خانه» را به انگلیسی بنویسید:",
      cueHighlight: "الگو: the + جزء + of + the + کل",
      acceptedAnswers: ["the roof of the house", "The roof of the house"],
      itemErrorRules: [
        { errorCode: "g9-2-2-using-s-for-inanimate-objects", exactWrong: ["the house's roof", "house's roof"], pattern: /house's\s+roof/i },
        { errorCode: "g9-2-2-reversed-order-in-of-or-s", exactWrong: ["the house of the roof"], pattern: /house\s+of\s+the\s+roof/i },
      ],
      correctReasonFa: "برای تعلق شیء به شیء از of با ترتیب هم‌جهت فارسی استفاده می‌کنیم: the roof of the house.",
      fullSentenceEn: "I'm on the roof of the house.",
    },
    {
      id: "g9-2-2-sc1-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Write the English phrase for \"اتاق برادرانم\" (more than one brother):",
      promptFa: "تثبیت ۲ (جمعِ -s-دار با آپاستروف تنها): عبارت «اتاق برادرانم» را بنویسید:",
      cueHighlight: "brothers جمع است و به s ختم می‌شود -> فقط آپاستروف (') بگذارید",
      acceptedAnswers: ["my brothers' room", "My brothers' room", "my brothers' room."],
      itemErrorRules: [
        { errorCode: "g9-2-2-double-s-on-plural-nouns", exactWrong: ["my brothers's room"], pattern: /brothers's/i },
        { errorCode: "g9-2-2-using-of-for-people", exactWrong: ["the room of my brothers"], pattern: /of\s+my\s+brothers/i },
      ],
      correctReasonFa: "چون brothers اسم جمع مختوم به s است، فقط آپاستروف بعد از s می‌آید: my brothers' room.",
      fullSentenceEn: "This is my brothers' room.",
    },
  ],
};

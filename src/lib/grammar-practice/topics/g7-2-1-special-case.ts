/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث `[g7-2-1]` — صفات اشاره (پایه هفتم، درس ۲، صفحه ۵۵).
 * محور کاربردی: استفاده از `This is ...` و `These are ...` برای معرفی حضوری انسان (در برابر `That is ... over there`).
 */

import type { SpecialCaseModule } from "../types";

export const G7_2_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "g7-2-1-sc-introduce-people-with-this-these",
  titleFa: "مورد ویژه: معرفی حضوری انسان با This is و These are (در برابر اشاره به دور با That is)",
  sourceRefFa: "کتاب پایه هفتم (Prospect 1 — درس ۲، صفحه ۵۵: معرفی فرد سوم با صفات اشاره)",
  generalRuleFa:
    "در فارسی هنگام معرفی فرد گاهی می‌گوییم «او دوستم است»، اما برای معرفی حضوری فردی که کنار ما ایستاده از کلمهٔ اشاره استفاده می‌شود.",
  specialConditionFa:
    "در انگلیسی در آغاز معرفی حضوری یک نفر کنار خود از This is (مفرد نزدیک) و برای دو نفر یا بیشتر کنار خود از These are (جمع نزدیک) استفاده می‌کنیم؛ اگر فرد در فاصلهٔ دورتر ایستاده باشد از That is استفاده می‌شود.",
  generalLabelFa: "معرفی یک نفر کنار ما (مفرد نزدیک):",
  specialLabelFa: "تغییر به جمع نزدیک یا فرد دور:",
  comparisons: [
    {
      generalEn: "This is my classmate, Reza.",
      specialEn: "These are my classmates, Reza and Ali.",
      noteFa: "با تغییر تعداد از یک هم‌کلاسی به دو هم‌کلاسی کنار ما، هم صفت اشاره (This -> These) و هم فعل (is -> are) جمع می‌شوند.",
      origin: "supplementary",
    },
    {
      generalEn: "This is my friend, Sara.",
      specialEn: "That is our teacher over there.",
      noteFa: "برای معرفی فرد کنار خود از This is و برای اشاره به معلمی که دورتر ایستاده (over there) از That is استفاده می‌کنیم.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g7-2-1-sc1-diag",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "___ are my friends. (Two friends standing next to us)",
    promptFa: "می‌خواهیم دو دوست را که درست کنار ما ایستاده‌اند معرفی کنیم؛ کدام صفت اشاره کاملاً درست است؟",
    cueHighlight: "دو دوست (جمع با are / friends) + کنار ما (نزدیک) ← These",
    options: ["This", "That", "These", "Those"],
    acceptedAnswers: ["These"],
    optionErrorMap: {
      0: "g7-2-1-this-these-spelling",
      1: "g7-2-1-number-mismatch",
      3: "g7-2-1-distance-mismatch",
    },
    correctReasonFa: "چون دو دوست جمع هستند (فعل are و اسم جمع friends) و کنار ما (نزدیک) ایستاده‌اند، تنها گزینهٔ دقیق These است.",
    fullSentenceEn: "These are my friends.",
  },
  focusedHintFa:
    "دوباره دو نشانه را کنار هم بررسی کن: اسم جمع friends و فعل are یعنی تعداد جمع است، و عبارت «کنار ما ایستاده‌اند» یعنی نزدیک‌اند ← پس باید These را انتخاب کنی.",
  consolidationItems: [
    {
      id: "g7-2-1-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "___ is our teacher over there.",
      promptFa: "یک معلم در آن سوی حیاط (دور) ایستاده است؛ جای‌خالی را با صفت اشارهٔ درست پر کنید:",
      cueHighlight: "فعل is و یک معلم (مفرد) + قید over there (دور) ← That",
      acceptedAnswers: ["that"],
      itemErrorRules: [
        { errorCode: "g7-2-1-distance-mismatch", exactWrong: ["this"], pattern: /^this$/i },
        { errorCode: "g7-2-1-this-these-spelling", exactWrong: ["those"], pattern: /^those$/i },
        { errorCode: "g7-2-1-number-mismatch", exactWrong: ["these"], pattern: /^these$/i },
      ],
      correctReasonFa: "برای معرفی یک نفر (مفرد با فعل is) که در فاصلهٔ دور (over there) قرار دارد، از That استفاده می‌کنیم.",
      fullSentenceEn: "That is our teacher over there.",
    },
    {
      id: "g7-2-1-sc1-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "___ is my classmate, Ali. He is standing here.",
      promptFa: "می‌خواهیم هم‌کلاسی خود (علی) را که همین‌جا کنار ما ایستاده معرفی کنیم؛ جای‌خالی را تکمیل کنید:",
      cueHighlight: "یک نفر (فعل is) + قید here (نزدیک) ← This",
      acceptedAnswers: ["this"],
      itemErrorRules: [
        { errorCode: "g7-2-1-distance-mismatch", exactWrong: ["that"], pattern: /^that$/i },
        { errorCode: "g7-2-1-this-these-spelling", exactWrong: ["these"], pattern: /^these$/i },
        { errorCode: "g7-2-1-number-mismatch", exactWrong: ["those"], pattern: /^those$/i },
      ],
      correctReasonFa: "برای معرفی حضوری یک نفر کنار خود (here) در انگلیسی از This is استفاده می‌کنیم.",
      fullSentenceEn: "This is my classmate, Ali. He is standing here.",
    },
  ],
};

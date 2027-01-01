/**
 * ماژول کامل تمرین تطبیقی مبحث `[g7-2-3]` — عبارت آشنایی، `Too`، `He/She` و مالکیت `'s`.
 * پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۲ (صفحه ۵۵).
 */

import type { GrammarPracticeTopic } from "../types";
import { G7_2_3_REINFORCEMENT_ITEMS, G7_2_3_TRANSFER_ITEMS } from "./g7-2-3-extra-items";
import { G7_2_3_ITEMS } from "./g7-2-3-items";
import { G7_2_3_ERROR_RULES, G7_2_3_REMEDIATION } from "./g7-2-3-rules";
import { G7_2_3_SPECIAL_CASE } from "./g7-2-3-special-case";

export const G7_2_3_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-7",
  lessonId: "g7-2-3",
  lessonNumber: 2,
  titleFa: "عبارت آشنایی، کاربرد Too و He/She و مالکیت با 's",
  titleEn: "Nice to Meet You, Too & He/She & 's",
  prerequisites: [
    {
      id: "g7-0-3",
      labelFa: "شناخت ضمایر فاعلی (I / He / She) از مبحث g7-0-3",
    },
    {
      id: "g7-1-2",
      labelFa: "کاربرد فعل to be (is / am / are) در جمله از مبحث g7-1-2",
    },
    {
      id: "g7-1-3",
      labelFa: "شناخت القاب احترام Mr. و Mrs. و Ms. از مبحث g7-1-3",
    },
  ],
  diagnosticItems: [
    {
      id: "g7-2-3-diag-1",
      promptFa: "برای Mrs. Kamali کدام ضمیر فاعلی (He یا She) درست است؟",
      promptEn: "Which subject pronoun (He or She) matches 'Mrs. Kamali'?",
      options: ["She (برای خانم‌ها و القاب Mrs. / Ms. / Miss)", "He (برای آقایان و لقب Mr.)"],
      correctIndex: 0,
      explanationFa: "لقب Mrs. برای خانم‌های متأهل به کار می‌رود؛ پس ضمیر فاعلی درست برای Mrs. Kamali کلمهٔ She است.",
    },
    {
      id: "g7-2-3-diag-2",
      promptFa: "وقتی کسی می‌گوید Nice to meet you. برای گفتن «من هم همین‌طور» چه کلمه‌ای به آخر جمله اضافه می‌کنیم؟",
      promptEn: "When someone says 'Nice to meet you.', which word do we add at the end to reply?",
      options: ["too (در انتهای عبارت: Nice to meet you, too.)", "two (عدد دو)"],
      correctIndex: 0,
      explanationFa: "کلمهٔ too (با دو حرف o) به معنای «هم / همچنین» در انتهای پاسخ آشنایی قرار می‌گیرد: Nice to meet you, too.",
    },
  ],
  examples: [
    {
      en: "Nice to meet you. / Glad to meet you. / Pleased to meet you. → Nice to meet you, too.",
      fa: "از دیدار یا آشنایی شما خوشبختم. ← من هم از دیدار شما خوشبختم.",
      origin: "textbook",
      noteFa: "متن صفحه ۵۵ کتاب: برای بازگرداندن جمله به مخاطب، کلمهٔ too را در انتهای جمله می‌آوریم.",
    },
    {
      en: "He is my teacher Mr. Kamali.",
      fa: "او (مذکر) معلم من آقای کمالی است. (چون مرد است از ضمیر مذکر استفاده می‌کنیم)",
      origin: "textbook",
      noteFa: "مثال عینی صفحه ۵۵ کتاب: هم‌جنسی ضمیر He با لقب آقایان Mr.",
    },
    {
      en: "She is my teacher Mrs. / Ms Kamali.",
      fa: "او (مؤنث) معلم من خانم کمالی است. (چون زن است از ضمیر مؤنث استفاده می‌کنیم)",
      origin: "textbook",
      noteFa: "مثال عینی صفحه ۵۵ کتاب: هم‌جنسی ضمیر She با القاب خانم‌ها Mrs. / Ms.",
    },
    {
      en: "Student's name / Students' names",
      fa: "اسم دانش‌آموز (مفرد) / اسامی دانش‌آموزان (جمع)",
      origin: "textbook",
      noteFa: "نکتهٔ عینی صفحه ۵۵ کتاب: برای مفرد 's و برای اسم جمعِ s-دار فقط آپاستروف پس از s می‌آید.",
    },
    {
      en: "Glad to meet you, too.",
      fa: "من هم از آشنایی با شما خوشحالم.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای کاربرد too در انتهای سایر عبارت‌های آشنایی.",
    },
    {
      en: "Reza's pen",
      fa: "خودکارِ رضا",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای الگوی مالک مفرد + 's + اسم مملوک.",
    },
    {
      en: "Teachers' room",
      fa: "اتاقِ معلمان",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای الگوی مالک جمعِ s-دار + آپاستروف + اسم مملوک.",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. بدون نگرانی گام‌به‌گام بررسی کنید: (۱) در مالکیت، ابتدا نام مالک را پیدا کنید و اول بنویسید؛ (۲) بررسی کنید مالک مفرد است ('s) یا جمعِ s-دار (s' بدون s دوم)؛ (۳) در پاسخ آشنایی، too را در انتهای جمله قرار دهید.",
  errorTaxonomy: G7_2_3_ERROR_RULES,
  specialCase: G7_2_3_SPECIAL_CASE,
  remediation: G7_2_3_REMEDIATION,
  items: G7_2_3_ITEMS,
  transferItems: G7_2_3_TRANSFER_ITEMS,
  reinforcementItems: G7_2_3_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: ساخت جملهٔ کوتاه با مالکیت مفرد ('s) و جمع (s')",
    instructionsFa:
      "بدون نگاه به صفحه ۵۵ کتاب دو جملهٔ کوتاه انگلیسی (حداقل ۳ واژه) بنویسید: (۱) یک جمله با مالکیت مفرد جاندار (مانند This is Sara's bag.)؛ (۲) یک جمله با مالکیت اسم جمعِ s-دار و آپاستروف پس از s (مانند This is a girls' school.).",
    prompts: [
      {
        id: "g7-2-3-ret-singular",
        labelFa: "۱. جملهٔ کوتاه با مالکیت مفرد جاندار 's (مانند This is Sara's bag.):",
        placeholderEn: "This is Sara's bag.",
        requiredCues: [],
        targetTense: "g7-2-3-singular-possessive-phrase",
      },
      {
        id: "g7-2-3-ret-plural",
        labelFa: "۲. جملهٔ کوتاه با مالکیت جمعِ s-دار s' (مانند This is a girls' school.):",
        placeholderEn: "This is a girls' school.",
        requiredCues: [],
        targetTense: "g7-2-3-plural-possessive-phrase",
      },
    ],
  },
  completionRule: { minCorrect: 4, minDistinctFormats: 2, requireSpecialCase: true },
};

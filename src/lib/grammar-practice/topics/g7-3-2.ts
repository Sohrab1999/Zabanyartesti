/**
 * ماژول کامل تمرین تطبیقی مبحث `[g7-3-2]` — اعشار، کسر و درصد (`Decimals, Fractions & Percent`).
 * پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۳ (صفحات ۶۱ و ۶۲).
 */

import type { GrammarPracticeTopic } from "../types";
import { G7_3_2_REINFORCEMENT_ITEMS, G7_3_2_TRANSFER_ITEMS } from "./g7-3-2-extra-items";
import { G7_3_2_ITEMS } from "./g7-3-2-items";
import { G7_3_2_ERROR_RULES, G7_3_2_REMEDIATION } from "./g7-3-2-rules";
import { G7_3_2_SPECIAL_CASE } from "./g7-3-2-special-case";

export const G7_3_2_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-7",
  lessonId: "g7-3-2",
  lessonNumber: 3,
  titleFa: "اعشار، کسر و درصد",
  titleEn: "Decimals, Fractions & Percent",
  prerequisites: [
    {
      id: "g7-3-1",
      labelFa: "تسلط بر اعداد اصلی (one, two, three...) و اعداد ترتیبی (third, fourth, sixth...) از مبحث g7-3-1",
    },
  ],
  diagnosticItems: [
    {
      id: "g7-3-2-diag-1",
      promptFa: "در عدد اعشاری 3.25، دو رقم پس از ممیز (25) را در انگلیسی چگونه می‌خوانیم؟",
      promptEn: "In the decimal 3.25, how do we read the digits '25' after the decimal point?",
      options: ["two five (رقم‌به‌رقم پس از point)", "twenty-five (به‌صورت عدد دورقمی)"],
      correctIndex: 0,
      explanationFa: "در انگلیسی رقم‌های سمت راست ممیز اعشار (point) همیشه تک‌به‌تک خوانده می‌شوند: three point two five.",
    },
    {
      id: "g7-3-2-diag-2",
      promptFa: "در خوانش کسر 1/3، کدام بخش با عدد اصلی و کدام بخش با عدد ترتیبی خوانده می‌شود؟",
      promptEn: "In the fraction 1/3, which part uses a cardinal number and which uses an ordinal number?",
      options: ["صورت با عدد اصلی (one) و مخرج با عدد ترتیبی (third)", "صورت و مخرج هر دو با عدد اصلی (one three)"],
      correctIndex: 0,
      explanationFa: "در کسر انگلیسی همیشه صورت عدد اصلی و مخرج عدد ترتیبی است: 1/3 = one third (و برای 1/2 استثنای one half).",
    },
  ],
  examples: [
    {
      en: "0.05 = naught point zero five / point oh five",
      fa: "صفر ممیز صفر پنج — صفر قبل از اعشار با naught و صفر بعد از اعشار با zero یا oh خوانده می‌شود.",
      origin: "textbook",
      noteFa: "مثال عینی صفحه ۶۱ کتاب: کاربرد naught پیش از point و خوانش تک‌رقمی zero five / oh five پس از آن.",
    },
    {
      en: "1/3 = one third | 1/2 = one half",
      fa: "یک‌سوم و یک‌دوم",
      origin: "textbook",
      noteFa: "جدول کسرهای صفحه ۶۲ کتاب: الگوی صورت اصلی + مخرج ترتیبی و استثنای مهم 1/2 = one half.",
    },
    {
      en: "3/4 = three fourth | 5/6 = five sixth",
      fa: "سه‌چهارم و پنج‌ششم (صورت جدول کتاب)",
      origin: "textbook",
      noteFa: "جدول کسرهای صفحه ۶۲ کتاب؛ در انگلیسی معیار وقتی صورت بیشتر از ۱ باشد s جمع نیز می‌گیرد: three fourths / three quarters و five sixths.",
    },
    {
      en: "5% = five percent | 25% = twenty-five percent",
      fa: "پنج درصد و بیست‌وپنج درصد",
      origin: "textbook",
      noteFa: "جدول درصدهای صفحه ۶۲ کتاب: عدد به حروف + واژهٔ مفرد percent در پایان.",
    },
    {
      en: "36.25% = thirty-six point two five percent",
      fa: "سی‌وشش ممیز دو پنج درصد",
      origin: "textbook",
      noteFa: "مثال ترکیبی اعشار + درصد در جدول صفحه ۶۲ کتاب.",
    },
    {
      en: "100% = one hundred percent | 400% = four hundred percent",
      fa: "صد درصد و چهارصد درصد",
      origin: "textbook",
      noteFa: "جدول درصدهای صفحه ۶۲ کتاب: بدون s جمع روی hundred و percent.",
    },
    {
      en: "2.14 = two point one four",
      fa: "دو ممیز یک چهار",
      origin: "supplementary",
      noteFa: "تمرکز بر خوانش تک‌رقمی پس از point (one four نه fourteen).",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. گام‌به‌گام بررسی کنید: (۱) در اعشار، ممیز را با point و رقم‌های بعد از آن را تک‌تک بنویسید؛ (۲) در کسر، صورت را اصلی و مخرج را ترتیبی (و برای 1/2، one half) بنویسید؛ (۳) در درصد، عدد را اول و واژهٔ مفرد percent را در پایان بیاورید.",
  errorTaxonomy: G7_3_2_ERROR_RULES,
  specialCase: G7_3_2_SPECIAL_CASE,
  remediation: G7_3_2_REMEDIATION,
  items: G7_3_2_ITEMS,
  transferItems: G7_3_2_TRANSFER_ITEMS,
  reinforcementItems: G7_3_2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۳بخشی: تولید یک عدد اعشاری، یک کسر و یک درصد تازه به حروف انگلیسی",
    instructionsFa:
      "بدون نگاه به صفحات ۶۱ و ۶۲ کتاب، در هر کادر یک عبارت کوتاه انگلیسی (حداقل ۳ واژه) بنویسید: (۱) خوانش یک عدد اعشاری مانند one point zero eight؛ (۲) یک کسر در جملهٔ کوتاه مانند It is one third. یا It is three fourths.؛ (۳) یک درصد در جملهٔ کوتاه مانند It is seventy-five percent. یا thirty-six point two five percent.",
    prompts: [
      {
        id: "g7-3-2-ret-decimal",
        labelFa: "۱. خوانش یک عدد اعشاری تازه به حروف (مانند one point zero eight):",
        placeholderEn: "one point zero eight",
        requiredCues: [],
        targetTense: "g7-3-2-decimal-reading",
      },
      {
        id: "g7-3-2-ret-fraction",
        labelFa: "۲. خوانش یک کسر در عبارت کوتاه (مانند It is one third. یا It is three fourths.):",
        placeholderEn: "It is one third.",
        requiredCues: [],
        targetTense: "g7-3-2-fraction-reading",
      },
      {
        id: "g7-3-2-ret-percent",
        labelFa: "۳. خوانش یک درصد در عبارت کوتاه (مانند It is seventy-five percent.):",
        placeholderEn: "It is seventy-five percent.",
        requiredCues: [],
        targetTense: "g7-3-2-percent-reading",
      },
    ],
  },
  completionRule: { minCorrect: 4, minDistinctFormats: 2, requireSpecialCase: true },
};

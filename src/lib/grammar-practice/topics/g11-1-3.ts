/**
 * بستهٔ کامل مبحث [g11-1-3] پایه یازدهم Vision 2 (سومین مبحث پایه یازدهم: ۳ / ۹ و تکمیل درس ۱):
 * «اعداد و ترتیب اجزای جمله (Numbers & Word Order)»
 * برگرفته از src/data/grade-11/grammar.ts (خطوط ۳۸۰–۵۵۰) و ۸ تست واقعی منبع (بدون تغییر منابع).
 */

import type { GrammarPracticeTopic } from "../types";
import { G11_1_3_REINFORCEMENT_ITEMS, G11_1_3_TRANSFER_ITEMS } from "./g11-1-3-extra-items";
import { G11_1_3_ITEMS } from "./g11-1-3-items";
import { G11_1_3_ERROR_RULES, G11_1_3_REMEDIATION } from "./g11-1-3-rules";
import { G11_1_3_SPECIAL_CASE } from "./g11-1-3-special-case";

export const G11_1_3_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-11",
  lessonId: "g11-1-3",
  lessonNumber: 1,
  titleFa: "اعداد و ترتیب اجزای جمله",
  titleEn: "Numbers & Word Order",
  prerequisites: [
    { id: "g9-1-1", labelFa: "ترتیب اجزای جمله در جملات ساده (پایه نهم)" },
    { id: "g9-4-2", labelFa: "جایگاه قیدهای تکرار در جمله (پایه نهم)" },
    { id: "g11-1-1", labelFa: "اسامی قابل شمارش، غیرقابل شمارش و واحدهای اندازه‌گیری (درس ۱ پایه یازدهم)" },
    { id: "g11-1-2", labelFa: "صفت‌های شمارش و کمیت‌سنج‌ها (درس ۱ پایه یازدهم)" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای خطای مشخص منطبق نبود. این ۳ محور کلیدی را بررسی کنید: (۱) بعد از عدد دقیق، hundred/thousand/million مفرد است (بدون -s و of) و خط‌تیره فقط بین دهگان و یکان ۲۱–۹۹ قرار می‌گیرد؛ (۲) ترتیب جمله S + Aux + V + O + Manner + Place (کوچک به بزرگ) + Time است و قیدهای منفی‌ساز (rarely/seldom/hardly/never) بدون not می‌آیند؛ (۳) How many با اسم/واحد جمع و How much با اسم غیرقابل‌شمارش مستقیم می‌آید.",
  diagnosticItems: [
    {
      id: "g11-1-3-diag-1",
      promptFa: "کدام عبارت از نظر نگارش عدد در زبان انگلیسی درست است؟",
      promptEn: "Choose the grammatically correct number phrase:",
      options: [
        "three hundred horses (بعد از عدد دقیق، hundred مفرد و بدون of می‌ماند)",
        "three hundreds horses (بعد از عدد سه باید hundred جمع بسته شود)",
        "hundreds horses (در مفهوم کلی بدون حرف اضافهٔ of می‌نویسیم)",
      ],
      correctIndex: 0,
      explanationFa:
        "طبق نکات ۳ و ۵ ص ۲۷ کتاب، بعد از عدد دقیق hundred/thousand/million مفرد است (three hundred horses) و در مفهوم کلی همراه با of می‌آید (hundreds of horses).",
    },
    {
      id: "g11-1-3-diag-2",
      promptFa: "در جملهٔ «How ___ (many / much) cups of coffee do you drink?» با وجود اینکه coffee غیرقابل‌شمارش است، چرا How many می‌آید؟",
      promptEn: "How ___ cups of coffee do you drink?",
      options: [
        "many — چون کلمهٔ بلافاصله بعد از جای‌خالی یعنی cups واحد شمارشِ جمع و قابل‌شمارش است",
        "much — چون coffee در ادامهٔ عبارت غیرقابل‌شمارش است و همیشه How much می‌گیرد",
        "هر دو گزینهٔ many و much پیش از cups of coffee درست هستند",
      ],
      correctIndex: 0,
      explanationFa:
        "طبق مثال خط ۵۴۵ کتاب (ص ۲۷): واحدهای اندازه‌گیری (cups / bottles / glasses) اسم قابل‌شمارش محسوب می‌شوند؛ پس پیش از cups of coffee همیشه How many می‌آید.",
    },
  ],
  examples: [
    { en: "twelve books ✓ / three bottles of milk ✓ / Not: five milk ✗", fa: "از عدد قبل از اسم غیرقابل‌شمارش نمی‌توان استفاده کرد؛ اما قبل از واحد اندازه‌گیری بلامانع است.", origin: "textbook",
      noteFa: "مثال رسمی خط ۳۹۶ منبع: عدد مستقیم فقط با اسم قابل‌شمارش یا واحد اندازه‌گیری می‌آید." },
    { en: "twenty-five languages / eighty-three horses / seventy-six students / forty-seven books", fa: "اسم جمع قابل‌شمارش بعد از اعداد مرکب ۲۱ تا ۹۹ با خط‌تیره میان دهگان و یکان.", origin: "textbook",
      noteFa: "مثال رسمی خط ۴۲۰ منبع: خط‌تیره فقط میان دهگان و یکان قرار می‌گیرد (هرگز پیش از اسم نیست)." },
    { en: "three hundred horses / eight thousand dollars / one million books / five billion birds", fa: "اعداد صد، هزار، میلیون و میلیارد پس از عدد دقیق همیشه مفرد و بدون of هستند.", origin: "textbook",
      noteFa: "مثال رسمی خط ۴۳۳ منبع: پس از عدد مشخص، hundred/thousand/million جمع بسته نمی‌شوند." },
    { en: "hundreds of students / thousands of books / millions of birds / billions of cells", fa: "صدها دانش‌آموز / هزاران کتاب / میلیون‌ها پرنده / میلیاردها سلول.", origin: "textbook",
      noteFa: "مثال رسمی خط ۴۵۰ منبع: برای مفاهیم کلی نامعین، جمع + حرف اضافهٔ of به کار می‌رود." },
    { en: "I bought four interesting books last week.", fa: "من هفتهٔ گذشته چهار کتاب جالب خریدم.", origin: "textbook",
      noteFa: "مثال رسمی خط ۴۶۹ منبع: الگوی «عدد + صفت + اسم جمع قابل‌شمارش» (بدون معرف/حرف اضافه)." },
    { en: "The children are playing football happily at the park right now.", fa: "بچه‌ها همین الان با خوشحالی در پارک در حال فوتبال بازی کردن هستند.", origin: "textbook",
      noteFa: "مثال رسمی خط ۴۸۱ منبع (ص ۳۲): ترتیب ۷جزئی فاعل + کمکی + اصلی + مفعول + حالت + مکان + زمان." },
    { en: "I rarely go swimming.", fa: "من به‌ندرت به شنا می‌روم (تقریباً به شنا نمی‌روم).", origin: "textbook",
      noteFa: "مثال رسمی خط ۵۱۸ منبع (ص ۳۳): قید منفی‌ساز rarely جمله را منفی می‌کند و نیاز به not ندارد." },
    { en: "Sometimes I have lunch at work.", fa: "بعضی اوقات ناهار را در محل کار می‌خورم.", origin: "textbook",
      noteFa: "مثال رسمی خط ۵۲۳ منبع با ترجمهٔ روان اصلاح‌شده: قید sometimes می‌تواند در ابتدا یا انتهای جمله بیاید." },
    { en: "How many cups of coffee do you drink for breakfast?", fa: "چند فنجان قهوه برای صبحانه می‌نوشی؟", origin: "textbook",
      noteFa: "مثال رسمی خط ۵۴۵ منبع (ص ۲۷): واحد شمارش جمع cups پیش از of با How many می‌آید." },
    { en: "How much sugar do you need for the cake?", fa: "چه مقدار شکر برای کیک لازم داری؟", origin: "supplementary",
      noteFa: "مثال تکمیلی: پرسش مقدار اسم غیرقابل‌شمارش مستقیم (sugar) با How much." },
    { en: "He seldom watches TV at night.", fa: "او به‌ندرت شب‌ها تلویزیون تماشا می‌کند.", origin: "supplementary",
      noteFa: "مثال تکمیلی: کاربرد قید تکرار منفی‌ساز seldom با فعل مثبت (بدون doesn't)." },
    { en: "She lives in a small room in Tehran.", fa: "او در اتاقی کوچک در تهران زندگی می‌کند.", origin: "supplementary",
      noteFa: "مثال تکمیلی نکتهٔ قید مکان ص ۳۲: چینش دو قید مکان از کوچک به بزرگ (in a small room → in Tehran)." },
  ],
  errorTaxonomy: G11_1_3_ERROR_RULES,
  specialCases: [G11_1_3_SPECIAL_CASE],
  remediation: G11_1_3_REMEDIATION,
  items: G11_1_3_ITEMS,
  transferItems: G11_1_3_TRANSFER_ITEMS,
  reinforcementItems: G11_1_3_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: الگوی «عدد + صفت + اسم جمع» با ترتیب قیدها و سؤال «How many + واحد شمارش جمع»",
    instructionsFa:
      "دو جملهٔ تازه بدون نگاه به درسنامه بنویسید: (۱) یک جملهٔ کامل انگلیسی شامل «عدد (۲+) + صفت + اسم جمع» و ترتیب قیدهای «حالت + مکان + زمان» (قید زمان در ابتدا یا انتها مجاز است)؛ (۲) یک جملهٔ پرسشی با «How many + واحد شمارش جمع + of + اسم غیرقابل‌شمارش».",
    prompts: [
      {
        id: "g11-1-3-ret-order",
        labelFa: "۱. جملهٔ کامل با «عدد + صفت + اسم جمع» و ترتیب «حالت + مکان + زمان»:",
        placeholderEn: "I bought four interesting books happily at the bookstore last week.",
        requiredCues: [],
        targetTense: "g11-1-3-number-adj-word-order",
      },
      {
        id: "g11-1-3-ret-how-many",
        labelFa: "۲. جملهٔ پرسشی با «How many + واحد شمارش جمع + of + اسم غیرقابل‌شمارش»:",
        placeholderEn: "How many cups of coffee do you drink for breakfast?",
        requiredCues: [],
        targetTense: "g11-1-3-how-many-measure",
      },
    ],
  },
  completionRule: { minCorrect: 6, minDistinctFormats: 3, requireSpecialCase: true },
};

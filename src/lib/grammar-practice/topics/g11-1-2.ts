/**
 * بستهٔ کامل مبحث [g11-1-2] پایه یازدهم Vision 2 (دومین مبحث پایه یازدهم: ۲ / ۹):
 * «صفت‌های شمارش — کمیت‌ها (Quantifiers)»
 * برگرفته از src/data/grade-11/grammar.ts (خطوط ۱۴۳–۳۷۷) و تست‌های واقعی درس ۱ (بدون تغییر منابع).
 */

import type { GrammarPracticeTopic } from "../types";
import { G11_1_2_REINFORCEMENT_ITEMS, G11_1_2_TRANSFER_ITEMS } from "./g11-1-2-extra-items";
import { G11_1_2_ITEMS } from "./g11-1-2-items";
import { G11_1_2_ERROR_RULES, G11_1_2_REMEDIATION } from "./g11-1-2-rules";
import { G11_1_2_SC_DUAL_NOUNS } from "./g11-1-2-special-case-dual";
import { G11_1_2_SC_GOLDEN_KEYS } from "./g11-1-2-special-case-keys";

export const G11_1_2_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-11",
  lessonId: "g11-1-2",
  lessonNumber: 1,
  titleFa: "صفت‌های شمارش (کمیت‌ها)",
  titleEn: "Quantifiers",
  prerequisites: [
    { id: "g11-1-1", labelFa: "اسامی قابل شمارش و غیرقابل شمارش (درس ۱ پایه یازدهم)" },
    { id: "l2-g1", labelFa: "صفت‌های عالی برای ساختار one of the best (درس ۲ پایه دهم)" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای خطای مشخص منطبق نبود. این ۴ گام تشخیص را بررسی کنید: (۱) اسم قابل‌شمارش جمع، مفرد یا غیرقابل‌شمارش است؟ (۲) جمله مثبت است یا منفی/سؤالی؟ (۳) آیا کلیدواژهٔ only / very / one of / both / every / years هست؟ (۴) آیا بلافاصله بعد از جای‌خالی اسم وجود دارد؟",
  diagnosticItems: [
    {
      id: "g11-1-2-diag-1",
      promptFa: "در «There are ___ students, so the class cannot start.» و «They have lived in Rasht for ___ years.» کدام جفت درست است؟",
      promptEn: "Choose the exact pair for negative insufficiency & time expression:",
      options: [
        "few / many (few = خیلی کم و ناکافی؛ و قبل از years فقط many می‌آید نه a lot of)",
        "a few / a lot of (a few برای ناکافی بودن و a lot of قبل از years درست است)",
        "few / a lot of (هر دو برای ناکافی بودن و عبارات زمانی به کار می‌روند)",
      ],
      correctIndex: 0,
      explanationFa:
        "چون کلاس تشکیل نمی‌شود به معنای منفی few نیاز داریم (ص ۲۶) و طبق نکتهٔ ص ۲۵ قبل از years/months/weeks/days فقط many می‌آید.",
    },
    {
      id: "g11-1-2-diag-2",
      promptFa: "در جملهٔ «One of my best students ___ (has / have) many books.» چرا فعل مفرد می‌آید؟",
      promptEn: "One of my best students ___ many books.",
      options: [
        "has — چون فاعل اصلی «یکی از» (one) است، پس با وجود اسم جمع (students) فعل همیشه مفرد می‌آید",
        "have — چون کلمهٔ قبل از فعل یعنی students جمع است و فعل باید جمع باشد",
        "هر دو فعل has و have بعد از one of درست هستند",
      ],
      correctIndex: 0,
      explanationFa:
        "طبق نکتهٔ کنکوری ص ۲۶ کتاب (خط ۳۱۱): فرمول طلایی one of + اسم جمع + فعل مفرد است (One of my best students has...).",
    },
  ],
  examples: [
    { en: "They have lived in Rasht for many years.", fa: "آنها خیلی سال است که در رشت زندگی کرده‌اند.", origin: "textbook",
      noteFa: "مثال رسمی خط ۲۱۱ منبع: قبل از years/months/weeks/days فقط many می‌آید (نه a lot of)." },
    { en: "My brother usually drinks a lot of coffee at night.", fa: "برادرم معمولاً قهوه‌ی زیادی را در شب می‌خورد.", origin: "textbook",
      noteFa: "مثال رسمی خط ۲۲۵ منبع: در جملهٔ مثبت به‌جای much تنها از a lot of / lots of استفاده می‌شود." },
    { en: "I didn't have much money to buy a present for my mother.", fa: "من پول زیادی برای خرید کادو برای مادرم نداشتم.", origin: "textbook",
      noteFa: "مثال رسمی خط ۲۲۴ منبع: کاربرد much با اسم غیرقابل‌شمارش در جملهٔ منفی." },
    { en: "Would you like some milk?", fa: "آیا کمی شیر میل دارید؟", origin: "textbook",
      noteFa: "مثال رسمی خط ۲۴۰ منبع: کاربرد some در جملهٔ سؤالی برای درخواست یا پیشنهاد." },
    { en: "Our village is small. There are only a few houses.", fa: "روستای ما کوچک است و فقط تعداد کمی خانه وجود دارد.", origin: "textbook",
      noteFa: "مثال رسمی خط ۲۷۲ منبع: ترکیب کلیدی only + a few با اسم جمع قابل‌شمارش." },
    { en: "He has very little time to do his homework.", fa: "او برای انجام تکلیفش وقت خیلی کمی دارد (تقریباً وقت ندارد!).", origin: "textbook",
      noteFa: "مثال رسمی خط ۲۸۶ منبع: ترکیب کلیدی very + little با مفهوم منفی بدون not." },
    { en: "She studies a lot. She wants to pass her exams.", fa: "او خیلی زیاد مطالعه می‌کند و می‌خواهد امتحان را پاس کند.", origin: "textbook",
      noteFa: "مثال رسمی خط ۲۹۹ منبع: قید a lot بعد از فعل بدون of و بدون اسم." },
    { en: "One of my best students has many story books.", fa: "یکی از بهترین دانش‌آموزانم کتاب‌های داستان زیادی دارد.", origin: "textbook",
      noteFa: "مثال رسمی خط ۳۱۱ منبع: one of + صفت عالی + اسم جمع + فعل مفرد." },
    { en: "Both of my brothers are doctors.", fa: "هر دوی برادرانم پزشک هستند.", origin: "textbook",
      noteFa: "مثال رسمی خط ۳۲۳ منبع: both + اسم جمع + فعل جمع." },
    { en: "Every pencil in his pencil case has a different color.", fa: "هر مدادی در جامدادی‌اش رنگ متفاوتی دارد.", origin: "textbook",
      noteFa: "مثال رسمی خط ۳۳۵ منبع: every / each + اسم مفرد + فعل مفرد." },
    { en: "It is necessary for any member of the club to come on time.", fa: "لازم است که هر عضو باشگاه سر وقت بیاید.", origin: "textbook",
      noteFa: "مثال رسمی خط ۳۴۹ منبع: any به معنی «هر» در جملهٔ مثبت قبل از اسم مفرد قابل‌شمارش." },
    { en: "I found two hairs in my soup. / Her hair is black.", fa: "دو تار مو در سوپم پیدا کردم. / موی سر او مشکی است.", origin: "supplementary",
      noteFa: "مثال تکمیلی جدول معانی دوگانه ص ۲۸: hair (تار مو = شمارشی ↔ موی سر = غیرشمارشی)." },
    { en: "There isn't much room in the car. / There are three rooms in this house.", fa: "فضای زیادی در ماشین نیست. / سه اتاق در این خانه وجود دارد.", origin: "supplementary",
      noteFa: "مثال تکمیلی جدول معانی دوگانه ص ۲۸: room (فضا = غیرشمارشی ↔ اتاق = شمارشی)." },
  ],
  errorTaxonomy: G11_1_2_ERROR_RULES,
  specialCases: [G11_1_2_SC_GOLDEN_KEYS, G11_1_2_SC_DUAL_NOUNS],
  remediation: G11_1_2_REMEDIATION,
  items: G11_1_2_ITEMS,
  transferItems: G11_1_2_TRANSFER_ITEMS,
  reinforcementItems: G11_1_2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۴تله‌ای: one of، very little، قید a lot و تقابل many times / much time",
    instructionsFa:
      "چهار جملهٔ تازه بدون نگاه به درسنامه بنویسید: (۱) جمله با one of + اسم جمع + فعل مفرد، (۲) جمله با very little + غیرقابل‌شمارش بدون not، (۳) جمله با قید a lot بدون of و بدون اسم، و (۴) جملهٔ مقایسه‌ای با many times (دفعه) در برابر much time (وقت).",
    prompts: [
      {
        id: "g11-1-2-ret-one-of",
        labelFa: "۱. جملهٔ تازه با ساختار one of + اسم جمع + فعل مفرد:",
        placeholderEn: "One of my best students has many books.",
        requiredCues: [],
        targetTense: "g11-1-2-one-of",
      },
      {
        id: "g11-1-2-ret-very-little",
        labelFa: "۲. جملهٔ تازه با very little + اسم غیرقابل‌شمارش (بدون not):",
        placeholderEn: "Gary has very little time for his family.",
        requiredCues: [],
        targetTense: "g11-1-2-very-little",
      },
      {
        id: "g11-1-2-ret-a-lot",
        labelFa: "۳. جملهٔ تازه با قید a lot بعد از فعل (بدون of و بدون اسم):",
        placeholderEn: "She studies a lot every evening.",
        requiredCues: [],
        targetTense: "g11-1-2-a-lot-adverb",
      },
      {
        id: "g11-1-2-ret-times",
        labelFa: "۴. جملهٔ مقایسه‌ای با many times (دفعه) و much time (وقت در منفی/سؤال):",
        placeholderEn: "I visited Shiraz many times, but I don't have much time this year.",
        requiredCues: [],
        targetTense: "g11-1-2-times-vs-time",
      },
    ],
  },
  completionRule: { minCorrect: 6, minDistinctFormats: 3, requireSpecialCase: true },
};

/**
 * ماژول کامل تمرین تطبیقی مبحث `[g7-0-2]` — حروف ترکیبی (`Letter Combinations`).
 * پایه هفتم · `grade-7` (Prospect 1 — جزوهٔ دکتر حسن لطفی) · درس ۰ (مرور شروع، صفحات ۳۵ تا ۳۷).
 * دومین مبحث پایه هفتم (`۲ / ۲۱`) و سی‌ویکمین مبحث ثبت‌شده در رجیستری سراسری.
 */

import type { GrammarPracticeTopic } from "../types";
import { G7_0_2_REINFORCEMENT_ITEMS, G7_0_2_TRANSFER_ITEMS } from "./g7-0-2-extra-items";
import { G7_0_2_ITEMS } from "./g7-0-2-items";
import { G7_0_2_ERROR_RULES, G7_0_2_REMEDIATION } from "./g7-0-2-rules";
import { G7_0_2_SPECIAL_CASE } from "./g7-0-2-special-case";

export const G7_0_2_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-7",
  lessonId: "g7-0-2",
  lessonNumber: 0,
  titleFa: "حروف ترکیبی (Letter Combinations)",
  titleEn: "Letter Combinations",
  prerequisites: [
    {
      id: "g7-0-1",
      labelFa: "شناخت ۲۶ حرف الفبای انگلیسی و ۵ حرف صدادار (a, e, i, o, u) از مبحث g7-0-1",
    },
  ],
  diagnosticItems: [
    {
      id: "g7-0-2-diag-1",
      promptFa: "ترکیب sh در واژهٔ shine و ترکیب ch در واژهٔ cheap به ترتیب کدام صداهای فارسی را می‌دهند؟",
      promptEn: "Which Persian sounds do 'sh' in 'shine' and 'ch' in 'cheap' make in order?",
      options: ["«ش» در shine و «چ» در cheap", "«چ» در shine و «ش» در cheap"],
      correctIndex: 0,
      explanationFa: "در جدول منبع، sh صدای «ش» (شاین) و ch صدای «چ» (چیپ) می‌سازد.",
    },
    {
      id: "g7-0-2-diag-2",
      promptFa: "آیا حرف c در دو واژهٔ cup و ceremony یک صدا دارد یا دو صدای متفاوت؟",
      promptEn: "Does the letter 'c' have the same sound or two different sounds in 'cup' and 'ceremony'?",
      options: ["دو صدای متفاوت: «ک» در cup و «س» در ceremony", "فقط یک صدای ثابت «ک» در هر دو واژه"],
      correctIndex: 0,
      explanationFa: "طبق نکتهٔ کتاب (ص ۳۷)، حرف c هم صدای «ک» (cup / cab) و هم صدای «س» (ceremony) می‌دهد.",
    },
  ],
  examples: [
    {
      en: "cheap / shine / photo / think / khazar / zhila",
      fa: "شش ترکیب پرکاربرد با حرف h در جدول منبع: چ، ش، ف، ث/ذ، خ، ژ (ص ۳۵ تا ۳۷).",
      origin: "textbook",
      noteFa: "دو حرف کنار هم یک صدای واحد می‌سازند (ch، sh، ph، th، kh، zh).",
    },
    {
      en: "station / Television / Match / natural / feel / moon",
      fa: "ترکیب‌های چندحرفی و صدادارهای دوتایی جدول منبع: tion (شِن)، sion (ژِن)، tch/tu (چ)، ee (ای کشیده)، oo (او).",
      origin: "textbook",
      noteFa: "همچنین ow (now)، ou (out)، ti (patient) و du (schedule) در جدول ۱۸ردیفهٔ منبع آمده‌اند.",
    },
    {
      en: "ghost / tough",
      fa: "دو بافت متفاوت ترکیب gh در جدول منبع: ابتدای واژه (گُوست) در برابر پس از صدادار با صدای «ف» (تاف).",
      origin: "textbook",
      noteFa: "یادآوری شفاف: در سطر gh جدول چاپی برای ghost واژهٔ گُوست ثبت شده و تقابل اصلی بین ghost و tough (ف) است.",
    },
    {
      en: "cup / cab / kid / ceremony",
      fa: "نکتهٔ دو آوای حرف c: صدای «ک» در cup و cab (مشترک با k در kid) در برابر صدای «س» در ceremony.",
      origin: "textbook",
      noteFa: "یک حرف می‌تواند بیش از یک صدا داشته باشد و صدای «ک» با هر دو حرف c و k نمایش داده می‌شود.",
    },
    {
      en: "Z (Zee / Zed) | E (most common)",
      fa: "نکتهٔ الفبا (ص ۳۷): Z در آمریکایی «زی» و در بریتانیایی «زِد» است؛ E پرکاربردترین و Z کم‌کاربردترین حرف است.",
      origin: "textbook",
      noteFa: "برگرفته از بلوک «نکات جالب الفبا» در درس ۰ پایه هفتم.",
    },
    {
      en: "chair / fish",
      fa: "صندلی (ch = چ) / ماهی (sh = ش) — واژه‌های تکمیلی برای تثبیت تقابل ch و sh.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی پیشنهادی همسو با واژگان پایه هفتم.",
    },
    {
      en: "phone / three",
      fa: "تلفن (ph = ف) / سه (th = ث) — واژه‌های تکمیلی برای تثبیت ph و th.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی برای تمیز دادن ph از f و یادآوری th.",
    },
    {
      en: "watch / book / tree",
      fa: "ساعت مچی (tch = چ) / کتاب (oo = او) / درخت (ee = ای کشیده) — واژه‌های تکمیلی.",
      origin: "supplementary",
      noteFa: "تکرار ترکیب‌های tch، oo و ee در واژه‌های پرتکرار کتاب.",
    },
  ],
  ambiguousFallbackFa:
    "پاسخ شما نه ترکیب درست و نه یکی از جابه‌جایی‌های شناخته‌شده (مثل ch/sh یا ph/f) بود. بدون نگرانی نگاهی به جدول حروف ترکیبی صفحات ۳۵ تا ۳۷ بیندازید و فقط ترکیب ۲ تا ۴ حرفی خواسته‌شده را وارد کنید. یادآوری شفاف: این مبحث در بانک تست کتاب سؤالی ندارد و سامانه صوت دانش‌آموز را ارزیابی نمی‌کند؛ بنابراین تمرین‌ها در قالب‌های بسته و تکمیلی طراحی شده‌اند.",
  errorTaxonomy: G7_0_2_ERROR_RULES,
  specialCase: G7_0_2_SPECIAL_CASE,
  remediation: G7_0_2_REMEDIATION,
  items: G7_0_2_ITEMS,
  transferItems: G7_0_2_TRANSFER_ITEMS,
  reinforcementItems: G7_0_2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی حروف ترکیبی: شناسایی ترکیب در ۴ واژهٔ تازه + تقابل دو آوای c و gh",
    instructionsFa:
      "بدون نگاه به جدول دو مورد زیر را بنویسید: (۱) ترکیب حروف آوایی هر یک از ۴ واژهٔ تازهٔ «teacher, fish, mouth, telephone» را مشخص کنید؛ (۲) یک تقابل کوتاه برای دو صدای حرف c (cup/cab در برابر ceremony) یا دو جایگاه gh (ghost در برابر tough) همراه با یک واژهٔ ترکیبی منبع بنویسید.",
    prompts: [
      {
        id: "g7-0-2-ret-digraphs",
        labelFa: "۱. شناسایی ترکیب‌های آوایی در واژه‌های تازهٔ «teacher, fish, mouth, telephone»:",
        placeholderEn: "teacher: ch, fish: sh, mouth: th, telephone: ph",
        requiredCues: [],
        targetTense: "g7-0-2-identify-digraphs",
      },
      {
        id: "g7-0-2-ret-contrast",
        labelFa: "۲. تقابل کوتاه دو صدای حرف c (cup / ceremony) یا دو جایگاه gh (ghost / tough):",
        placeholderEn: "cup has k, ceremony has s, tough has ph/f",
        requiredCues: [],
        targetTense: "g7-0-2-c-gh-contrast",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 3, requireSpecialCase: true },
};

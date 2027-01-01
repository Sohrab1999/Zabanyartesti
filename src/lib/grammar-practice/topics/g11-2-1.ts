/**
 * بستهٔ کامل مبحث [g11-2-1] پایه یازدهم Vision 2 (چهارمین مبحث پایه یازدهم: ۴ / ۹ و آغاز درس ۲):
 * «زمان حال کامل — ماضی نقلی (Present Perfect)»
 * برگرفته از src/data/grade-11/grammar.ts (خطوط ۵۵۴–۷۱۴) و ۱۲ تست واقعی منبع (بدون تغییر منابع).
 */

import type { GrammarPracticeTopic } from "../types";
import { G11_2_1_REINFORCEMENT_ITEMS, G11_2_1_TRANSFER_ITEMS } from "./g11-2-1-extra-items";
import { G11_2_1_ITEMS } from "./g11-2-1-items";
import { G11_2_1_ERROR_RULES, G11_2_1_REMEDIATION } from "./g11-2-1-rules";
import { G11_2_1_SPECIAL_CASE_PAST } from "./g11-2-1-special-case-past";
import { G11_2_1_SPECIAL_CASE_SINCE } from "./g11-2-1-special-case-since";

export const G11_2_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-11",
  lessonId: "g11-2-1",
  lessonNumber: 2,
  titleFa: "زمان حال کامل (ماضی نقلی)",
  titleEn: "Present Perfect",
  prerequisites: [
    { id: "g9-3-1", labelFa: "گذشتهٔ ساده و تمایز افعال باقاعده و بی‌قاعده (پایه نهم)" },
    { id: "r2", labelFa: "مرور گذشتهٔ ساده و شکل افعال بی‌قاعده (پایه دهم)" },
    { id: "l4-g1", labelFa: "مبانی زمان حال کامل و شناخت شکل سوم افعال (P.P.)" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای خطای مشخص منطبق نبود. این ۳ اصل را بررسی کنید: (۱) قید زمان دقیق گذشته (yesterday / last week / ago) با حال کامل نمی‌آید و گذشتهٔ ساده می‌خواهد؛ (۲) پس از have/has (و شکل‌های مخفف 've/'s/haven't/hasn't) همیشه شکل سوم فعل (P.P.) می‌آید و حذف for فقط در جملهٔ مثبت مجاز است (نه منفی)؛ (۳) پس از since + جمله، زمان بند پیرو گذشتهٔ ساده است.",
  diagnosticItems: [
    {
      id: "g11-2-1-diag-1",
      promptFa: "جملهٔ مقابل را با توجه به نشانهٔ so far و فاعل مفرد My brother تکمیل کنید:",
      promptEn: "My brother ___ (visit) Mashhad three times so far.",
      options: [
        "has visited (تکرار تا امروز با so far و فاعل مفرد ← has + P.P.)",
        "visited (چون عمل در گذشته بوده، گذشتهٔ ساده می‌آید)",
        "have visited (با My brother از have استفاده می‌کنیم)",
      ],
      correctIndex: 0,
      explanationFa: "قید so far نشانهٔ تکرار تا لحظهٔ حال است و با فاعل سوم‌شخص مفرد (My brother) به‌صورت has visited به کار می‌رود.",
    },
    {
      id: "g11-2-1-diag-2",
      promptFa: "کدام جمله از نظر کاربرد قید زمان دقیق گذشته (yesterday) درست است؟",
      promptEn: "Choose the grammatically correct sentence with 'yesterday':",
      options: [
        "I saw him yesterday. (قید زمان دقیق گذشته فقط با گذشتهٔ ساده می‌آید)",
        "I have seen him yesterday. (حال کامل همراه با yesterday درست است)",
        "هر دو جمله از نظر زمان فعل معادل و درست هستند",
      ],
      correctIndex: 0,
      explanationFa: "طبق نکتهٔ صفحهٔ ۶۱ کتاب، هرگاه زمان دقیق یک عمل در گذشته ذکر شود (yesterday / last week / ago) استفاده از حال کامل ممنوع است.",
    },
    {
      id: "g11-2-1-diag-3",
      promptFa: "با توجه به اینکه پس از جای‌خالی یک بند گذشتهٔ ساده (she was ten) آمده، کدام واژه درست است؟",
      promptEn: "She has lived in Shiraz ___ she was ten.",
      options: [
        "since (پیش از مبدأ زمان یا جملهٔ گذشتهٔ ساده)",
        "for (برای بیان طول مدت)",
        "during (در خلال مدت‌زمان)",
      ],
      correctIndex: 0,
      explanationFa: "بند she was ten نقطهٔ آغاز زمان در گذشته است؛ پس حتماً since به کار می‌رود (since + Simple Past clause).",
    },
  ],
  examples: [
    { en: "We have lived in Boukan since 1356.", fa: "ما از سال ۱۳۵۶ در بوکان زندگی کرده‌ایم.", origin: "textbook",
      noteFa: "مثال رسمی خط ۵۷۵ منبع: تداوم عمل از مبدأ زمان (since 1356) تا اکنون." },
    { en: "His father has worked in that office for 15 years.", fa: "پدرش به مدت ۱۵ سال در آن اداره کار کرده است.", origin: "textbook",
      noteFa: "مثال رسمی خط ۵۷۶ منبع: بیان طول مدت با for و فاعل سوم‌شخص مفرد has." },
    { en: "It hasn't rained in the last few months.", fa: "در چند ماه گذشته باران نباریده است.", origin: "textbook",
      noteFa: "مثال رسمی خط ۶۱۴ منبع: جملهٔ منفی حال کامل با عبارت in the last few months." },
    { en: "His mother has just cooked dinner.", fa: "مادرش تازه شام را پخته است.", origin: "textbook",
      noteFa: "مثال رسمی خط ۶۳۶ منبع (کاربرد ۳): عملی که تازه به پایان رسیده با just پیش از P.P." },
    { en: "My son has lost his keys.", fa: "پسرم کلیدهایش را گم کرده است.", origin: "textbook",
      noteFa: "مثال رسمی خط ۶۳۷ منبع (کاربرد ۴): اثر و نتیجهٔ عمل در زمان حال باقی است." },
    { en: "They moved into a new apartment last week.", fa: "آن‌ها هفتهٔ گذشته به یک آپارتمان جدید اسباب‌کشی کردند.", origin: "textbook",
      noteFa: "مثال رسمی خط ۶۴۴ منبع: با ذکر زمان دقیق گذشته (last week) حتماً گذشتهٔ ساده می‌آید." },
    { en: "This is the second time you have lost your pencil at school.", fa: "این دومین بار است که تو مدادت را در مدرسه گم کرده‌ای.", origin: "textbook",
      noteFa: "مثال رسمی خط ۶۶۰ منبع: الگوی This is the first/second/third time + حال کامل." },
    { en: "She has cleaned the rooms since she got up in the morning.", fa: "او از صبح که از خواب بیدار شد، اتاق‌ها را تمیز کرده است.", origin: "textbook",
      noteFa: "مثال رسمی خط ۶۹۵ منبع: پس از since بند پیرو در زمان گذشتهٔ ساده (got up) می‌آید." },
    { en: "Marlon Brando died many years ago.", fa: "مارلون براندو خیلی سال‌ها پیش از دنیا رفت.", origin: "textbook",
      noteFa: "مثال رسمی خط ۷۰۱ منبع: عمل گذشتهٔ بدون اثر در حال و همراه با ago ← گذشتهٔ ساده." },
    { en: "We've always been interested in football.", fa: "ما همیشه به فوتبال علاقه‌مند بوده‌ایم.", origin: "textbook",
      noteFa: "مثال رسمی خط ۷۱۱ منبع: کاربرد قید always در حال کامل پیش از P.P." },
    { en: "Have you ever eaten sushi? — No, I haven't tried it yet.", fa: "آیا تا به حال سوشی خورده‌ای؟ — نه، هنوز امتحانش نکرده‌ام.", origin: "supplementary",
      noteFa: "مثال تکمیلی: هم‌نشینی ever در پرسشی و yet در پایان جملهٔ منفی." },
    { en: "This is the second time he has forgotten his umbrella.", fa: "این دومین بار است که او چترش را فراموش کرده است.", origin: "supplementary",
      noteFa: "مثال تکمیلی: الگوی This is the second time با شکل سوم بی‌قاعده (forgotten)." },
    { en: "It is the best movie I have ever watched.", fa: "این بهترین فیلمی است که تا به حال تماشا کرده‌ام.", origin: "supplementary",
      noteFa: "مثال تکمیلی: الگوی صفت عالی + ever + حال کامل." },
    { en: "They haven't visited their uncle for three months.", fa: "آن‌ها به مدت سه ماه است که عمویشان را ندیده‌اند.", origin: "supplementary",
      noteFa: "مثال تکمیلی: لزوم حفظ حرف اضافهٔ for در جملهٔ منفی حال کامل." },
  ],
  errorTaxonomy: G11_2_1_ERROR_RULES,
  specialCases: [G11_2_1_SPECIAL_CASE_SINCE, G11_2_1_SPECIAL_CASE_PAST],
  remediation: G11_2_1_REMEDIATION,
  items: G11_2_1_ITEMS,
  transferItems: G11_2_1_TRANSFER_ITEMS,
  reinforcementItems: G11_2_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۳بخشی: الگوی since + Simple Past، تقابل گذشتهٔ ساده/حال کامل و جملهٔ منفی با for / yet",
    instructionsFa:
      "سه جملهٔ تازه بدون نگاه به درسنامه بنویسید: (۱) جملهٔ مرکب با حال کامل + since + بند گذشتهٔ ساده؛ (۲) جمله یا جفت‌جملهٔ تقابلی با قید دقیق گذشته (ago / yesterday / last ...) در برابر حال کامل با for / so far / recently؛ (۳) جملهٔ منفی حال کامل با حفظ الزامی for + مدت‌زمان یا yet در پایان جمله.",
    prompts: [
      {
        id: "g11-2-1-ret-since",
        labelFa: "۱. جملهٔ مرکب با Present Perfect + since + Simple Past:",
        placeholderEn: "She has lived in Tabriz since she moved here in 1398.",
        requiredCues: [],
        targetTense: "g11-2-1-since-clause",
      },
      {
        id: "g11-2-1-ret-contrast",
        labelFa: "۲. تقابل گذشتهٔ ساده (با قید دقیق گذشته) و حال کامل (با for / so far / recently):",
        placeholderEn: "I bought this book two weeks ago and I have had it for two weeks.",
        requiredCues: [],
        targetTense: "g11-2-1-past-vs-perfect",
      },
      {
        id: "g11-2-1-ret-neg-for",
        labelFa: "۳. جملهٔ منفی حال کامل با حفظ الزامی for + مدت‌زمان یا yet:",
        placeholderEn: "They haven't visited their uncle for three months.",
        requiredCues: [],
        targetTense: "g11-2-1-for-negative",
      },
    ],
  },
  completionRule: { minCorrect: 6, minDistinctFormats: 3, requireSpecialCase: true },
};

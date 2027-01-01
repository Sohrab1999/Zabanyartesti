/**
 * ماژول کامل تمرین تطبیقی مبحث [g12-1-3] — کلمات هم‌آیندی (Collocations)
 * پایه دوازدهم · `grade-12` (Vision Three — جزوهٔ جامع جمال احمدی و همکاران) · درس ۱ (صفحات ۱۶ و ۱۷)
 * سومین مبحث پایه دوازدهم (`۳ / ۹` در سند جامع، `۳ / ۴` درس ۱) و بیست‌وسومین مبحث ثبت‌شده در کل سیستم.
 */

import type { GrammarPracticeTopic } from "../types";
import { G12_1_3_REINFORCEMENT_ITEMS, G12_1_3_TRANSFER_ITEMS } from "./g12-1-3-extra-items";
import { G12_1_3_ADVANCED_ITEMS } from "./g12-1-3-items-advanced";
import { G12_1_3_CORE_ITEMS } from "./g12-1-3-items-core";
import { G12_1_3_ERROR_RULES, G12_1_3_REMEDIATION } from "./g12-1-3-rules";
import { G12_1_3_SPECIAL_CASE_INTENSIFIER_IDIOM } from "./g12-1-3-special-case-intensifier-idiom";
import { G12_1_3_SPECIAL_CASE_TRAVEL_HEALTH_VARIANTS } from "./g12-1-3-special-case-travel-health-variants";

export const G12_1_3_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-12",
  lessonId: "g12-1-3",
  lessonNumber: 1,
  titleFa: "کلمات هم‌آیندی (Collocations)",
  titleEn: "Collocations",
  prerequisites: [
    { id: "l1-g2", labelFa: "آشنایی با ترکیب «صفت + اسم» و ساختار گروه اسمی (پایه دهم)" },
    { id: "g11-2-2", labelFa: "شناخت ترکیب‌های ثابت فعل/صفت + حرف اضافه و افعال دوکلمه‌ای (پایه یازدهم)" },
  ],
  diagnosticItems: [
    {
      id: "g12-1-3-diag-1",
      promptFa: "کدام ترکیب در انگلیسی طبیعی و درست است؟",
      promptEn: "Which collocation is natural in English?",
      options: ["do a mistake", "make a mistake"],
      correctIndex: 1,
      explanationFa: "در جدول هم‌آیندی‌های کتاب (خط ۸۱۸)، اشتباه کردن همیشه با فعل «make» می‌آید: «make a mistake» (نه do).",
    },
    {
      id: "g12-1-3-diag-2",
      promptFa: "برای «باران شدید» و «باد شدید» کدام ترکیب‌های انگلیسی درست هستند؟",
      promptEn: "Select the accurate pair for باران شدید / باد شدید:",
      options: ["heavy rain / strong wind", "strong rain / heavy wind"],
      correctIndex: 0,
      explanationFa: "طبق ردیف‌های ۸۲۹ و ۸۴۳ کتاب، برای باران و برف شدید صفت «heavy» و برای باد شدید صفت «strong» به کار می‌رود.",
    },
    {
      id: "g12-1-3-diag-3",
      promptFa: "جای خالی را با فعل هم‌آیند مناسب از جدول کتاب پر کنید:",
      promptEn: "You should ___ attention to the teacher.",
      options: ["pay", "do", "give"],
      correctIndex: 0,
      explanationFa: "در ردیف ۸۲۵ کتاب، توجه کردن «pay attention to» است و استفاده از give یا do ترجمهٔ تحت‌اللفظی نادرست از فارسی است.",
    },
  ],
  examples: [
    {
      en: "make a mistake / noise / suggestion | do homework / exercise / experiment | take photos / temperature | pay attention to / toll",
      fa: "دستهٔ ۱ (فعل + اسم — ۳۲ ردیف جدول منبع): تفکیک افعال اختصاصی make، do، take و pay.",
      origin: "textbook",
      noteFa: "ردیف‌های کلیدی جدول صفحات ۱۶ و ۱۷ منبع (`grammar.ts` خطوط ۷۹۹ تا ۸۸۱)؛ منبع فاقد مثال جمله‌ای است و جمله‌های بافت‌دار زیر با برچسب تکمیلی آمده‌اند.",
    },
    {
      en: "heavy rain / snow | strong wind | fast food vs quick meal | sore throat / eyes | balanced diet | flat tire | running (runny) nose",
      fa: "دستهٔ ۲ (صفت + اسم — ۱۷ ردیف جدول منبع): تقابل صفات تشدیدکننده، سرعت و توصیف سلامت/سفر.",
      origin: "textbook",
      noteFa: "ردیف‌های کلیدی جدول صفحات ۱۶ و ۱۷ منبع (`grammar.ts` خطوط ۷۹۶ تا ۸۸۲).",
    },
    {
      en: "blood pressure | heart attack | baggage reclaim | travel agency | brain function | health advice | technology addict",
      fa: "دستهٔ ۳ (اسم + اسم — ۱۵ ردیف جدول منبع): ترکیب‌های اسمی ثابت در بافت سلامت، سفر و زندگی روزمره.",
      origin: "textbook",
      noteFa: "ردیف‌های کلیدی جدول صفحات ۱۶ و ۱۷ منبع (`grammar.ts` خطوط ۷۹۸ تا ۸۸۴).",
    },
    {
      en: "by heart | by accident | by means of | be rich in sth | put emphasis on sth | forgive sb for sth | hard of hearing | all over / around the world",
      fa: "دستهٔ ۴ (ساختارهای حرف‌اضافه‌ای و ثابت — ۱۹ ردیف جدول منبع): حفظ حرف اضافهٔ دقیق و معنای اصطلاحی.",
      origin: "textbook",
      noteFa: "ردیف‌های کلیدی جدول صفحات ۱۶ و ۱۷ منبع (`grammar.ts` خطوط ۷۹۵ تا ۸۸۳؛ توجه: grow old در ردیف ۸۱۷ به معنای «پیر/مسن شدن» است).",
    },
    {
      en: "Don't worry if you make a mistake; just pay attention to the rule.",
      fa: "اگر اشتباهی کردی نگران نباش؛ فقط به قاعده توجه کن.",
      origin: "supplementary",
      noteFa: "مثال جمله‌ای تکمیلی (سند بالادستی): کاربرد هم‌زمان make a mistake و pay attention to.",
    },
    {
      en: "Because of the heavy rain and strong wind, we couldn't board the plane on time.",
      fa: "به‌خاطر باران شدید و باد شدید نتوانستیم به موقع سوار هواپیما شویم.",
      origin: "supplementary",
      noteFa: "مثال جمله‌ای تکمیلی (سند بالادستی): ترکیب تقابل heavy/strong با فعل اختصاصی board a plane.",
    },
    {
      en: "Our country is rich in natural resources, and we should meet the needs of future generations.",
      fa: "کشور ما سرشار از منابع طبیعی است و باید نیازهای نسل‌های آینده را برآورده کنیم.",
      origin: "supplementary",
      noteFa: "مثال جمله‌ای تکمیلی (سند بالادستی): ترکیب حرف اضافهٔ ثابت be rich in با هم‌آیندی meet the needs.",
    },
    {
      en: "He learned the whole poem by heart and found a solution quickly.",
      fa: "او کل شعر را از بر یاد گرفت و به‌سرعت راه‌حلی پیدا کرد.",
      origin: "supplementary",
      noteFa: "مثال جمله‌ای تکمیلی (سند بالادستی): ترکیب by heart و find a solution (گذشته: found).",
    },
  ],
  ambiguousFallbackFa:
    "سه راهنمای مهم در هم‌آیندی‌های پایه دوازدهم: (۱) در ۴ موردی که خود جدول منبع دو معادل رسمی ثبت کرده (produce/make a movie، tell/narrate a story، geographical position/location و all over/around the world) هر دو پاسخ کاملاً درست هستند؛ (۲) در ۴ موردی که صورت چاپی کتاب با انگلیسی استاندارد تفاوت جزئی دارد (catch a/the flu، take turn/turns، running/runny nose و spare no pain/pains) هر دو صورت پذیرفته می‌شوند؛ (۳) اگر واژهٔ هم‌آیند درست بود ولی زمان فعل با جمله هم‌خوان نبود (مثل make به‌جای made پس از Yesterday)، زمان فعل را اصلاح کن.",
  errorTaxonomy: G12_1_3_ERROR_RULES,
  specialCases: [G12_1_3_SPECIAL_CASE_INTENSIFIER_IDIOM, G12_1_3_SPECIAL_CASE_TRAVEL_HEALTH_VARIANTS],
  remediation: G12_1_3_REMEDIATION,
  items: [...G12_1_3_CORE_ITEMS, ...G12_1_3_ADVANCED_ITEMS],
  transferItems: G12_1_3_TRANSFER_ITEMS,
  reinforcementItems: G12_1_3_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۳بخشی: فعل + اسم، صفت/اسم + اسم، و ساختارهای حرف‌اضافه‌ای و ثابت",
    instructionsFa:
      "سه جملهٔ کامل انگلیسی با هم‌آیندی‌های رسمی جدول ۸۳ردیفی بدون نگاه به درسنامه بنویسید (تأکید آموزشی: موفقیت در یک جلسه معادل تثبیت دائمی هر ۸۳ هم‌آیندی نیست و مرور فاصله‌دار روزهای ۱، ۴، ۱۲ و ۲۸ و کاربرد در پاراگراف‌نویسی g12-2-3 ضروری است): (۱) هم‌آیندی فعل + اسم؛ (۲) صفت + اسم یا اسم + اسم؛ (۳) هم‌آیندی حرف‌اضافه‌ای یا اصطلاحی ثابت.",
    prompts: [
      { id: "g12-1-3-ret-verb-noun", labelFa: "۱. جمله با یک هم‌آیندی «فعل + اسم» (make/do/take/pay/board/burst into/spare no):", placeholderEn: "We boarded the plane after paying attention to the announcement.", requiredCues: [], targetTense: "g12-1-3-verb-noun" },
      { id: "g12-1-3-ret-adj-noun", labelFa: "۲. جمله با یک هم‌آیندی «صفت + اسم» یا «اسم + اسم» (heavy rain, strong wind, quick meal, blood pressure):", placeholderEn: "Because of the heavy rain and strong wind, we had a quick meal.", requiredCues: [], targetTense: "g12-1-3-adj-noun" },
      { id: "g12-1-3-ret-prep-idiom", labelFa: "۳. جمله با یک ساختار «حرف‌اضافه‌ای / ثابت» (by heart, be rich in, put emphasis on, hard of hearing):", placeholderEn: "Our country is rich in natural resources and he learned the poem by heart.", requiredCues: [], targetTense: "g12-1-3-prep-idiom" },
    ],
  },
  completionRule: { minCorrect: 8, minDistinctFormats: 3, requireSpecialCase: true },
};

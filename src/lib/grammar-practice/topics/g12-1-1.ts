/**
 * ماژول کامل تمرین تطبیقی مبحث [g12-1-1] — جملات معلوم و مجهول (Active & Passive Voice)
 * پایه دوازدهم · `grade-12` (Vision Three — جزوهٔ جامع جمال احمدی و همکاران) · درس ۱ (صفحات ۲۶ تا ۳۵)
 * نخستین مبحث پایه دوازدهم (`۱ / ۹`) و بیست‌ویکمین مبحث ثبت‌شده در کل سیستم.
 */

import type { GrammarPracticeTopic } from "../types";
import { G12_1_1_REINFORCEMENT_ITEMS, G12_1_1_TRANSFER_ITEMS } from "./g12-1-1-extra-items";
import { G12_1_1_ADVANCED_ITEMS } from "./g12-1-1-items-advanced";
import { G12_1_1_CORE_ITEMS } from "./g12-1-1-items-core";
import { G12_1_1_ERROR_RULES, G12_1_1_REMEDIATION } from "./g12-1-1-rules";
import { G12_1_1_SPECIAL_CASE_DITRANSITIVE_IMP_WHO } from "./g12-1-1-special-case-ditransitive-imp-who";
import { G12_1_1_SPECIAL_CASE_INTRANSITIVE_NONFINITE } from "./g12-1-1-special-case-intransitive-nonfinite";

export const G12_1_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-12",
  lessonId: "g12-1-1",
  lessonNumber: 1,
  titleFa: "جملات معلوم و مجهول (Active & Passive Voice)",
  titleEn: "Active & Passive Voice",
  prerequisites: [
    { id: "g11-2-1", labelFa: "تسلط بر نظام زمان‌های حال، گذشته، آینده و حال کامل (پایه‌های نهم تا یازدهم)" },
    { id: "l4-g2", labelFa: "افعال ناقص (can, could, may, might, should, must, have to) برای مجهول ناقص" },
    { id: "g11-2-3", labelFa: "اسم مصدر (Gerund) و مصدر با to (g11-3-3) برای نکات ۴ تا ۷ منبع" },
  ],
  diagnosticItems: [
    {
      id: "g12-1-1-diag-1",
      promptFa: "جملهٔ معلوم زیر را با دقت به ضمیر و زمان به مجهول تبدیل کنید:",
      promptEn: "They saw him in the park yesterday.",
      options: [
        "He was seen in the park yesterday (by them).",
        "Him was seen in the park yesterday (by they).",
        "He were seen in the park yesterday.",
      ],
      correctIndex: 0,
      explanationFa: "ضمیر مفعولی him در جایگاه نائب فاعل به He تبدیل می‌شود و زمان گذشته سادهٔ مفرد «was seen» است؛ نوشتن «by them» اختیاری است.",
    },
    {
      id: "g12-1-1-diag-2",
      promptFa: "کدام جمله از نظر گرامری غلط است؟",
      promptEn: "Choose the grammatically INCORRECT sentence:",
      options: [
        "The accident happened last night.",
        "The accident was happened last night.",
      ],
      correctIndex: 1,
      explanationFa: "فعل happen جزو افعال لازم (ناگذر) است و مفعول نمی‌پذیرد؛ بنابراین ساختار مجهول «was happened» همیشه غلط است.",
    },
    {
      id: "g12-1-1-diag-3",
      promptFa: "جای خالی را با ساختار درست مجهول حال استمراری تکمیل کنید:",
      promptEn: "The windows ___ (clean) right now.",
      options: [
        "are being cleaned",
        "are cleaned",
        "is being cleaned",
      ],
      correctIndex: 0,
      explanationFa: "قید «right now» نشانهٔ حال استمراری و «The windows» جمع است؛ پس مجهول حال استمراری «are being cleaned» درست است.",
    },
  ],
  examples: [
    {
      en: "The dishes are being washed carefully in the kitchen right now (by my mother).",
      fa: "ظرف‌ها همین الان با دقت در آشپزخانه شسته می‌شوند (توسط مادرم).",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۸۹ منبع: مجهول حال استمراری + ۵ مرحلهٔ تبدیل.",
    },
    {
      en: "The book was written in his hometown last year (by him). / He was seen in the park yesterday (by them).",
      fa: "کتاب سال گذشته در زادگاهش نوشته شد. / او دیروز در پارک دیده شد.",
      origin: "textbook",
      noteFa: "مثال‌های رسمی خطوط ۱۱۳ و ۱۲۲ منبع: تبدیل ضمیر فاعلی به مفعولی بعد از by و برعکس.",
    },
    {
      en: "The yard was covered with snow.",
      fa: "حیاط با برف پوشیده شده بود.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۶۹ منبع: کاربرد حرف اضافهٔ with برای عامل غیرانسان یا مادهٔ پوشش‌دهنده.",
    },
    {
      en: "Solutions to problems are found. / Penicillin was discovered. / The room will be cleaned tomorrow. / A nice car is going to be bought next week.",
      fa: "راه‌حل‌ها پیدا می‌شوند. / پنی‌سیلین کشف شد. / اتاق فردا تمیز خواهد شد. / یک ماشین خوب هفتهٔ آینده خریداری خواهد شد.",
      origin: "textbook",
      noteFa: "مثال‌های رسمی خطوط ۱۸۵ تا ۲۲۹ منبع: حال ساده، گذشته ساده، آینده ساده و be going to مجهول.",
    },
    {
      en: "This car has been used since 1998. / French had been learnt carefully before they traveled to France. / The parents should be called.",
      fa: "از سال ۱۹۹۸ از این ماشین استفاده شده است. / زبان فرانسوی یاد گرفته شده بود. / به والدین باید زنگ زده شود.",
      origin: "textbook",
      noteFa: "مثال‌های رسمی خطوط ۲۶۴، ۲۸۲ و ۳۰۲ منبع: حال کامل، گذشته کامل و افعال ناقص مجهول.",
    },
    {
      en: "Have their names just been added on this list? / The letter will be typed tomorrow. (مجهول مثبت) → The letter won't be typed tomorrow. (مجهول منفی)",
      fa: "آیا اسم آن‌ها تازه به این لیست اضافه شده است؟ / فردا نامه تایپ خواهد شد ← فردا تایپ نخواهد شد.",
      origin: "textbook",
      noteFa: "مثال‌های رسمی نکات ۱ و ۲ (خطوط ۳۳۴ و ۳۵۰–۳۵۱ منبع با برچسب دقیق «مجهول مثبت/منفی»): سؤالی و منفی فقط روی اولین کمکی.",
    },
    {
      en: "I like being taken to the zoo. / My father wanted the letter to be posted. / They were forced to leave quickly. / He is looking forward to being sent to a mission.",
      fa: "دوست دارم به باغ‌وحش برده شوم. / پدرم می‌خواست نامه پست شود. / مجبور شدند سریع ترک کنند. / منتظر است به مأموریت فرستاده شود.",
      origin: "textbook",
      noteFa: "مثال‌های رسمی نکات ۴ تا ۷ (خطوط ۳۷۷، ۳۹۰، ۴۰۲ و ۴۱۴ منبع): being + P.P.، to be + P.P. و Passive + to V1.",
    },
    {
      en: "He was given the book yesterday. = The book was given to him yesterday. / Let the door be opened. / This door mustn't be opened. / By whom was English taught last year?",
      fa: "دیروز کتاب به او داده شد. / بگذار در باز شود. / این در نباید باز شود. / انگلیسی سال گذشته توسط چه کسی تدریس شد؟",
      origin: "textbook",
      noteFa: "مثال‌های رسمی نکات تخصصی ۸ تا ۱۰ (خطوط ۴۲۷–۴۶۷ منبع): افعال دومفعولی، امری مثبت/منفی و Who → By whom.",
    },
    {
      en: "The earthquake happened at midnight. (✓) / NOT: The earthquake was happened at midnight. (✗)",
      fa: "زمین‌لرزه نیمه‌شب رخ داد (فعل لازم هرگز مجهول نمی‌شود).",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: تمرین مستقیم خط قرمز افعال لازم (یادآوری: فعل understand متعدی است و مجهول می‌شود).",
    },
    {
      en: "Has the new bridge been built yet?",
      fa: "آیا پل جدید هنوز ساخته شده است؟",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: سؤالی مجهول حال کامل با قید yet و جابه‌جایی فقط اولین کمکی.",
    },
    {
      en: "The report must be finished before Monday.",
      fa: "گزارش باید پیش از دوشنبه تمام شود.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: مجهول فعل ناقص must + be + P.P.",
    },
  ],
  ambiguousFallbackFa:
    "اگر در تشخیص یا بازنویسی پاسخ تردید دارید، سه نکته را بسنجید: (۱) آیا فعل جمله متعدی است یا جزو ۲۸ فعل لازم مجهول‌ناپذیر (happen, occur, take place, arrive, die, ...)؟ (۲) زمان جمله و مفرد/جمع بودن نائب فاعل جدید چیست؟ (۳) در بازنویسی مجهول، حذف «by them / by people» کاملاً درست است و در بافت رسمی ساختار استاندارد «to be + P.P.» بر «get + P.P.» ارجحیت دارد.",
  errorTaxonomy: G12_1_1_ERROR_RULES,
  specialCases: [G12_1_1_SPECIAL_CASE_INTRANSITIVE_NONFINITE, G12_1_1_SPECIAL_CASE_DITRANSITIVE_IMP_WHO],
  remediation: G12_1_1_REMEDIATION,
  items: [...G12_1_1_CORE_ITEMS, ...G12_1_1_ADVANCED_ITEMS],
  transferItems: G12_1_1_TRANSFER_ITEMS,
  reinforcementItems: G12_1_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۳بخشی: مجهول زمان‌های مرکب/ناقص، فعل لازم در حالت معلوم و نکات ویژهٔ کنکوری",
    instructionsFa:
      "سه جملهٔ تازه بدون نگاه به درسنامه بنویسید (توجه: عبور از این جلسه معادل تسلط پایدار کنکوری نیست و پایداری در بازیابی فاصله‌دار روزهای ۳، ۱۰ و ۲۱ و ادغام مستقیم در g12-2-1 و g12-3-2 سنجیده می‌شود): (۱) مجهول در زمان استمراری، کامل یا فعل ناقص؛ (۲) جملهٔ معلوم صحیح با یکی از افعال لازم بدون مجهول‌سازی؛ (۳) یکی از نکات ویژهٔ منبع (سؤالی تک‌کمکی، with غیرانسان، being/to be + P.P.، امری یا By whom).",
    prompts: [
      { id: "g12-1-1-ret-tense", labelFa: "۱. جملهٔ مجهول در زمان استمراری، کامل یا با فعل ناقص (being / been / be + P.P.):", placeholderEn: "The new bridge has been built recently. / The windows are being cleaned.", requiredCues: [], targetTense: "g12-1-1-tense-passive" },
      { id: "g12-1-1-ret-intransitive", labelFa: "۲. جملهٔ معلوم صحیح با یکی از افعال لازم (happen, occur, take place, arrive, die, ...):", placeholderEn: "The accident happened near the station last night.", requiredCues: [], targetTense: "g12-1-1-intransitive-active" },
      { id: "g12-1-1-ret-special", labelFa: "۳. جملهٔ مجهول با یکی از نکات ویژه (سؤالی تک‌کمکی، covered with، being/to be + P.P.، Let / By whom):", placeholderEn: "Have their names just been added on this list? / Let the door be opened.", requiredCues: [], targetTense: "g12-1-1-special-passive" },
    ],
  },
  completionRule: { minCorrect: 8, minDistinctFormats: 3, requireSpecialCase: true },
};

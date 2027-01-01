/**
 * ماژول کامل تمرین تطبیقی مبحث [g12-1-2] — سؤال‌های کوتاه تأکیدی یا «عبارات الحاق» (Tag Questions)
 * پایه دوازدهم · `grade-12` (Vision Three — جزوهٔ جامع جمال احمدی و همکاران) · درس ۱ (صفحات ۳۹ تا ۴۲)
 * دومین مبحث پایه دوازدهم (`۲ / ۹` در سند جامع، `۲ / ۴` درس ۱) و بیست‌ودومین مبحث ثبت‌شده در کل سیستم.
 */

import type { GrammarPracticeTopic } from "../types";
import { G12_1_2_REINFORCEMENT_ITEMS, G12_1_2_TRANSFER_ITEMS } from "./g12-1-2-extra-items";
import { G12_1_2_ADVANCED_ITEMS } from "./g12-1-2-items-advanced";
import { G12_1_2_CORE_ITEMS } from "./g12-1-2-items-core";
import { G12_1_2_ERROR_RULES, G12_1_2_REMEDIATION } from "./g12-1-2-rules";
import { G12_1_2_SPECIAL_CASE_IMP_HAVE_MENTAL } from "./g12-1-2-special-case-imp-have-mental";
import { G12_1_2_SPECIAL_CASE_POLAR_INDEF } from "./g12-1-2-special-case-polar-indef";

export const G12_1_2_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-12",
  lessonId: "g12-1-2",
  lessonNumber: 1,
  titleFa: "سؤال‌های کوتاه تأکیدی یا «عبارات الحاق» (Tag Questions)",
  titleEn: "Tag Questions",
  prerequisites: [
    { id: "g7-0-2", labelFa: "ضمایر فاعلی و تطبیق آن‌ها با اسامی مفرد، جمع و بی‌جان (پایه هفتم و هشتم)" },
    { id: "r1", labelFa: "تشخیص فعل کمکی در تمام زمان‌ها و کاربرد do / does / did در حال و گذشته ساده" },
    { id: "l4-g2", labelFa: "افعال ناقص (can, must, should, will) و ساختار have to / has to / had to" },
  ],
  diagnosticItems: [
    {
      id: "g12-1-2-diag-1",
      promptFa: "عبارت الحاق مناسب برای جملهٔ زیر کدام است؟",
      promptEn: "I am a good teacher, ___?",
      options: ["aren't I", "amn't I", "am not I"],
      correctIndex: 0,
      explanationFa: "طبق نکتهٔ ۷ کتاب، چون فرم مخفف amn't در انگلیسی وجود ندارد، برای جملهٔ مثبت I am همیشه «aren't I?» به کار می‌رود.",
    },
    {
      id: "g12-1-2-diag-2",
      promptFa: "کدام گزینه با توجه به قید موجود در جمله درست است؟",
      promptEn: "Her older brother never eats breakfast, ___?",
      options: ["doesn't he", "does he", "isn't he"],
      correctIndex: 1,
      explanationFa: "واژهٔ never جزو ۱۲ قید منفی‌ساز نکتهٔ ۹ است و جمله را منفی می‌کند؛ پس تگ مثبتِ «does he» درست است.",
    },
    {
      id: "g12-1-2-diag-3",
      promptFa: "عبارت الحاق صحیح برای فاعل نامشخص انسان زیر کدام است؟",
      promptEn: "Everybody knows the answer, ___?",
      options: ["don't they", "doesn't he", "doesn't they"],
      correctIndex: 0,
      explanationFa: "طبق نکتهٔ ۱۰، ضمایر نامشخص انسان (everybody, someone, nobody, ...) در عبارت الحاق ضمیر و فعل جمع «don't they» می‌گیرند.",
    },
  ],
  examples: [
    {
      en: "He is reading a novel now, isn't he? / Raman will go to Rasht next week, won't he?",
      fa: "او الان دارد یک رمان می‌خواند، مگه نه؟ / رامان هفته آینده به رشت خواهد رفت، مگه نه؟",
      origin: "textbook",
      noteFa: "مثال‌های رسمی نکات ۱ تا ۳ (خطوط ۵۰۲ و ۵۴۰ منبع): کاما + فعل کمکی با قطبیت معکوس و مخفف n't + ضمیر فاعلی + علامت سؤال.",
    },
    {
      en: "There isn't any water in the kettle, is there? / This is your watch, isn't it? / These are very expensive, aren't they?",
      fa: "در کتری آب نیست، مگه نه؟ / این ساعت شماست، مگه نه؟ / این‌ها خیلی گران‌اند، مگه نه؟",
      origin: "textbook",
      noteFa: "مثال‌های رسمی نکات ۴ و ۶ (خطوط ۵۵۳، ۵۷۹ و ۵۸۰ منبع): جملات با there ← there؛ ضمایر اشاره this/that ← it و these/those ← they.",
    },
    {
      en: "I am a good teacher, aren't I? / I am not a good teacher, am I?",
      fa: "من معلم خوبی هستم، مگه نه؟ / من معلم خوبی نیستم، مگه نه؟",
      origin: "textbook",
      noteFa: "مثال‌های رسمی نکتهٔ ۷ (خطوط ۵۹۲ و ۵۹۴ منبع): استثنای طلایی I am → aren't I در برابر I am not → am I.",
    },
    {
      en: "Her older brother never eats breakfast in the morning, does he? / The old woman could hardly walk at the park, could she?",
      fa: "برادر بزرگش هرگز صبحانه نمی‌خورد، مگه نه؟ / آن خانم پیر به‌سختی می‌توانست قدم بزند، مگه نه؟",
      origin: "textbook",
      noteFa: "مثال‌های رسمی نکتهٔ ۹ (خطوط ۶۲۳ و ۶۲۴ منبع): ۱۲ قید منفی‌ساز جمله را منفی می‌کنند ← تگ مثبت.",
    },
    {
      en: "Everybody knows the answer, don't they? / Everything is really neat, isn't it?",
      fa: "همه جواب را می‌دانند، مگه نه؟ / همه‌چیز واقعاً مرتب است، مگه نه؟",
      origin: "textbook",
      noteFa: "مثال‌های رسمی نکات ۱۰ و ۱۱ (خطوط ۶۳۸ و ۶۵۰ منبع): ضمیر نامشخص انسان ← جمع they؛ غیرانسان ← it.",
    },
    {
      en: "Open your books, won't / will / would / could you? / Don't turn on the radio, will you? / Let's play football, shall we? / Let us study together, will you?",
      fa: "کتاب‌هایتان را باز کنید... / رادیو را روشن نکن... / بیا فوتبال بازی کنیم... / به ما اجازه بده با هم درس بخوانیم...",
      origin: "textbook",
      noteFa: "مثال‌های رسمی نکات تخصصی ۱۲ تا ۱۵ (خطوط ۶۶۲ تا ۷۰۱ منبع): امری مثبت ۴معادلی، امری منفی، Let's و Let us.",
    },
    {
      en: "Up to now, he hasn't arrived at home on time, has he? / Your brother has an expensive watch, doesn't he? / My sister has to wash the dishes, doesn't she?",
      fa: "تا به حال به موقع نیامده، مگه نه؟ / برادرت ساعت گرانی دارد، مگه نه؟ / خواهرم مجبور است ظرف‌ها را بشوید، مگه نه؟",
      origin: "textbook",
      noteFa: "مثال‌های رسمی نکات ۱۷ و ۱۸ (خطوط ۷۲۹، ۷۴۱ و ۷۴۴ منبع): تمایز have کمکی (+ P.P.) از فعل اصلی و have to.",
    },
    {
      en: "I've heard that your grandfather is very sick, isn't he? / We think that it is not possible, is it? — A: ...never eats breakfast, does he? B: No, he doesn't.",
      fa: "شنیده‌ام پدربزرگت خیلی مریض است، مگه نه؟ / فکر می‌کنیم ممکن نیست، مگه نه؟ — نه، نمی‌خورد.",
      origin: "textbook",
      noteFa: "مثال‌های رسمی نکات ۱۹ و ۲۰ (خطوط ۷۵۸، ۷۵۹ و ۷۷۱ منبع): تگ روی بند دوم پس از I/we + فعل ذهنی و جواب کوتاه.",
    },
    {
      en: "Nobody called you last night, did they?",
      fa: "دیشب هیچ‌کس به تو زنگ نزد، مگه نه؟",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: ترکیب نکتهٔ ۹ (منفی‌ساز) و نکتهٔ ۱۰ (ضمیر نامشخص انسان) ← تگ مثبتِ جمع did they.",
    },
    {
      en: "Nothing was damaged in the fire, was it?",
      fa: "در آتش‌سوزی هیچ‌چیز آسیب ندید، مگه نه؟",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: ترکیب نکتهٔ ۹ و نکتهٔ ۱۱ روی Nothing ← تگ مثبتِ غیرانسان was it.",
    },
    {
      en: "She's already left the office, hasn't she?",
      fa: "او قبلاً اداره را ترک کرده است، مگه نه؟",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: تشخیص مخفف 's = has پیش از شکل سوم فعل (left) در برابر 's = is.",
    },
  ],
  ambiguousFallbackFa:
    "سه راهنمای مهم در حالت‌های حساس: (۱) در امری مثبت (Open your books, ___?) هر ۴ شکل won't you، will you، would you و could you کاملاً برابر و پذیرفته هستند؛ (۲) برای have/has/had به معنای «داشتن»، هرچند در انگلیسی بریتانیایی گاهی hasn't شنیده می‌شود، اما در کتاب درسی و آزمون کنکور شکل doesn't/don't/didn't ارجح و استاندارد است؛ (۳) در مخفف‌ها دقت کن 's پیش از P.P. برابر has و 'd پیش از P.P. برابر had (و پیش از V1 برابر would) است.",
  errorTaxonomy: G12_1_2_ERROR_RULES,
  specialCases: [G12_1_2_SPECIAL_CASE_POLAR_INDEF, G12_1_2_SPECIAL_CASE_IMP_HAVE_MENTAL],
  remediation: G12_1_2_REMEDIATION,
  items: [...G12_1_2_CORE_ITEMS, ...G12_1_2_ADVANCED_ITEMS],
  transferItems: G12_1_2_TRANSFER_ITEMS,
  reinforcementItems: G12_1_2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۳بخشی: قطبیت و فاعل‌های خاص، امری و Let's/Let us، و تمایز have + افعال ذهنی",
    instructionsFa:
      "سه جملهٔ کامل با کاما و عبارت الحاق بدون نگاه به درسنامه بنویسید (توجه: پایان این جلسه معادل تسلط پایدار نیست و ماندگاری در بازیابی روزهای ۲، ۷ و ۱۴ و ادغام در شرطی‌های g12-2-2 تأیید می‌شود): (۱) الگوی I am / there / ۱۲ قید منفی‌ساز یا everybody/nobody؛ (۲) جملهٔ امری یا Let's / Let us؛ (۳) تمایز have کمکی/اصلی یا ساختار I/we + فعل ذهنی.",
    prompts: [
      { id: "g12-1-2-ret-polar", labelFa: "۱. جمله با I am → aren't I، جملات با there، قید منفی‌ساز یا everybody/nobody → they:", placeholderEn: "Everybody knows the answer, don't they? / I'm late, aren't I?", requiredCues: [], targetTense: "g12-1-2-polar-indef" },
      { id: "g12-1-2-ret-imp", labelFa: "۲. جملهٔ امری مثبت/منفی یا پیشنهاد Let's (shall we?) و درخواست Let us (will you?):", placeholderEn: "Let's play football in the yard, shall we? / Open your books, could you?", requiredCues: [], targetTense: "g12-1-2-imp-lets" },
      { id: "g12-1-2-ret-have-mental", labelFa: "۳. تمایز have کمکی (+ P.P.) از اصلی/have to یا جملهٔ I/we + think/believe/hear:", placeholderEn: "My sister has to wash the dishes, doesn't she? / We think it is not possible, is it?", requiredCues: [], targetTense: "g12-1-2-have-mental" },
    ],
  },
  completionRule: { minCorrect: 8, minDistinctFormats: 3, requireSpecialCase: true },
};

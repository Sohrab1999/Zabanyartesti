/**
 * بستهٔ کامل مبحث [g11-2-2] پایه یازدهم Vision 2 (پنجمین مبحث پایه یازدهم: ۵ / ۹ و دومین مبحث درس ۲):
 * «افعال دوکلمه‌ای جدانشدنی و جداشدنی (Phrasal Verbs: Inseparable & Separable)»
 * برگرفته از src/data/grade-11/grammar.ts (خطوط ۷۱۷–۸۱۷) و ۳ تست واقعی منبع (بدون تغییر منابع).
 */

import type { GrammarPracticeTopic } from "../types";
import { G11_2_2_REINFORCEMENT_ITEMS, G11_2_2_TRANSFER_ITEMS } from "./g11-2-2-extra-items";
import { G11_2_2_ITEMS } from "./g11-2-2-items";
import { G11_2_2_ERROR_RULES, G11_2_2_REMEDIATION } from "./g11-2-2-rules";
import { G11_2_2_SPECIAL_CASE_LOOK_UP } from "./g11-2-2-special-case-look-up";
import { G11_2_2_SPECIAL_CASE_PRONOUNS } from "./g11-2-2-special-case-pronouns";

export const G11_2_2_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-11",
  lessonId: "g11-2-2",
  lessonNumber: 2,
  titleFa: "افعال دوکلمه‌ای جدانشدنی و جداشدنی",
  titleEn: "Phrasal Verbs",
  prerequisites: [
    { id: "g7-0-2", labelFa: "ضمایر فاعلی و مفعولی (me, you, him, her, it, us, them — پایه هفتم)" },
    { id: "g8-0-1", labelFa: "کاربرد ضمایر مفعولی پس از فعل و حرف اضافه (پایه هشتم)" },
    { id: "g9-1-1", labelFa: "ساختار پایهٔ جمله و تشخیص مفعول اسمی و ضمیری (پایه نهم)" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای خطای مشخص منطبق نبود. این ۴ اصل را بررسی کنید: (۱) در افعال جداشدنی (۲۰ فعل ص ۶۶) با مفعول اسمی هر دو جایگاه درست است اما ضمیر مفعولی فقط در وسط می‌آید؛ (۲) در افعال جدانشدنی و «صفت + حرف اضافه» (۵۰ مورد ص ۶۵) هیچ اسم یا ضمیری میان دو جزء قرار نمی‌گیرد؛ (۳) ضمیر مفعولی باید هم‌شمار مرجع و در حالت مفعولی باشد؛ (۴) برای افعال خارج از جدول ۷۰ موردی کتاب، ابتدا تغییر معنا و جداشدنی بودن را در فرهنگ‌لغت بررسی کنید. یادآوری: پایان تمرین این جلسه معادل تسلط دائمی نیست و تثبیت کامل در بازیابی فاصله‌دار و ترکیب با g11-2-3 رخ می‌دهد.",
  diagnosticItems: [
    {
      id: "g11-2-2-diag-1",
      promptFa: "کدام جمله از نظر جایگاه ضمیر مفعولی در فعل جداشدنی turn on «نادرست» است؟",
      promptEn: "Which sentence is INCORRECT in object pronoun placement?",
      options: [
        "Turn on it. (ضمیر مفعولی بعد از جزء قیدی در فعل جداشدنی ممنوع است)",
        "Turn on the TV. (مفعول اسمی پس از جزء قیدی)",
        "Turn the TV on. (مفعول اسمی میان فعل و جزء قیدی)",
        "Turn it on. (ضمیر مفعولی میان فعل و جزء قیدی)",
      ],
      correctIndex: 0,
      explanationFa: "طبق مثال صفحهٔ ۶۶ کتاب، در افعال جداشدنی هر دو جایگاه مفعول اسمی درست است، اما ضمیر مفعولی فقط وسط می‌آید (Turn it on ✓؛ Turn on it ✗).",
    },
    {
      id: "g11-2-2-diag-2",
      promptFa: "با توجه به صفت + حرف اضافهٔ afraid of و مرجع جمع dogs، جای‌خالی را تکمیل کنید:",
      promptEn: "She is afraid of dogs, and I am afraid ___ too.",
      options: [
        "of them (جدانشدنی: ضمیر جمع مفعولی پس از حرف اضافه)",
        "them of (شکستن صفت + حرف اضافه)",
        "of it (عدم مطابقت شمار با dogs)",
      ],
      correctIndex: 0,
      explanationFa: "ترکیب afraid of جدانشدنی است و مرجع dogs جمع است؛ پس ضمیر مفعولی them باید پس از of قرار گیرد (afraid of them).",
    },
    {
      id: "g11-2-2-diag-3",
      promptFa: "در جملهٔ «He looked after his little brother.» اگر به‌جای اسم از ضمیر him استفاده کنیم، کدام جمله درست است؟",
      promptEn: "Replace 'his little brother' with 'him' in: He looked after his little brother.",
      options: [
        "He looked after him. (چون look after جدانشدنی است و ضمیر بعد از حرف اضافه می‌آید)",
        "He looked him after. (قرار دادن ضمیر میان look و after)",
        "He looked after he. (استفاده از ضمیر فاعلی پس از حرف اضافه)",
      ],
      correctIndex: 0,
      explanationFa: "فعل look after (مراقبت کردن از) در جدول ۵۰تایی جدانشدنی‌های صفحهٔ ۶۵ قرار دارد؛ پس مفعول حتی اگر ضمیر باشد بعد از after می‌آید.",
    },
  ],
  examples: [
    {
      en: "A: Is the boy afraid of the leopards? → B: Yes, he is afraid of them.",
      fa: "آیا این پسربچه از پلنگ‌ها می‌ترسد؟ — بله، او از آن‌ها می‌ترسد.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۷۳۳ منبع: صفت + حرف اضافهٔ جدانشدنی (afraid of) با ضمیر جمع مفعولی پس از حرف اضافه.",
    },
    {
      en: "A: Please listen to the radio after dinner. → B: Ok, I'll listen to it.",
      fa: "لطفاً بعد از شام به رادیو گوش بده. — باشه، به آن گوش خواهم داد.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۷۳۴ منبع: فعل جدانشدنی listen to با ضمیر مفرد it پس از to.",
    },
    {
      en: "Turn on the TV please. = Turn the TV on please. = Turn it on please.",
      fa: "لطفاً تلویزیون را روشن کن.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۷۷۸ منبع: در فعل جداشدنی، مفعول اسمی در هر دو جایگاه و ضمیر مفعولی فقط در وسط می‌آید.",
    },
    {
      en: "Not: Turn on it please. ✗",
      fa: "نادرست: در فعل جداشدنی ضمیر مفعولی هرگز پس از جزء قیدی نمی‌آید.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۷۷۹ منبع: خطای ممنوعِ قرار دادن ضمیر مفعولی بعد از حرف اضافه در فعل جداشدنی.",
    },
    {
      en: "A: Where are the letters I put on the kitchen table? — B: I picked them up and took them to the post office.",
      fa: "نامه‌ها کجاست که روی میز آشپزخانه گذاشتم؟ — من آن‌ها را برداشتم و به ادارهٔ پست بردم.",
      origin: "textbook",
      noteFa: "تست کنکوری رسمی خط ۸۰۸ منبع: pick up جداشدنی است و ضمیر جمع them میان picked و up می‌آید.",
    },
    {
      en: "Put on your coat. = Put your coat on. = Put it on.",
      fa: "کتت را بپوش.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: الگوی سه حالت درست برای فعل جداشدنی put on (ص ۶۶).",
    },
    {
      en: "You can always depend on him, so don't worry about it.",
      fa: "همیشه می‌توانی روی او حساب کنی، پس نگرانش نباش.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: هر دو ترکیب depend on و worry about در جدول ص ۶۵ جدانشدنی‌اند (هرگز depend him on نگویید).",
    },
    {
      en: "If you don't know this word, look it up in the dictionary.",
      fa: "اگر این واژه را نمی‌دانی، معنی‌اش را در فرهنگ‌لغت جست‌وجو کن.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: look up در معنای «جست‌وجوی معنی لغت» جداشدنی است (جدول ص ۶۶ خط ۷۹۰).",
    },
    {
      en: "She is responsible for the team and waits for them every morning.",
      fa: "او مسئول تیم است و هر صبح منتظر آن‌ها می‌ماند.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: ترکیب صفت + حرف اضافه (responsible for) در کنار فعل جدانشدنی (wait for).",
    },
  ],
  errorTaxonomy: G11_2_2_ERROR_RULES,
  specialCases: [G11_2_2_SPECIAL_CASE_LOOK_UP, G11_2_2_SPECIAL_CASE_PRONOUNS],
  remediation: G11_2_2_REMEDIATION,
  items: G11_2_2_ITEMS,
  transferItems: G11_2_2_TRANSFER_ITEMS,
  reinforcementItems: G11_2_2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۳بخشی: فعل جداشدنی با ضمیر در وسط، جدانشدنی با مفعول در انتها و تقابل اسم/ضمیر",
    instructionsFa:
      "سه جملهٔ تازه بدون نگاه به درسنامه بنویسید (توجه: پایان تمرین جلسه معادل تسلط دائمی نیست و تثبیت کامل در بازیابی فاصله‌دار و ترکیب با g11-2-3 حاصل می‌شود): (۱) فعل جداشدنی جدول ص ۶۶ با ضمیر مفعولی در وسط؛ (۲) فعل یا صفت جدانشدنی جدول ص ۶۵ با مفعول پس از حرف اضافه؛ (۳) جفت/جملهٔ تقابلی شامل مفعول اسمی و تبدیل به ضمیر مفعولی.",
    prompts: [
      {
        id: "g11-2-2-ret-sep",
        labelFa: "۱. جمله با یکی از ۲۰ فعل جداشدنی کتاب + ضمیر مفعولی در وسط:",
        placeholderEn: "I picked them up from the kitchen table.",
        requiredCues: [],
        targetTense: "g11-2-2-separable-pronoun",
      },
      {
        id: "g11-2-2-ret-insep",
        labelFa: "۲. جمله با یکی از ۵۰ مورد جدانشدنی یا صفت+حرف‌اضافه + مفعول پس از حرف اضافه:",
        placeholderEn: "We must wait for her at the bus station.",
        requiredCues: [],
        targetTense: "g11-2-2-inseparable-object",
      },
      {
        id: "g11-2-2-ret-pair",
        labelFa: "۳. جفت/جملهٔ تقابلی شامل مفعول اسمی و تبدیل به ضمیر (یا تقابل put on و depend on):",
        placeholderEn: "Turn the TV on, or turn it on now.",
        requiredCues: [],
        targetTense: "g11-2-2-noun-vs-pronoun-pair",
      },
    ],
  },
  completionRule: { minCorrect: 6, minDistinctFormats: 3, requireSpecialCase: true },
};

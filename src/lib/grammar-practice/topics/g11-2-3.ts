/**
 * بستهٔ کامل مبحث [g11-2-3] پایه یازدهم Vision 2 (ششمین مبحث پایه یازدهم: ۶ / ۹ و تکمیل ۱۰۰٪ درس ۲: ۳ / ۳):
 * «اسم مصدر (Gerund — V-ing)» — برگرفته از src/data/grade-11/grammar.ts (خطوط ۸۲۰–۹۶۷) و ۱۰ تست واقعی منبع.
 */

import type { GrammarPracticeTopic } from "../types";
import { G11_2_3_REINFORCEMENT_ITEMS, G11_2_3_TRANSFER_ITEMS } from "./g11-2-3-extra-items";
import { G11_2_3_ITEMS } from "./g11-2-3-items";
import { G11_2_3_ERROR_RULES, G11_2_3_REMEDIATION } from "./g11-2-3-rules";
import { G11_2_3_SPECIAL_CASE_SENSORY } from "./g11-2-3-special-case-sensory";
import { G11_2_3_SPECIAL_CASE_SUBJECT } from "./g11-2-3-special-case-subject";

export const G11_2_3_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-11",
  lessonId: "g11-2-3",
  lessonNumber: 2,
  titleFa: "اسم مصدر (Gerund)",
  titleEn: "Gerund",
  prerequisites: [
    { id: "r1", labelFa: "قواعد املایی افزودن -ing به افعال (run → running، write → writing، swim → swimming)" },
    { id: "g11-2-2", labelFa: "افعال دوکلمه‌ای و ترکیب‌های «صفت + حرف اضافه» (که پس از آن‌ها اسم مصدر می‌آید)" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای خطای مشخص منطبق نبود. این ۴ اصل را بررسی کنید: (۱) برای افعال دوگانهٔ like / love / hate (درس ۳، g11-3-3) از نظر گرامری صورت to + V1 هم درست است اما در این تمرین هدف ساخت اسم مصدر (V-ing) است؛ (۲) پس از ۹ فعل حسی، V1 بیانگر کل عمل و V-ing بیانگر بخشی از عمل است؛ (۳) برای منفی‌کردن اسم مصدر not پیش از V-ing می‌آید (for not telling him)؛ (۴) خطای املایی -ing (مثل swiming/inviteing) جدا از خطای ساختاری است. یادآوری: پایان این جلسه معادل تسلط پایدار نیست و تثبیت کامل در تقابل با g11-3-2 و g11-3-3 ارزیابی می‌شود.",
  diagnosticItems: [
    {
      id: "g11-2-3-diag-1",
      promptFa: "جای‌خالی را با اسم مصدر در نقش فاعل و فعل متناسب با آن تکمیل کنید:",
      promptEn: "___ (swim) in the sea ___ (be) very good for your health.",
      options: [
        "Swimming / is (اسم مصدر مفرد با تکرار m + فعل مفرد)",
        "Swimming / are (فعل جمع برای یک اسم مصدر)",
        "Swim / is (شکل سادهٔ فعل در جایگاه فاعل)",
        "To swim / are (فعل جمع برای فاعل مفرد)",
      ],
      correctIndex: 0,
      explanationFa: "یک اسم مصدر در ابتدای جمله (Swimming با تکرار m) فاعل مفرد می‌سازد و فعل مفرد «is» می‌گیرد.",
    },
    {
      id: "g11-2-3-diag-2",
      promptFa: "با توجه به حرف اضافهٔ for، کدام گزینه برای تکمیل جمله درست است؟",
      promptEn: "Thank you for ___ us to your party.",
      options: [
        "inviting (پس از حرف اضافه همیشه V-ing با حذف e خاموش)",
        "invite (شکل سادهٔ فعل پس از حرف اضافه)",
        "to invite (مصدر با to پس از حرف اضافه)",
      ],
      correctIndex: 0,
      explanationFa: "هر فعلی بلافاصله پس از حرف اضافه (for, in, by, without, ...) حتماً به صورت اسم مصدر (inviting) درمی‌آید.",
    },
    {
      id: "g11-2-3-diag-3",
      promptFa: "در جملهٔ «My favorite hobby is hiking.» کلمهٔ hiking چه نقشی دارد؟",
      promptEn: "What is the role of 'hiking' in: My favorite hobby is hiking.",
      options: [
        "اسم مصدر در نقش متمم فاعلی (نه زمان حال استمراری)",
        "فعل اصلی در زمان حال استمراری (مثل They are studying)",
        "صفت فاعلی برای توصیف فاعل جاندار",
      ],
      correctIndex: 0,
      explanationFa: "طبق کاربرد ششم و توجه ۲ صفحهٔ ۶۸، «سرگرمی» خودش کار کوهنوردی انجام نمی‌دهد؛ پس hiking اسم مصدر در نقش متمم فاعلی است (= Hiking is my favorite hobby).",
    },
  ],
  examples: [
    {
      en: "Swimming in this part of the river is very dangerous. Be careful!",
      fa: "شنا کردن در این قسمت رودخانه خیلی خطرناک است. مواظب باشید!",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۸۴۱ منبع (کاربرد ۱): یک اسم مصدر در نقش فاعل ← فعل مفرد (is).",
    },
    {
      en: "I think that learning a foreign language isn't difficult.",
      fa: "من فکر می‌کنم که یادگیری یک زبان خارجی مشکل نیست.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۸۴۲ منبع (کاربرد ۱): اسم مصدر در نقش فاعلِ بند پیرو وسط جمله (that learning... isn't).",
    },
    {
      en: "Fishing and swimming are my favorite hobbies.",
      fa: "ماهیگیری و شنا کردن سرگرمی‌های مورد علاقهٔ من هستند.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۸۵۴ منبع (نکتهٔ کنکوری): دو اسم مصدر متصل با and ← فعل جمع (are).",
    },
    {
      en: "Yesterday, my mother went shopping to buy some meat.",
      fa: "دیروز مادرم به خرید رفت تا کمی گوشت بخرد.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۸۶۷ منبع (کاربرد ۲): بعد از اشکال فعل go برای فعالیت‌ها و سرگرمی‌ها اسم مصدر می‌آید.",
    },
    {
      en: "No fishing",
      fa: "ماهیگیری ممنوع",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۸۸۱ منبع (کاربرد ۳): در تابلوهای ممنوعیت پس از NO اسم مصدر می‌آید (No smoking / No swimming / No parking).",
    },
    {
      en: "She is interested in reading history books in her free time.",
      fa: "او علاقه‌مند به خواندن کتاب‌های تاریخی در اوقات فراغتش است.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۸۹۴ منبع (کاربرد ۴): بعد از همهٔ ۲۴ حرف اضافه (از جمله interested in) اسم مصدر می‌آید.",
    },
    {
      en: "My favorite hobby is hiking.",
      fa: "سرگرمی مورد علاقهٔ من کوه‌نوردی است.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۹۳۴ منبع (کاربرد ۶): اسم مصدر در نقش متمم فاعلی پس از to be (متفاوت با حال استمراری They are studying).",
    },
    {
      en: "I saw my sister washing the dishes.",
      fa: "من خواهرم را در حال شستن ظرف‌ها دیدم.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۹۵۱ منبع (کاربرد ۷ تخصصی): پس از ۹ فعل حسی، V-ing = بخشی از عمل در حال وقوع و V1 (wash) = کل عمل.",
    },
    {
      en: "Eating fast food every day causes health problems.",
      fa: "خوردن فست‌فود هر روز باعث مشکلات سلامتی می‌شود.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: فاعل مصدری مفرد با فعل اصلی سوم‌شخص مفرد (causes).",
    },
    {
      en: "Would you mind opening the door?",
      fa: "آیا برایتان اشکالی دارد در را باز کنید؟",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: فعل mind از فهرست ۲۷ فعل صفحهٔ ۶۸ فقط اسم مصدر (opening) می‌پذیرد.",
    },
    {
      en: "He left the room without saying goodbye.",
      fa: "او بدون خداحافظی کردن اتاق را ترک کرد.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: حرف اضافهٔ پرکاربرد without بلافاصله اسم مصدر می‌گیرد (without saying).",
    },
    {
      en: "They postponed traveling to Rasht because of the rain.",
      fa: "آن‌ها به دلیل باران سفر به رشت را به تعویق انداختند.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: فعل postpone از جدول صفحهٔ ۶۸ منحصراً اسم‌مصدرپذیر است.",
    },
  ],
  errorTaxonomy: G11_2_3_ERROR_RULES,
  specialCases: [G11_2_3_SPECIAL_CASE_SUBJECT, G11_2_3_SPECIAL_CASE_SENSORY],
  remediation: G11_2_3_REMEDIATION,
  items: G11_2_3_ITEMS,
  transferItems: G11_2_3_TRANSFER_ITEMS,
  reinforcementItems: G11_2_3_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۳بخشی: فاعل مصدری (مفرد/جمع)، حرف اضافه یا ۲۷ فعل منبع، و متمم فاعلی یا ۹ فعل حسی",
    instructionsFa:
      "سه جملهٔ تازه بدون نگاه به درسنامه بنویسید (توجه: پایان تمرین این جلسه معادل تسلط پایدار نیست و تثبیت نهایی پس از تمرین‌های تقابلی g11-3-2 و g11-3-3 ارزیابی می‌شود): (۱) فاعل اسم مصدر (۱ اسم مصدر + فعل مفرد، یا ۲ اسم مصدر با and + فعل جمع)؛ (۲) اسم مصدر پس از یکی از ۲۴ حرف اضافه، ۲۷ فعل منبع، go یا NO؛ (۳) متمم فاعلی غیرِاستمراری یا یکی از ۹ فعل حسی (V1 یا V-ing).",
    prompts: [
      { id: "g11-2-3-ret-subject", labelFa: "۱. جمله با فاعل اسم مصدر (۱ اسم مصدر مفرد یا ۲ اسم مصدر با and و فعل جمع):", placeholderEn: "Fishing and swimming are my favorite hobbies.", requiredCues: [], targetTense: "g11-2-3-subject-agreement" },
      { id: "g11-2-3-ret-prep-verb", labelFa: "۲. جمله با اسم مصدر پس از حرف اضافه، ۲۷ فعل منبع، go یا تابلوی No:", placeholderEn: "He left the room without saying goodbye.", requiredCues: [], targetTense: "g11-2-3-prep-or-verb" },
      { id: "g11-2-3-ret-sensory-comp", labelFa: "۳. جمله با متمم فاعلی غیرِاستمراری یا یکی از ۹ فعل حسی (V1 کل عمل / V-ing بخشی از عمل):", placeholderEn: "I saw my sister washing the dishes in the kitchen.", requiredCues: [], targetTense: "g11-2-3-sensory-or-complement" },
    ],
  },
  completionRule: { minCorrect: 6, minDistinctFormats: 3, requireSpecialCase: true },
};

/**
 * ماژول کامل تمرین تطبیقی مبحث [g8-5-1] — پرسش مکان و توصیف شهر (Asking about Places & Describing a City).
 * پایه هشتم · grade-8 (Prospect 2) · درس ۵ (صفحات ۴۸ و ۴۹).
 */

import type { GrammarPracticeTopic } from "../types";
import { G8_5_1_REINFORCEMENT_ITEMS, G8_5_1_TRANSFER_ITEMS } from "./g8-5-1-extra-items";
import { G8_5_1_ITEMS } from "./g8-5-1-items";
import { G8_5_1_ERROR_RULES, G8_5_1_REMEDIATION } from "./g8-5-1-rules";
import { G8_5_1_SPECIAL_CASE } from "./g8-5-1-special-case";

export const G8_5_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-8",
  lessonId: "g8-5-1",
  lessonNumber: 5,
  titleFa: "پرسش مکان و توصیف شهر",
  titleEn: "Asking about Places & Describing a City",
  prerequisites: [
    { id: "g7-4-1", labelFa: "کاربرد حرف تعریف نکرهٔ a / an پیش از اسم‌های مفرد از مبحث g7-4-1" },
    { id: "g7-6-1", labelFa: "پرسش مکان با Where و پاسخ با حرف اضافهٔ in از مبحث g7-6-1" },
    { id: "g8-3-1", labelFa: "کاربرد صفت ملکی its برای بیان ویژگی‌های شهر (its old mosques) از مبحث g8-3-1" },
  ],
  diagnosticItems: [
    {
      id: "g8-5-1-diag-1",
      promptFa: "در جملهٔ «What's Tabriz like?» کلمهٔ «like» چه نقشی دارد؟",
      promptEn: "What does 'like' mean in 'What's Tabriz like?'",
      options: [
        "به معنی «چگونه بودن / شبیه چه بودن» است و در پاسخ تکرار نمی‌شود",
        "فعل «دوست داشتن» است و باید با I like Tabriz جواب داد",
      ],
      correctIndex: 0,
      explanationFa: "در سؤال What's [city] like? واژهٔ like ظاهر شهر را می‌پرسد و پاسخ مستقیم با It's + صفت (بدون like) داده می‌شود.",
    },
    {
      id: "g8-5-1-diag-2",
      promptFa: "برای اسم جمع «museums» کدام سؤال وجود امکانات درست است؟",
      promptEn: "Which question is correct for the plural noun 'museums'?",
      options: [
        "Are there any museums?",
        "Is there a museums?",
      ],
      correctIndex: 0,
      explanationFa: "برای اسم‌های جمع همراه با any از Are there any...? و برای اسم مفرد از Is there a/an...? استفاده می‌کنیم.",
    },
  ],
  examples: [
    { en: "Where is Mashhad? — It's in the north-east of Iran.", fa: "مشهد کجاست؟ — در شمال شرقی ایران است. (ص ۴۸)", origin: "textbook" },
    { en: "Where is it? — It's in the west.", fa: "کجاست؟ — در غرب است. (ص ۴۸)", origin: "textbook" },
    { en: "Where is Maku? — It's in the north-west.", fa: "ماکو کجاست؟ — در شمال غربی است. (ص ۴۸)", origin: "textbook" },
    { en: "What's Tabriz like? — It's big and old.", fa: "تبریز چگونه است؟ — بزرگ و قدیمی است. (ص ۴۸)", origin: "textbook" },
    { en: "What is it like? — It's clean and beautiful.", fa: "چگونه است؟ — تمیز و زیباست. (ص ۴۸)", origin: "textbook" },
    { en: "Is there a stadium? — Yes, there is. / No, there isn't.", fa: "آیا استادیومی وجود دارد؟ — بله، هست. / نه، نیست. (ص ۴۸)", origin: "textbook" },
    { en: "Are there any museums? — Yes, there are. / No, there aren't.", fa: "آیا موزه‌هایی وجود دارد؟ — بله، هست. / نه، نیست. (ص ۴۸)", origin: "textbook" },
    { en: "A: What's Isfahan famous for? — B: It's famous for its old mosques.", fa: "اصفهان برای چه چیزی معروف است؟ — به مساجد قدیمی‌اش معروف است. (ص ۴۹)", origin: "textbook" },
    { en: "Is there an airport in Shiraz? — Yes, there is.", fa: "آیا در شیراز فرودگاهی وجود دارد؟ — بله، هست. (مثال تکمیلی برای کاربرد an)", origin: "supplementary" },
    { en: "What's Yazd famous for? — It's famous for its old houses.", fa: "یزد برای چه معروف است؟ — به خانه‌های قدیمی‌اش معروف است. (مثال تکمیلی)", origin: "supplementary" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. بررسی کنید پرسش دربارهٔ کدام محور شهر است (مکان، ظاهر، امکانات یا معروفیت) و از حفظ there، حذف like یا حرف اضافهٔ famous for مطمئن شوید.",
  errorTaxonomy: G8_5_1_ERROR_RULES,
  specialCase: G8_5_1_SPECIAL_CASE,
  remediation: G8_5_1_REMEDIATION,
  items: G8_5_1_ITEMS,
  transferItems: G8_5_1_TRANSFER_ITEMS,
  reinforcementItems: G8_5_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: توصیف شهر خودتان در ۳ جمله (موقعیت، ظاهر و معروفیت)",
    instructionsFa:
      "بدون نگاه به صفحات ۴۸ و ۴۹ کتاب، شهر خودتان یا یک شهر ایران را در ۲ بخش معرفی کنید: (۱) موقعیت جغرافیایی (in the + جهت) و ظاهر شهر (It's + صفت، بدون تکرار like)؛ (۲) بیان معروفیت شهر با الگوی It's famous for ...",
    prompts: [
      {
        id: "g8-5-1-ret-loc-app",
        labelFa: "۱. جملهٔ اول و دوم (موقعیت با in the ... + ظاهر شهر با It's + صفت بدون like):",
        placeholderEn: "It's in the north-west of Iran. It's clean and beautiful.",
        requiredCues: [],
        targetTense: "g8-5-1-location-appearance",
      },
      {
        id: "g8-5-1-ret-famous",
        labelFa: "۲. جملهٔ سوم (معروفیت شهر با ساختار ثابت famous for):",
        placeholderEn: "It's famous for its old mosques.",
        requiredCues: [],
        targetTense: "g8-5-1-famous-for",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};

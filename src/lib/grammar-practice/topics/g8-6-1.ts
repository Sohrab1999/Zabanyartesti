/**
 * ماژول کامل تمرین تطبیقی مبحث [g8-6-1] — آب‌وهوا و توصیف روستا (Weather & Describing a Village).
 * پایه هشتم · grade-8 (Prospect 2) · درس ۶ (صفحات ۵۷ تا ۵۹).
 */

import type { GrammarPracticeTopic } from "../types";
import { G8_6_1_REINFORCEMENT_ITEMS, G8_6_1_TRANSFER_ITEMS } from "./g8-6-1-extra-items";
import { G8_6_1_ITEMS } from "./g8-6-1-items";
import { G8_6_1_ERROR_RULES, G8_6_1_REMEDIATION } from "./g8-6-1-rules";
import { G8_6_1_SPECIAL_CASE } from "./g8-6-1-special-case";

export const G8_6_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-8",
  lessonId: "g8-6-1",
  lessonNumber: 6,
  titleFa: "آب‌وهوا و توصیف روستا",
  titleEn: "Weather & Describing a Village",
  prerequisites: [
    { id: "g8-5-1", labelFa: "پرسش توصیفی What's ... like? و تلفظ بی‌واک th = /θ/ از مبحث g8-5-1" },
    { id: "g7-8-1", labelFa: "ساختار پیشنهادی How about ...? برای ادامهٔ گفتگو از مبحث g7-8-1" },
  ],
  diagnosticItems: [
    {
      id: "g8-6-1-diag-1",
      promptFa: "در پاسخ به «What's the weather like in Rasht?» جمله را با کدام عبارت شروع می‌کنیم؟",
      promptEn: "How do we start the answer to 'What's the weather like in Rasht?'",
      options: ["با ضمیر It's (مثلاً It's rainy...)", "با عبارت There is (مثلاً There is rainy...)"],
      correctIndex: 0,
      explanationFa: "طبق نکتهٔ صفحهٔ ۵۹ کتاب، برای پاسخ دربارهٔ آب‌وهوا جمله را همیشه با It's شروع می‌کنیم، نه There is.",
    },
    {
      id: "g8-6-1-diag-2",
      promptFa: "پیش از نام فصل‌ها (spring, summer, autumn, winter) چه حرف اضافه‌ای می‌آید؟",
      promptEn: "Which preposition is used before seasons (spring, summer, autumn, winter)?",
      options: ["in (مثل in winter و in spring)", "on یا at (مثل on winter و at spring)"],
      correctIndex: 0,
      explanationFa: "پیش از همهٔ فصل‌های سال همیشه حرف اضافهٔ in به کار می‌رود: in spring / in winter.",
    },
  ],
  examples: [
    { en: "What's the weather like in Rasht? — It's rainy and wet in spring and summer.", fa: "هوای رشت چگونه است؟ — در بهار و تابستان بارانی و مرطوب است. (ص ۵۹)", origin: "textbook" },
    { en: "Is it snowy in winter? — Yes, it is. / No, it isn't.", fa: "آیا در زمستان هوا برفی است؟ — بله، هست. / نه، نیست. (ص ۵۹)", origin: "textbook" },
    { en: "What's Amir Abad like? — It's a mountain village with many farms and a river.", fa: "امیرآباد چگونه است؟ — روستایی کوهستانی با مزرعه‌های زیاد و یک رودخانه است. (ص ۵۹)", origin: "textbook" },
    { en: "What's the people's job? — They work on farms and raise animals.", fa: "شغل مردم چیست؟ — در مزرعه‌ها کار می‌کنند و حیوانات پرورش می‌دهند. (ص ۵۹)", origin: "textbook" },
    { en: "What's the weather like in spring? — How about winter?", fa: "هوای بهار چگونه است؟ — زمستان چطور؟ (ص ۵۹)", origin: "textbook" },
    { en: "It's sunny and hot in summer.", fa: "در تابستان هوا آفتابی و گرم است. (مثال تکمیلی)", origin: "supplementary" },
    { en: "It's windy and cloudy in autumn.", fa: "در پاییز هوا بادی و ابری است. (مثال تکمیلی؛ معادل fall در آمریکایی)", origin: "supplementary" },
    { en: "What about Tehran? — It's foggy today.", fa: "تهران چطور؟ — امروز مه‌آلود است. (مثال تکمیلی برای What about و foggy)", origin: "supplementary" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. بررسی کنید آیا جملهٔ آب‌وهوا با It's آغاز شده، صفت دارای -y (مانند sunny / rainy) دارد و پیش از فصل حرف اضافهٔ in آمده است.",
  errorTaxonomy: G8_6_1_ERROR_RULES,
  specialCase: G8_6_1_SPECIAL_CASE,
  remediation: G8_6_1_REMEDIATION,
  items: G8_6_1_ITEMS,
  transferItems: G8_6_1_TRANSFER_ITEMS,
  reinforcementItems: G8_6_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: توصیف آب‌وهوای شهر یا روستای خود در دو فصل مختلف",
    instructionsFa:
      "بدون نگاه به صفحات ۵۷ تا ۵۹ کتاب، دربارهٔ هوای شهر یا روستای خودتان در دو فصل متفاوت دو جمله با الگوی It's + صفت (-y) + in + فصل بنویسید (در کتاب autumn آمده ولی معادل fall نیز پذیرفته می‌شود).",
    prompts: [
      {
        id: "g8-6-1-ret-s1",
        labelFa: "۱. جملهٔ اول (آب‌وهوای شهر یا روستای شما در فصل اول با It's ... in ...):",
        placeholderEn: "It's sunny and warm in spring.",
        requiredCues: [],
        targetTense: "g8-6-1-season-one",
      },
      {
        id: "g8-6-1-ret-s2",
        labelFa: "۲. جملهٔ دوم (آب‌وهوای شهر یا روستای شما در فصل دوم با It's ... in ...):",
        placeholderEn: "It's snowy and cold in winter.",
        requiredCues: [],
        targetTense: "g8-6-1-season-two",
      },
    ],
  },
  completionRule: { minCorrect: 5, minDistinctFormats: 2, requireSpecialCase: true },
};

/**
 * ماژول کامل تمرین تطبیقی مبحث [g12-1-4] — کلمات ربط همپایه‌ساز و جفتی (نگارش)
 * پایه دوازدهم · `grade-12` (Vision Three — جزوهٔ جامع جمال احمدی و همکاران) · درس ۱ (`grammar.ts` خطوط ۸۹۱–۱۰۵۳)
 * چهارمین و آخرین مبحث درس ۱ پایه دوازدهم (`۴ / ۴` = تکمیل ۱۰۰٪ درس ۱؛ `۴ / ۹` پایه دوازدهم؛ بیست‌وچهارمین مبحث کل سیستم).
 */

import type { GrammarPracticeTopic } from "../types";
import { G12_1_4_REINFORCEMENT_ITEMS, G12_1_4_TRANSFER_ITEMS } from "./g12-1-4-extra-items";
import { G12_1_4_ADVANCED_ITEMS } from "./g12-1-4-items-advanced";
import { G12_1_4_CORE_ITEMS } from "./g12-1-4-items-core";
import { G12_1_4_ERROR_RULES, G12_1_4_REMEDIATION } from "./g12-1-4-rules";
import { G12_1_4_SPECIAL_CASE_NOR_INVERSION } from "./g12-1-4-special-case-nor-inversion";
import { G12_1_4_SPECIAL_CASE_YET_CORRELATIVE_ALTHOUGH } from "./g12-1-4-special-case-yet-correlative-although";

export const G12_1_4_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-12",
  lessonId: "g12-1-4",
  lessonNumber: 1,
  titleFa: "کلمات ربط همپایه‌ساز و جفتی — نگارش (Coordinating & Correlative Conjunctions)",
  titleEn: "Coordinating & Correlative Conjunctions",
  prerequisites: [
    { id: "r1", labelFa: "تشخیص اجزای یک جملهٔ کامل انگلیسی (فاعل + فعل) و تفاوت آن با عبارت ناقص" },
    { id: "g12-1-2", labelFa: "شناخت افعال کمکی (do/does/did/is/are/can) برای وارونگی دقیق پس از «, nor»" },
  ],
  diagnosticItems: [
    {
      id: "g12-1-4-diag-1",
      promptFa: "در جملهٔ زیر، جملهٔ دوم بیانگر «نتیجه» است یا «دلیل»؟ کدام حرف ربط درست است؟",
      promptEn: "Saeed studied a lot for the exam, ___ he passed it.",
      options: ["so", "for"],
      correctIndex: 0,
      explanationFa: "قبول شدن «نتیجهٔ» درس خواندن است؛ پیش از نتیجه همیشه «so» (و پیش از دلیل «for») می‌آید.",
    },
    {
      id: "g12-1-4-diag-2",
      promptFa: "کدام ادامه پس از «, nor» ساختار وارونهٔ صحیح دارد؟",
      promptEn: "He doesn't eat cake, ___.",
      options: ["nor he eats biscuits", "nor does he eat biscuits"],
      correctIndex: 1,
      explanationFa: "طبق خط ۹۹۷ منبع، پس از «, nor» ترتیب جمله وارونه می‌شود: «nor + فعل کمکی (does) + فاعل (he) + فعل ساده (eat)».",
    },
    {
      id: "g12-1-4-diag-3",
      promptFa: "کدام جمله در کاربرد «although» (تضاد غیرمستقیم) از تداخل فارسی («اگرچه ... اما ...») مصون است؟",
      promptEn: "Select the accurate sentence with 'Although':",
      options: [
        "Although it was raining heavily, we went to the stadium.",
        "Although it was raining heavily, but we went to the stadium.",
      ],
      correctIndex: 0,
      explanationFa: "در انگلیسی با although / though / even though هرگز «but» نمی‌آوریم و فقط یک کاما میان دو بند قرار می‌گیرد.",
    },
  ],
  examples: [
    {
      en: "My brother was upset, for he had lost all his money. | He is heavy, for he has too many cakes and biscuits.",
      fa: "حرف ربط «for» (= because): بیان دلیلِ وقوع جملهٔ نخست (نتیجه + , for + دلیل).",
      origin: "textbook",
      noteFa: "خطوط ۹۸۸ و ۹۸۹ منبع (`grammar.ts`): توجه داشته باشید «for» در این نقش همواره پیش از «علت» قرار می‌گیرد.",
    },
    {
      en: "I've got a brother and a sister. | She went to the market, and she bought some fruit.",
      fa: "حرف ربط «and»: افزودن اطلاعات هم‌جنس یا پیوستن دو جملهٔ مستقل.",
      origin: "textbook",
      noteFa: "خط ۹۳۱ منبع؛ در نگارش استاندارد، کاما پیش از and میان دو جملهٔ کامل الزامی است و هنگام حذف فاعل دوم معمولاً کاما حذف می‌شود.",
    },
    {
      en: "He doesn't eat cake, nor does he eat biscuits. | Switzerland isn't in the European Union, nor is it a member of NATO.",
      fa: "حرف ربط «nor»: ادامهٔ نفی پس از جملهٔ اول منفی همراه با وارونگی اجباریِ «فعل کمکی + فاعل».",
      origin: "textbook",
      noteFa: "خطوط ۹۹۷ و ۱۰۰۲ منبع: بند اول باید منفی باشد و بلافاصله پس از nor فعل کمکی پیش از فاعل قرار می‌گیرد.",
    },
    {
      en: "He likes to go swimming, but he doesn't have time. | He's ninety-two, yet he still swims regularly.",
      fa: "حروف ربط «but» (تضاد معمولی) و «yet» (تضاد غیرمنتظره = اما با این حال).",
      origin: "textbook",
      noteFa: "خطوط ۹۴۸ و ۱۰۱۴ منبع (با تصحیح املای استاندارد ninety-two): هر دو میان دو بند مستقل با کاما می‌آیند.",
    },
    {
      en: "You can go to the park, or you can stay at home. | He was very hungry, so he ate all the food.",
      fa: "حروف ربط «or» (انتخاب میان گزینه‌ها) و «so» (بیان نتیجه: علت + , so + نتیجه).",
      origin: "textbook",
      noteFa: "خطوط ۹۶۴ و ۹۷۷ منبع: کاما همیشه پیش از حرف ربط قرار می‌گیرد، نه پس از آن.",
    },
    {
      en: "both ... and | whether ... or | either ... or | neither ... nor | not ... but | not only ... but also",
      fa: "۶ حرف ربط جفتی (Correlative Conjunctions): I want neither the cheesecake nor the hot chocolate.",
      origin: "textbook",
      noteFa: "خطوط ۱۰۳۱ تا ۱۰۴۶ منبع: هر عضو جفت فقط با زوج ثابت خودش به کار می‌رود.",
    },
    {
      en: "Although it was raining heavily, we went to the stadium. | Even though she was tired, she finished her homework.",
      fa: "ربط‌دهنده‌های تضاد غیرمستقیم (though, even though, although) — همیشه بدون «but».",
      origin: "supplementary",
      noteFa: "تکمیل نکتهٔ خط ۱۰۵۰ منبع: می‌توان از though، even though و although برای نشان دادن «تضاد غیرمستقیم» استفاده کرد، بدون آنکه در جملهٔ دوم «but» بیاوریم.",
    },
  ],
  ambiguousFallbackFa:
    "سه راهنمای مهم در نگارش جملات مرکب پایه دوازدهم: (۱) در تضاد غیرمنتظره (مانند He's overweight, ___ he continues to eat fast food) پاسخ «yet» دقیق‌تر است ولی در جای‌خالی باز «but» نیز درست پذیرفته می‌شود؛ (۲) میان دو جملهٔ کامل (هر دو دارای فاعل و فعل) کاما پیش از FANBOYS الزامی است، اما اگر فاعل دوم حذف شود (مانند watched TV and listened to music) در نگارش معیار معمولاً کاما حذف می‌شود (هرچند در نمونهٔ چاپی خط ۹۳۳ کتاب کاما گذاشته شده است)؛ (۳) با although / though / even though هرگز «but» نیاور.",
  errorTaxonomy: G12_1_4_ERROR_RULES,
  specialCases: [G12_1_4_SPECIAL_CASE_NOR_INVERSION, G12_1_4_SPECIAL_CASE_YET_CORRELATIVE_ALTHOUGH],
  remediation: G12_1_4_REMEDIATION,
  items: [...G12_1_4_CORE_ITEMS, ...G12_1_4_ADVANCED_ITEMS],
  transferItems: G12_1_4_TRANSFER_ITEMS,
  reinforcementItems: G12_1_4_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۳بخشی نگارش: جملهٔ مرکب (, so / , for)، وارونگی (, nor) و جفتی / تضاد غیرمستقیم",
    instructionsFa:
      "سه جملهٔ کامل و استاندارد انگلیسی با رعایت دقیق نقطه‌گذاری نگارش بدون نگاه به درسنامه بنویسید (آمادگی مستقیم برای نگارش پاراگراف در g12-2-3): (۱) جملهٔ مرکب با «, so» (نتیجه) یا «, for» (دلیل)؛ (۲) جملهٔ منفی با ادامهٔ وارونهٔ «, nor + فعل کمکی + فاعل + فعل»؛ (۳) جمله با یکی از ۶ جفت ربطی، یا «, yet» یا «although / even though» بدون «but».",
    prompts: [
      { id: "g12-1-4-ret-so-for", labelFa: "۱. جملهٔ مرکب با «, so» (نتیجه) یا «, for» (دلیل) میان دو جملهٔ کامل:", placeholderEn: "Saeed studied a lot for the exam, so he passed it.", requiredCues: [], targetTense: "g12-1-4-so-for-compound" },
      { id: "g12-1-4-ret-nor", labelFa: "۲. جمله با بند اول منفی و وارونگی «, nor + Aux + Subject + Verb»:", placeholderEn: "She didn't read the book, nor did she watch the movie.", requiredCues: [], targetTense: "g12-1-4-nor-inversion" },
      { id: "g12-1-4-ret-corr-yet-although", labelFa: "۳. جمله با ربطی جفتی (neither...nor / not only...but also) یا «, yet» یا «although» (بدون but):", placeholderEn: "Although it was raining heavily, we went to the stadium.", requiredCues: [], targetTense: "g12-1-4-correlative-yet-although" },
    ],
  },
  completionRule: { minCorrect: 8, minDistinctFormats: 3, requireSpecialCase: true },
};

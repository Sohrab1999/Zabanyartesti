/**
 * ماژول کامل تمرین تطبیقی مبحث [g9-3-1] — زمان حال ساده (Simple Present Tense).
 * پایه نهم · grade-9 (Prospect 3) · درس ۳ (Festivals and Ceremonies، صفحات ۵۷ تا ۵۹ کتاب).
 */

import type { GrammarPracticeTopic } from "../types";
import { G9_3_1_REINFORCEMENT_ITEMS, G9_3_1_TRANSFER_ITEMS } from "./g9-3-1-extra-items";
import { G9_3_1_ITEMS } from "./g9-3-1-items";
import { G9_3_1_ERROR_RULES, G9_3_1_REMEDIATION } from "./g9-3-1-rules";
import { G9_3_1_SPECIAL_CASE } from "./g9-3-1-special-case";

export const G9_3_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-9",
  lessonId: "g9-3-1",
  lessonNumber: 3,
  titleFa: "زمان حال ساده",
  titleEn: "Simple Present Tense",
  prerequisites: [
    { id: "g9-1-1", labelFa: "ترتیب اجزای جمله و ضمایر فاعلی از مبحث g9-1-1" },
    { id: "g9-1-2", labelFa: "صرف فعل to be از مبحث g9-1-2" },
  ],
  diagnosticItems: [
    {
      id: "g9-3-1-diag-1",
      promptFa: "در جملهٔ منفی و سوالی با does، فعل اصلی چگونه می‌آید؟",
      promptEn: "How does the main verb appear with does / doesn't?",
      options: ["ساده و بدون s/es/ies", "همراه با s یا es"],
      correctIndex: 0,
      explanationFa: "در جملات منفی و سوالی با does/doesn't فعل اصلی همیشه به صورت ساده می‌آید: Does he speak?",
    },
    {
      id: "g9-3-1-diag-2",
      promptFa: "کدام گزینه املای صحیح سوم شخص مفرد فعل play است؟",
      promptEn: "Which is the correct third-person form of play?",
      options: ["he plays", "he plaies"],
      correctIndex: 0,
      explanationFa: "اگر قبل از y حرف صدادار باشد (a در play)، حرف y تغییر نمی‌کند و فقط s اضافه می‌شود.",
    },
  ],
  examples: [
    { en: "He plays football every Tuesday.", fa: "کاربرد ۱ (عادت تکراری): او هر سه‌شنبه فوتبال بازی می‌کند.", origin: "textbook" },
    { en: "After school Colin goes home, packs his bag, puts on his football shirt and then he goes to football training.", fa: "کاربرد ۲ (توالی کارها در حال): چند اتفاق پشت سر هم.", origin: "textbook" },
    { en: "A forward tries to score goals for his team.", fa: "کاربرد ۳ (واقعیت عمومی): یک مهاجم تلاش می‌کند برای تیمش گل بزند.", origin: "textbook" },
    { en: "The bus leaves at half past four.", fa: "کاربرد ۴ (برنامهٔ آیندهٔ زمان‌بندی‌شده): اتوبوس ساعت چهار و نیم حرکت می‌کند.", origin: "textbook" },
    { en: "Colin likes football. / He is a forward.", fa: "کاربرد ۵ (فعل‌های حالت، افکار و شخصیت).", origin: "textbook" },
    { en: "I usually play football with my friends. / Sometimes she plays piano for us.", fa: "دو مثال بخش نمونهٔ کتاب با قیدهای تکرار usually و sometimes.", origin: "textbook" },
    { en: "I speak / I do not speak / Do I speak?", fa: "الگوی صرف I / you / we / they (مثال تکمیلی)", origin: "supplementary" },
    { en: "he speaks / he does not speak / Does he speak?", fa: "الگوی صرف he / she / it (مثال تکمیلی)", origin: "supplementary" },
    { en: "do -> he does / wash -> she washes / worry -> he worries", fa: "سه الگوی املایی -es و -ies در سوم شخص مفرد (مثال تکمیلی)", origin: "supplementary" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای مورد انتظار این تمرین منطبق نبود. دو سؤال بپرسید: (۱) جمله مثبت است یا منفی/سوالی با do/does؟ (۲) اگر مثبت و فاعل he/she/it است، پایانهٔ فعل s، es یا ies می‌خواهد؟",
  errorTaxonomy: G9_3_1_ERROR_RULES,
  specialCase: G9_3_1_SPECIAL_CASE,
  remediation: G9_3_1_REMEDIATION,
  items: G9_3_1_ITEMS,
  transferItems: G9_3_1_TRANSFER_ITEMS,
  reinforcementItems: G9_3_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۲بخشی: املای سوم شخص مفرد و جملهٔ منفی با قید تکرار",
    instructionsFa:
      "بدون نگاه به کتاب: (۱) با فاعل he/she/it جمله‌ای بنویسید که یک فعل -es/-ies (مثل washes، does، worries) و یک فعل صدادار+y با -s (مثل plays) داشته باشد؛ (۲) یک جملهٔ منفی با do not / does not و یکی از قیدهای تکرار (never تا always) بسازید.",
    prompts: [
      {
        id: "g9-3-1-ret-spell",
        labelFa: "۱. جملهٔ سوم شخص مفرد با -es/-ies و صدادار+y (-s):",
        placeholderEn: "She worries about the test and he plays football.",
        requiredCues: [],
        targetTense: "g9-3-1-spelling-verbs",
      },
      {
        id: "g9-3-1-ret-neg",
        labelFa: "۲. جملهٔ منفی با don't/doesn't و قید تکرار:",
        placeholderEn: "He doesn't usually watch TV at night.",
        requiredCues: [],
        targetTense: "g9-3-1-negative-frequency",
      },
    ],
  },
  completionRule: { minCorrect: 6, minDistinctFormats: 2, requireSpecialCase: true },
};

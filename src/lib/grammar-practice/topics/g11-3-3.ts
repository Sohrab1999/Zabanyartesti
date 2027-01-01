/**
 * بستهٔ کامل مبحث [g11-3-3] پایه یازدهم Vision 2 (نهمین و آخرین مبحث پایه یازدهم: ۹ / ۹ و سومین مبحث درس ۳: ۳ / ۳):
 * «مصدر با to (Infinitive with to)» — برگرفته از src/data/grade-11/grammar.ts (خطوط ۱۱۷۳–۱۴۱۹) و ۱۲ تست واقعی منبع.
 */

import type { GrammarPracticeTopic } from "../types";
import { G11_3_3_REINFORCEMENT_ITEMS, G11_3_3_TRANSFER_ITEMS } from "./g11-3-3-extra-items";
import { G11_3_3_ITEMS } from "./g11-3-3-items";
import { G11_3_3_ERROR_RULES, G11_3_3_REMEDIATION } from "./g11-3-3-rules";
import { G11_3_3_SPECIAL_CASE_MAKE_LET_HELP } from "./g11-3-3-special-case-make-let-help";
import { G11_3_3_SPECIAL_CASE_STOP_PURPOSE } from "./g11-3-3-special-case-stop-purpose";

export const G11_3_3_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-11",
  lessonId: "g11-3-3",
  lessonNumber: 3,
  titleFa: "مصدر با to",
  titleEn: "Infinitive with to",
  prerequisites: [
    { id: "g11-2-3", labelFa: "اسم مصدر (Gerund) برای تقابل مستقیم با مصدر با to در افعال دوحالته و فاعل جمله" },
    { id: "l2-g1", labelFa: "صفات عالی (Superlatives) برای کاربرد ۱۲: the best choice to wear" },
    { id: "l4-g2", labelFa: "افعال ناقص (Modals) برای ساختار هدفِ جمله‌ای so that / in order that + subject + modal" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای خطای مشخص منطبق نبود. این ۴ اصل را مرور کنید: (۱) پس از help + مفعول هر دو صورت V1 و to + V1 درست و پذیرفته‌شده‌اند (helped me repair = helped me to repair)؛ (۲) برای بیان هدف عبارتی مثبت، هر سه شکل in order to، so as to و to پذیرفته می‌شوند، اما پیش از جملهٔ کامل فقط so that / in order that درست است؛ (۳) در نکتهٔ ۷ منبع، معیار اجباری تفاوت معنا روی stop متمرکز است و تفاوت معنایی remember/forget صرفاً نکتهٔ تکمیلی اختیاری است؛ (۴) پایان این جلسه معادل تسلط پایدار نیست و تثبیت واقعی پس از مرور ۳روزه/۱۴روزه ترکیبی با g11-2-3 و پیش از ورود به مجهول پایه دوازدهم (g12-1-1) سنجیده می‌شود.",
  diagnosticItems: [
    {
      id: "g11-3-3-diag-1",
      promptFa: "جمله را با شکل منفیِ مصدرِ داخل پرانتز کامل کن:",
      promptEn: "She promised ___ (not / make) that mistake again.",
      options: [
        "not to make (قید not دقیقاً پیش از علامت مصدری to قرار می‌گیرد)",
        "to not make (قرار دادن not بعد از to)",
        "didn't to make (آوردن فعل کمکی گذشته قبل از to)",
      ],
      correctIndex: 0,
      explanationFa: "طبق نکتهٔ ۱ منبع، برای منفی کردن مصدر با to، قید منفی‌ساز not دقیقاً پیش از to می‌آید ← promised not to make.",
    },
    {
      id: "g11-3-3-diag-2",
      promptFa: "کدام گزینه پس از فعل «made» به معنای «وادار کردن» در حالت معلوم درست است؟",
      promptEn: "The teacher made the students ___ the text twice.",
      options: ["read (فعل سادهٔ V1 بدون to)", "to read (مصدر با to)", "reading (اسم مصدر)"],
      correctIndex: 0,
      explanationFa: "طبق نکتهٔ ۶ منبع، پس از let و make (به معنای مجبور/وادار کردن در حالت معلوم)، شکل سادهٔ فعل بدون to (V1) می‌آید ← made the students read.",
    },
    {
      id: "g11-3-3-diag-3",
      promptFa: "تفاوت معنای دو جملهٔ «He stopped smoking.» و «He stopped to buy a newspaper.» چیست؟",
      promptEn: "Contrast: He stopped smoking. vs He stopped to buy a newspaper.",
      options: [
        "smoking = ترک همیشگی سیگار؛ to buy = ایستادن موقت برای خرید روزنامه",
        "smoking = ایستادن موقت برای سیگار کشیدن؛ to buy = ترک خرید روزنامه",
        "هر دو جمله دقیقاً یک معنا دارند و تفاوتی ندارند",
      ],
      correctIndex: 0,
      explanationFa: "طبق نکتهٔ ۷ منبع، «stop + V-ing» به معنای ترک همیشگی همان کار است، اما «stop + to V1» یعنی توقف موقت به قصد انجام کار دوم.",
    },
  ],
  examples: [
    {
      en: "She decided to learn Spanish carefully. / She decides / has decided to learn Spanish carefully.",
      fa: "او تصمیم گرفت / می‌گیرد / گرفته است اسپانیایی را به دقت یاد بگیرد. (تغییر زمان فقط روی فعل اول)",
      origin: "textbook",
      noteFa: "مثال‌های رسمی خطوط ۱۲۰۵–۱۲۰۷ منبع (کاربرد ۱): فعل دوم پس از to همیشه ثابت و ساده (to learn) می‌ماند.",
    },
    {
      en: "I don't know where to buy a nice shirt.",
      fa: "من نمی‌دانم در کجا یک پیراهن قشنگ بخرم.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۲۱۹ منبع (کاربرد ۲): مصدر با to بلافاصله پس از کلمهٔ پرسشی wh (where to buy).",
    },
    {
      en: "He was very careful to look both ways when he crossed the street.",
      fa: "او خیلی مواظب بود که هنگام عبور از خیابان به هر دو طرف نگاه کند.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۲۳۱ منبع (کاربرد ۳): مصدر با to پس از صفات جدول ۲۷تایی صفحهٔ ۹۷.",
    },
    {
      en: "It was really difficult (for my students) to answer all the questions correctly.",
      fa: "برای دانش‌آموزانم واقعاً سخت بود که به همه سؤال‌ها درست پاسخ دهند.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۲۶۴ منبع (کاربرد ۴): ساختار کلیدی It + be + adj + (for + obj) + to V1.",
    },
    {
      en: "She goes to the library to study her books there.",
      fa: "او برای مطالعه کردن کتاب‌هایش به کتابخانه می‌رود.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۲۸۹ منبع (کاربرد ۶): بیان هدف با مصدر با to (معادل in order to / so as to).",
    },
    {
      en: "That table was too heavy (for him) to move. / Raman doesn't have enough money to buy that bicycle.",
      fa: "آن میز برای او بیش از حد سنگین بود که جابه‌جا کند. / رامان پول کافی برای خرید آن دوچرخه ندارد.",
      origin: "textbook",
      noteFa: "مثال‌های رسمی خطوط ۱۳۰۲ و ۱۳۱۴ منبع (کاربردهای ۷ و ۸): too قبل از صفت (بار منفی) و enough قبل از اسم.",
    },
    {
      en: "They were forced to leave the class quickly.",
      fa: "آن‌ها مجبور شدند که فوراً کلاس را ترک کنند.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۳۳۸ منبع (کاربرد ۱۰): پس از ساختار مجهول همیشه to + V1 می‌آید (پیش‌درآمد g12-1-1).",
    },
    {
      en: "Alfred is always the last student to come to class. / That dress is the best choice to wear at the party.",
      fa: "آلفرد همیشه آخرین نفری است که به کلاس می‌آید. / آن لباس بهترین انتخاب برای پوشیدن در مهمانی است.",
      origin: "textbook",
      noteFa: "مثال‌های رسمی خطوط ۱۳۵۰ و ۱۳۶۲ منبع (کاربردهای ۱۱ و ۱۲): پس از اعداد ترتیبی، the only و صفات عالی.",
    },
    {
      en: "The students promised not to make a lot of mistakes. / I would like to drink a cup of tea.",
      fa: "دانش‌آموزان قول دادند اشتباهات زیادی نکنند. / من میل دارم یک فنجان چای بنوشم.",
      origin: "textbook",
      noteFa: "مثال‌های رسمی خطوط ۱۳۷۵ و ۱۳۹۲ منبع (نکات ۱ و ۳): منفی با not to + V1 و ساختار would like + to V1.",
    },
    {
      en: "Fortunately, my father stopped smoking. / I stopped (for a minute) to buy a newspaper.",
      fa: "خوشبختانه پدرم سیگار کشیدن را ترک کرد. / من یک دقیقه ایستادم تا روزنامه بخرم.",
      origin: "textbook",
      noteFa: "مثال‌های رسمی خطوط ۱۴۱۴–۱۴۱۵ منبع (نکتهٔ ۷): تقابل معنایی کلیدی stop + V-ing در برابر stop + to V1.",
    },
    {
      en: "It is important for students to review their notes.",
      fa: "برای دانش‌آموزان مهم است که یادداشت‌هایشان را مرور کنند.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: تثبیت الگوی It + be + adj + for + object + to + V1.",
    },
    {
      en: "The box is too heavy for him to lift.",
      fa: "جعبه برای او بیش از حد سنگین است که بلندش کند.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: الگوی too + adj + for + object + to + V1 با بار معنایی منفی.",
    },
    {
      en: "She woke up early so that she could catch the bus. = She woke up early in order to catch the bus.",
      fa: "او زود بیدار شد تا بتواند به اتوبوس برسد.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: تبدیل مستقیم هدف جمله‌ای (so that + clause) به هدف عبارتی (in order to + V1).",
    },
    {
      en: "My father didn't let me go out late. / Ali helped me (to) carry the bags.",
      fa: "پدرم به من اجازه نداد دیروقت بیرون بروم. / علی به من کمک کرد کیف‌ها را حمل کنم.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: تمرین نکتهٔ ۶ برای let بدون to و دوجوابی help.",
    },
  ],
  errorTaxonomy: G11_3_3_ERROR_RULES,
  specialCases: [G11_3_3_SPECIAL_CASE_MAKE_LET_HELP, G11_3_3_SPECIAL_CASE_STOP_PURPOSE],
  remediation: G11_3_3_REMEDIATION,
  items: G11_3_3_ITEMS,
  transferItems: G11_3_3_TRANSFER_ITEMS,
  reinforcementItems: G11_3_3_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۳بخشی: منفی not to و هدف، قاعدهٔ make/let/help و تقابل stop یا too/enough",
    instructionsFa:
      "سه جملهٔ تازه بدون نگاه به درسنامه بنویسید (توجه: پایان این جلسه معادل تسلط پایدار نیست و تثبیت واقعی پس از مرور ۳روزه/۱۴روزه ترکیبی با g11-2-3 و پیش از ورود به مجهول پایه دوازدهم g12-1-1 ارزیابی می‌شود): (۱) منفی مصدر «not to + V1» یا ساختار هدف (in order to / so that)؛ (۲) کاربرد let / make / help (با رعایت حذف to در حالت معلوم)؛ (۳) تقابل stop (+ V-ing / to V1) یا ساختار too / enough + to V1.",
    prompts: [
      { id: "g11-3-3-ret-neg-purpose", labelFa: "۱. منفی مصدر (not to + V1) یا بیان هدف (in order to + V1 / so that + Subject + Modal):", placeholderEn: "The students promised not to make mistakes. / She went early so that she could study.", requiredCues: [], targetTense: "g11-3-3-infinitive-neg-purpose" },
      { id: "g11-3-3-ret-make-let-help", labelFa: "۲. کاربرد make / let / help (با رعایت حذف to پس از let و make معلوم):", placeholderEn: "The teacher didn't let the students speak in class.", requiredCues: [], targetTense: "g11-3-3-make-let-help" },
      { id: "g11-3-3-ret-stop-too", labelFa: "۳. تقابل stop (+ V-ing / to V1) یا ساختار too / enough + to V1:", placeholderEn: "I stopped for a minute to buy a newspaper.", requiredCues: [], targetTense: "g11-3-3-stop-contrast" },
    ],
  },
  completionRule: { minCorrect: 6, minDistinctFormats: 3, requireSpecialCase: true },
};

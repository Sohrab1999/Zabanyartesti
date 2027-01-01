/**
 * بستهٔ کامل مبحث [g11-3-2] پایه یازدهم Vision 2 (هشتمین مبحث پایه یازدهم: ۸ / ۹ و دومین مبحث درس ۳: ۲ / ۳):
 * «صفات فاعیلی (-ing) و مفعولی (-ed) + افعال ربطی» — برگرفته از src/data/grade-11/grammar.ts (خطوط ۱۰۷۲–۱۱۷۰) و ۷ تست واقعی منبع.
 */

import type { GrammarPracticeTopic } from "../types";
import { G11_3_2_REINFORCEMENT_ITEMS, G11_3_2_TRANSFER_ITEMS } from "./g11-3-2-extra-items";
import { G11_3_2_ITEMS } from "./g11-3-2-items";
import { G11_3_2_ERROR_RULES, G11_3_2_REMEDIATION } from "./g11-3-2-rules";
import { G11_3_2_SPECIAL_CASE_HUMAN_ING } from "./g11-3-2-special-case-human-ing";
import { G11_3_2_SPECIAL_CASE_LINKING_VERBS } from "./g11-3-2-special-case-linking-verbs";

export const G11_3_2_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-11",
  lessonId: "g11-3-2",
  lessonNumber: 3,
  titleFa: "صفات فاعیلی (-ing) و مفعولی (-ed) + افعال ربطی",
  titleEn: "-ed vs -ing Adjectives & Linking Verbs",
  prerequisites: [
    { id: "l1-g2", labelFa: "جایگاه صفت پیش از اسم و پس از to be، و ساختار تفضیلی/عالی صفات چندبخشی با more/most (l2-g1)" },
    { id: "l4-g3", labelFa: "شناخت قید حالت (-ly) و تفاوت کاربرد آن با صفت در پایه دهم" },
    { id: "g11-2-3", labelFa: "تمایز -ing در نقش اسم مصدر (Gerund) از -ing در نقش صفت فاعیلی" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای خطای مشخص منطبق نبود. این ۴ اصل را مرور کنید: (۱) برای انسان در جملهٔ بدون بافت، هر دو صفت -ed و -ing ممکن است، اما در تمرین‌های ما همیشه سرنخ بافتی روشن وجود دارد (اثرگذار = -ing، اثرپذیر = -ed)؛ (۲) در خطای صرفاً املایی مثل worryed یا exciteing نوع صفت درست اما املا نیازمند اصلاح است؛ (۳) نکتهٔ تکمیلی مرزی: افعالی مانند look/taste در نقش ربطی همیشه صفت می‌گیرند و تنها در کاربرد عملی/ارادی (He looked carefully) قید -ly می‌پذیرند؛ (۴) پایان این جلسه معادل تسلط پایدار نیست و تثبیت واقعی پس از مرور ۳روزه/۱۴روزه و اتصال به g11-3-3 و g12-2-1 سنجیده می‌شود.",
  diagnosticItems: [
    {
      id: "g11-3-2-diag-1",
      promptFa: "جای خالی‌ها را با شکل درست فعل داخل پرانتز کامل کن:",
      promptEn: "The movie was very ___ (bore), so I felt ___ (bore).",
      options: [
        "boring / bored (فیلم عامل کسالت است ← -ing؛ من دچار حس شدم ← -ed)",
        "bored / boring (برعکس‌کردن قطبیت شیء و انسان)",
        "boringly / boredly (آوردن قید -ly پس از افعال ربطی was و felt)",
      ],
      correctIndex: 0,
      explanationFa: "فیلم (غیرانسان) باعث ایجاد حس کسالت می‌شود (boring) و من (انسان) پس از فعل ربطی felt دچار آن حس شده‌ام (bored).",
    },
    {
      id: "g11-3-2-diag-2",
      promptFa: "برای بیان اینکه «معلمم آدم جالب و جذابی است»، کدام جمله درست است؟",
      promptEn: "Which sentence means the teacher causes interest in others?",
      options: [
        "My teacher is a very interesting person.",
        "My teacher is a very interested person.",
        "My teacher is a very interestingly person.",
      ],
      correctIndex: 0,
      explanationFa: "طبق نکتهٔ زبان تخصصی صفحهٔ ۹۵، صفت فاعیلی (-ing) برای انسانِ ایجادکنندهٔ حس نیز به کار می‌رود ← an interesting person.",
    },
    {
      id: "g11-3-2-diag-3",
      promptFa: "پس از فعل ربطی «seemed» در جملهٔ زیر کدام گزینه درست است؟",
      promptEn: "He seemed ___ after the long walk.",
      options: ["tired (صفت بدون -ly پس از فعل ربطی)", "tiredly (قید حالت -ly)", "tiringly (قید حالت -ly)"],
      correctIndex: 0,
      explanationFa: "طبق قانون طلایی صفحهٔ ۹۶، پس از ۱۵ فعل ربطی منبع (از جمله seem) همیشه صفت می‌آید و هرگز قید -ly به کار نمی‌رود.",
    },
  ],
  examples: [
    {
      en: "The children are excited because the cartoon is exciting.",
      fa: "بچه‌ها هیجان‌زده هستند چونکه کارتون هیجان‌انگیز است. (انسان ← -ed / غیرانسان ← -ing)",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۱۱۳ منبع: تقابل مستقیم احساس انسان (excited) و ویژگی شیء (exciting).",
    },
    {
      en: "The students were amused because the lesson was amusing.",
      fa: "دانش‌آموزان سرگرم بودند چونکه درس سرگرم‌کننده بود.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۱۱۴ منبع: حذف e خاموش در amuse → amusing.",
    },
    {
      en: "Our grandma told us an interesting story.",
      fa: "مادربزرگمان برای ما داستان جالبی تعریف کرد.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۱۱۵ منبع: صفت فاعیلی پیش از اسم غیرانسان (interesting story).",
    },
    {
      en: "The computer had confusing instructions that all of us became confused.",
      fa: "کامپیوتر دستورالعمل‌های گیج‌کننده‌ای داشت که همهٔ ما گیج شدیم.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۱۱۶ منبع: ترکیب صفت -ing پیش از اسم و صفت -ed پس از فعل ربطی become.",
    },
    {
      en: "They are very interested in physics because they think physics is interesting.",
      fa: "آن‌ها خیلی به فیزیک علاقه‌مند هستند چون فکر می‌کنند فیزیک جالب است.",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۱۲۸ منبع: نشانهٔ حرف اضافهٔ in پس از صفت مفعولی interested.",
    },
    {
      en: "My brother is an interesting person. All his jokes are really funny.",
      fa: "برادرم شخص جذابی است. تمام شوخی‌های او واقعاً بامزه هستند.",
      origin: "textbook",
      noteFa: "مثال کلیدی خط ۱۱۲۹ منبع (نکتهٔ زبان تخصصی): کاربرد صفت فاعیلی -ing برای انسانِ ایجادکنندهٔ حس.",
    },
    {
      en: "Bahram is a teacher.",
      fa: "بهرام یک معلم است. (عملکرد فعل ربطی شبیه علامت «=» در ریاضی: Bahram = a teacher)",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۱۳۵ منبع: معرفی نقش ربط‌دهندهٔ Linking Verbs.",
    },
    {
      en: "My mother seemed tired after cleaning the rooms.",
      fa: "مادرم بعد از تمیز کردن اتاق‌ها خسته به نظر می‌رسید. (نه seemed tiredly ✗)",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۱۴۰ منبع: قانون طلایی «صفت پس از فعل ربطی seem، نه قید -ly».",
    },
    {
      en: "We got amused by the film because it was really amusing.",
      fa: "ما با فیلم سرگرم شدیم زیرا واقعاً سرگرم‌کننده بود. (نه got amusedly ✗)",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۱۵۸ منبع: فعل ربطی get + صفت مفعولی amused بدون قید -ly.",
    },
    {
      en: "The weather became very cold last week.",
      fa: "هفتهٔ گذشته هوا خیلی سرد شد. (نه became very coldly ✗)",
      origin: "textbook",
      noteFa: "مثال رسمی خط ۱۱۶۰ منبع: فعل ربطی become + صفت cold بدون قید -ly.",
    },
    {
      en: "The news was shocking, and everyone looked shocked.",
      fa: "خبر شوکه‌کننده بود و همه شوکه به نظر می‌رسیدند.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: تقابل هم‌زمان -ing برای خبر و -ed پس از فعل ربطی look برای انسان.",
    },
    {
      en: "He is a boring speaker; all the students got bored.",
      fa: "او سخنران کسل‌کننده‌ای است؛ همهٔ دانش‌آموزان حوصله‌شان سر رفت.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: تقابل انسانِ ایجادکنندهٔ حس (boring) و انسانِ اثرپذیر پس از get (bored).",
    },
    {
      en: "She felt embarrassed when she forgot his name.",
      fa: "وقتی نام او را فراموش کرد احساس خجالت‌زدگی کرد.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: فعل ربطی feel + صفت -ed از جدول ۱۸ فعل.",
    },
    {
      en: "The math problem was confusing, so Ali became confused.",
      fa: "مسئلهٔ ریاضی گیج‌کننده بود، بنابراین علی گیج شد.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: تمرین جفت confuse و فعل ربطی become.",
    },
  ],
  errorTaxonomy: G11_3_2_ERROR_RULES,
  specialCases: [G11_3_2_SPECIAL_CASE_HUMAN_ING, G11_3_2_SPECIAL_CASE_LINKING_VERBS],
  remediation: G11_3_2_REMEDIATION,
  items: G11_3_2_ITEMS,
  transferItems: G11_3_2_TRANSFER_ITEMS,
  reinforcementItems: G11_3_2_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۳بخشی: تقابل -ed/-ing، استثنای انسان با -ing و قانون ۱۵ فعل ربطی",
    instructionsFa:
      "سه جملهٔ تازه بدون نگاه به درسنامه بنویسید (توجه: پایان این جلسه معادل تسلط پایدار نیست و تثبیت واقعی پس از مرور ۳روزه/۱۴روزه و اتصال به g11-3-3 و g12-2-1 ارزیابی می‌شود): (۱) تقابل صفت -ing برای شیء/رویداد و -ed برای احساس انسان؛ (۲) استثنای انسانِ ایجادکنندهٔ حس با صفت -ing؛ (۳) یکی از ۱۵ فعل ربطی (غیر از to be) همراه با صفت بدون قید -ly.",
    prompts: [
      { id: "g11-3-2-ret-contrast", labelFa: "۱. تقابل صفت -ing (شیء/رویداد) و -ed (احساس انسان) از جدول ۱۸ فعل:", placeholderEn: "The children are excited because the cartoon is exciting.", requiredCues: [], targetTense: "g11-3-2-ed-ing-contrast" },
      { id: "g11-3-2-ret-human-ing", labelFa: "۲. استثنای انسانِ اثرگذار با صفت فاعیلی (-ing):", placeholderEn: "My brother is an interesting person.", requiredCues: [], targetTense: "g11-3-2-human-ing" },
      { id: "g11-3-2-ret-linking", labelFa: "۳. کاربرد یکی از افعال ربطی (seem/get/become/feel/look/...) + صفت بدون -ly:", placeholderEn: "My mother seemed tired after cleaning the rooms.", requiredCues: [], targetTense: "g11-3-2-linking-verb" },
    ],
  },
  completionRule: { minCorrect: 6, minDistinctFormats: 3, requireSpecialCase: true },
};

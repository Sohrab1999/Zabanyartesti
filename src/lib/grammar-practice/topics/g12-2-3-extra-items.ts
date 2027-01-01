/**
 * ۲ تمرین تقویتی (`ref-1..2`) و ۲ تمرین انتقالی (`tr-1..2`) برای مبحث [g12-2-3] (`grade-12:g12-2-3`).
 * تقویتی: تثبیت چتر پیوستگی (`Unity`) در پاراگراف Good Boss و منع اطلاعات جدید در Gold.
 * انتقالی: تشخیص Topic Sentence پایانی (الگوی استقرایی خط ۱۶۰۱) و ربط‌دهندهٔ انسجام `In addition` در Tehran.
 */

import type { PracticeItem } from "../types";

export const G12_2_3_REINFORCEMENT_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-2-3-ref-1",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Unity Drill: In the 'Good Boss' paragraph (fairness, leadership, consistency), which sentence is OFF-TOPIC?",
    promptFa: "تقویتی ۱ (چتر پیوستگی / Unity): در پاراگراف ویژگی‌های یک رئیس خوب، کدام جمله نامربوط است و باید حذف شود؟",
    cueHighlight: "سه ویژگی پاراگراف: fairness (عدالت)، leadership (رهبری)، consistency (ثبات)",
    options: [
      "Football is played with eleven players on each team around the world.",
      "If the boss is fair, the workers feel their efforts will be rewarded.",
      "The boss should be an example and a teacher to help workers learn.",
      "Consistency helps workers know what to expect each day.",
    ],
    acceptedAnswers: ["Football is played with eleven players on each team around the world."],
    optionErrorMap: {
      1: "g12-2-3-unity-violation-missed",
      2: "g12-2-3-unity-violation-missed",
      3: "g12-2-3-unity-violation-missed",
    },
    correctReasonFa:
      "جملهٔ اول دربارهٔ فوتبال است و هیچ پیوندی با ویژگی‌های یک رئیس خوب ندارد؛ سه جملهٔ دیگر دقیقاً از جملات پشتیبانِ پاراگراف دوم منبع (خط ۱۶۳۴) هستند.",
    fullSentenceEn: "Remove: Football is played with eleven players on each team around the world.",
  },
  {
    id: "g12-2-3-ref-2",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "No-New-Info Drill: Which sentence breaks the Concluding Sentence rule in the 'Gold' paragraph?",
    promptFa: "تقویتی ۲ (منع اطلاعات جدید در نتیجه‌گیری): کدام جمله برای پایان پاراگراف Gold «نادرست» است چون اطلاعات جدید وارد می‌کند؟",
    cueHighlight: "در پاراگراف Gold فقط زیبایی و کاربرد صنعتی/علمی طلا مطرح شده است، نه الماس!",
    options: [
      "In conclusion, gold is useful and diamonds are also mined in South Africa.",
      "In conclusion, gold is treasured not only for its beauty but also for its utility.",
      "All in all, both beauty and scientific usefulness make gold a prized metal.",
      "Indeed, gold's lasting beauty and industrial value explain why people prize it.",
    ],
    acceptedAnswers: ["In conclusion, gold is useful and diamonds are also mined in South Africa."],
    optionErrorMap: {
      1: "g12-2-3-new-info-in-conclusion",
      2: "g12-2-3-new-info-in-conclusion",
      3: "g12-2-3-new-info-in-conclusion",
    },
    correctReasonFa:
      "گزینهٔ اول موضوع کاملاً جدید «استخراج الماس در آفریقای جنوبی» را وارد نتیجه‌گیری کرده که خلاف قانون مطلق خط ۱۶۱۶ منبع است.",
    fullSentenceEn: "Avoid new info: In conclusion, gold is useful and diamonds are also mined in South Africa.",
  },
];

export const G12_2_3_TRANSFER_ITEMS: readonly PracticeItem[] = [
  {
    id: "g12-2-3-tr-1",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Read this short inductive paragraph: 'Walking daily strengthens the heart. It also lowers daily stress and improves sleep. For all these reasons, daily walking is one of the best habits for a healthy life.' Where is the Topic Sentence?",
    promptFa: "انتقالی ۱ (استثنای خط ۱۶۰۱ منبع — الگوی استقرایی): در این پاراگراف کوتاه، جملهٔ موضوعی (Topic Sentence) در کدام جایگاه آمده است؟",
    cueHighlight: "دو جملهٔ اول جزئیات پشتیبان هستند و جملهٔ پایانی چتر کل پاراگراف را جمع‌بندی می‌کند",
    options: [
      "At the end of the paragraph ('For all these reasons, daily walking is one of the best habits...')",
      "In the first sentence ('Walking daily strengthens the heart.')",
      "In the second sentence ('It also lowers daily stress...')",
      "This paragraph has no Topic Sentence at all.",
    ],
    acceptedAnswers: [
      "At the end of the paragraph ('For all these reasons, daily walking is one of the best habits...')",
    ],
    optionErrorMap: {
      1: "g12-2-3-too-broad-or-detail-as-topic",
      2: "g12-2-3-too-broad-or-detail-as-topic",
      3: "g12-2-3-too-broad-or-detail-as-topic",
    },
    correctReasonFa:
      "مطابق استثنای خط ۱۶۰۱ منبع، هرچند رایج‌ترین مکان Topic Sentence اول پاراگراف است، در الگوی استقرایی می‌تواند در پایان (به‌عنوان نتیجه‌گیریِ پوشش‌دهنده) قرار گیرد.",
    fullSentenceEn: "For all these reasons, daily walking is one of the best habits for a healthy life.",
  },
  {
    id: "g12-2-3-tr-2",
    difficulty: "hard",
    format: "fill-blank",
    origin: "supplementary",
    promptEn: "___, heavy traffic is another reason that I hate to live in Tehran.",
    promptFa: "انتقالی ۲ (ابزار کلمات ربط در Coherence — خط ۱۶۲۷ منبع): برای افزودن دومین دلیل در پاراگراف تهران، کدام ربط‌دهندهٔ افزایشی در آغاز جمله می‌آید؟",
    cueHighlight: "ربط‌دهندهٔ افزایشی پیش از دومین دلیل در پاراگراف تهران ← In addition (یا Moreover / Furthermore)",
    acceptedAnswers: ["In addition", "Moreover", "Furthermore", "Besides", "Also"],
    itemErrorRules: [
      { errorCode: "g12-2-3-coherence-order-error", exactWrong: ["All in all", "In conclusion", "However", "Although"], pattern: /^(?:all\s+in\s+all|in\s+conclusion|however|although)$/i },
    ],
    correctReasonFa:
      "در خط ۱۶۲۷ منبع از «In addition» برای پیوند دادن دلیل اول (آلودگی هوا) به دلیل دوم (ترافیک سنگین) استفاده شده است؛ معادل‌های Moreover / Furthermore نیز پذیرفته می‌شوند.",
    fullSentenceEn: "In addition, heavy traffic is another reason that I hate to live in Tehran.",
  },
];

/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۱ برای مبحث [g12-2-3] (`grade-12:g12-2-3`):
 * جایگاه متغیر جملهٔ موضوعی (`Topic Sentence`: اول / وسط / آخر — خط ۱۶۰۱)،
 * تمایز `Topic Sentence` از `Thesis Statement` (خط ۱۶۲۱) و ممنوعیت مطلق اطلاعات جدید در `Concluding Sentence` (خط ۱۶۱۶).
 */

import type { SpecialCaseModule } from "../module-types";

export const G12_2_3_SPECIAL_CASE_TOPIC_POS_THESIS: SpecialCaseModule = {
  id: "g12-2-3-sc-topic-pos-thesis",
  titleFa: "مورد ویژه ۱: جایگاه متغیر Topic Sentence، تفاوت Thesis Statement و منع اطلاعات جدید در پایان",
  sourceRefFa: "کتاب جامع Vision Three — نگارش درس ۲ و ۳ (`grammar.ts` خطوط ۱۶۰۱–۱۶۲۲)",
  generalRuleFa:
    "در الگوی متداول پاراگراف‌نویسی، جملهٔ موضوعی (Topic Sentence) اولین جملهٔ پاراگراف است و جملهٔ پایانی (Concluding Sentence) همان ایده را جمع‌بندی می‌کند.",
  specialConditionFa:
    "سه نکتهٔ دقیق و پرتکرار منبع: (۱) گرچه بهترین و رایج‌ترین مکان Topic Sentence آغاز پاراگراف است، در برخی متن‌ها می‌تواند در وسط (به‌عنوان پیوند دو بخش) یا در پایان (به‌عنوان نتیجه‌گیری استقرایی) قرار گیرد؛ (۲) Topic Sentence ایدهٔ اصلیِ یک «پاراگراف» است، اما Thesis Statement جملهٔ پایان مقدمه در یک «مقالهٔ پنج‌پاراگرافی» است؛ (۳) آوردن هرگونه اطلاعات، دلیل یا مثال جدید در Concluding Sentence مطلقاً ممنوع است.",
  generalLabelFa: "الگوی رایج پاراگراف تک‌بندی",
  specialLabelFa: "جایگاه متغیر Topic | Thesis در مقالهٔ ۵پاراگرافی | ممنوعیت اطلاعات جدید در پایان",
  comparisons: [
    {
      generalEn: "Gold, a precious metal, is prized for two important features. [Start]",
      specialEn: "First it resists corrosion, and second it serves science; thus, gold is prized for two features. [End]",
      noteFa: "خط ۱۶۰۱ منبع: Topic Sentence معمولاً اول می‌آید، اما گاهی در وسط (پیوند) یا پایان (جمع‌بندی استقرایی) ظاهر می‌شود.",
      origin: "supplementary",
    },
    {
      generalEn: "Topic Sentence -> main idea of ONE single paragraph (e.g. Good Boss).",
      specialEn: "Thesis Statement -> last sentence of the introduction in a 5-paragraph essay.",
      noteFa: "خط ۱۶۲۱ منبع: در مقالهٔ چندپاراگرافی، هر بخشِ Thesis Statement یک پاراگراف بدنهٔ جداگانه می‌سازد.",
      origin: "textbook",
    },
    {
      generalEn: "All in all, air pollution, heavy traffic and high cost of living are the reasons...",
      specialEn: "NOT: In conclusion, Tehran also has many old museums and delicious traditional restaurants.",
      noteFa: "خط ۱۶۱۶ منبع: جملهٔ نتیجه‌گیری فقط نکات گفته‌شده را جمع‌بندی می‌کند و آوردن اطلاعات تازه در آن ممنوع است.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g12-2-3-sc1-diag",
    format: "mcq",
    difficulty: "medium",
    origin: "supplementary",
    promptFa: "کدام گزاره مطابق درسنامهٔ رسمی کتاب (خطوط ۱۶۰۱ تا ۱۶۲۱) کاملاً «درست» است؟",
    promptEn: "Which statement is accurate according to the textbook paragraph-writing rules?",
    cueHighlight: "به جایگاه مجاز Topic Sentence و ممنوعیت اطلاعات جدید در Concluding Sentence توجه کنید",
    options: [
      "The most common place for a Topic Sentence is the start, though it may also appear in the middle or at the end.",
      "A Topic Sentence can ONLY appear as the first sentence and never in the middle or end.",
      "A Concluding Sentence should always introduce at least one brand-new reason to impress the reader.",
      "A Thesis Statement is the closing sentence of a single short paragraph.",
    ],
    acceptedAnswers: [
      "The most common place for a Topic Sentence is the start, though it may also appear in the middle or at the end.",
    ],
    optionErrorMap: {
      1: "g12-2-3-too-broad-or-detail-as-topic",
      2: "g12-2-3-new-info-in-conclusion",
      3: "g12-2-3-too-broad-or-detail-as-topic",
    },
    correctReasonFa:
      "طبق خط ۱۶۰۱ منبع، متداول‌ترین مکان Topic Sentence اول پاراگراف است ولی می‌تواند وسط (پیوند) یا آخر (نتیجه‌گیری) نیز بیاید؛ در مقابل آوردن اطلاعات جدید در نتیجه‌گیری ممنوع است.",
    fullSentenceEn:
      "The most common place for a Topic Sentence is the start, though it may also appear in the middle or at the end.",
  },
  focusedHintFa:
    "سه قاعدهٔ قطعی: (۱) Topic Sentence: معمولاً اول، گاهی وسط یا آخر؛ (۲) Thesis Statement: پایان مقدمهٔ مقالهٔ پنج‌پاراگرافی؛ (۳) Concluding Sentence: جمع‌بندیِ صرف بدون حتی یک اطلاعات جدید.",
  consolidationItems: [
    {
      id: "g12-2-3-sc1-c1",
      format: "mcq",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۱ (تفاوت Topic Sentence و Thesis Statement — خط ۱۶۲۱ منبع):",
      promptEn: "Where does a 'Thesis Statement' appear in a five-paragraph academic essay?",
      cueHighlight: "جملهٔ معرفی‌کنندهٔ تمام پاراگراف‌های بدنه در مقالهٔ پنج‌پاراگرافی",
      options: [
        "At the end of the introductory paragraph",
        "As the very last sentence of the final conclusion",
        "Inside the second supporting example only",
        "Before the indentation of every single sentence",
      ],
      acceptedAnswers: ["At the end of the introductory paragraph"],
      optionErrorMap: {
        1: "g12-2-3-coherence-order-error",
        2: "g12-2-3-too-broad-or-detail-as-topic",
        3: "g12-2-3-coherence-order-error",
      },
      correctReasonFa:
        "مطابق خط ۱۶۲۱ منبع، Thesis Statement در پایان پاراگراف مقدمهٔ مقالات پنج‌پاراگرافی می‌آید و کل موضوعات پاراگراف‌های بعدی را مشخص می‌کند.",
      fullSentenceEn: "A Thesis Statement appears at the end of the introductory paragraph.",
    },
    {
      id: "g12-2-3-sc1-c2",
      format: "mcq",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۲ (قانون منع اطلاعات جدید در Concluding Sentence برای پاراگراف Good Boss):",
      promptEn: "Choose the valid Concluding Sentence for the 'Good Boss' paragraph (fairness, leadership, consistency):",
      cueHighlight: "بازگویی همان سه ویژگی بدون افزودن موضوع تازه مانند حقوق یا تعطیلات",
      options: [
        "Indeed, I would hire a boss with these characteristics for myself.",
        "In conclusion, a good boss should also pay high salaries and give long summer holidays.",
        "For example, workers often enjoy free coffee in modern office buildings.",
        "First of all, fairness is the most important quality in a good boss.",
      ],
      acceptedAnswers: ["Indeed, I would hire a boss with these characteristics for myself."],
      optionErrorMap: {
        1: "g12-2-3-new-info-in-conclusion",
        2: "g12-2-3-unity-violation-missed",
        3: "g12-2-3-coherence-order-error",
      },
      correctReasonFa:
        "گزینهٔ اول دقیقاً جملهٔ پایانیِ پاراگراف دوم منبع (خط ۱۶۳۴) است که با «these characteristics» همان سه ویژگی را بدون اطلاعات جدید جمع‌بندی می‌کند.",
      fullSentenceEn: "Indeed, I would hire a boss with these characteristics for myself.",
    },
    {
      id: "g12-2-3-sc1-c3",
      format: "fill-blank",
      difficulty: "hard",
      origin: "supplementary",
      promptFa: "تثبیت ۳ (واژگان کلیدی منبع — نام انگلیسی جمله‌ای که ایدهٔ اصلی مقالهٔ ۵پاراگرافی را در پایان مقدمه می‌آورد):",
      promptEn: "In a five-paragraph essay, the sentence at the end of the introduction that previews all body paragraphs is called a ___ Statement.",
      cueHighlight: "اصطلاح خط ۱۶۲۱ منبع: ___ Statement",
      acceptedAnswers: ["Thesis", "thesis"],
      itemErrorRules: [
        { errorCode: "g12-2-3-too-broad-or-detail-as-topic", exactWrong: ["Topic", "Supporting", "Concluding"], pattern: /^(?:topic|supporting|concluding)$/i },
      ],
      correctReasonFa: "در خط ۱۶۲۱ منبع تصریح شده این جمله در مقالات پنج‌پاراگرافی «Thesis Statement» نامیده می‌شود.",
      fullSentenceEn: "In a five-paragraph essay, the sentence at the end of the introduction is called a Thesis Statement.",
    },
  ],
};

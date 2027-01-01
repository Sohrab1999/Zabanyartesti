/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث `[g7-7-2]` (صفحه ۹۶ جزوه، خطوط ۷۸۶ و ۷۹۲):
 * تلفظ عدد صفر به‌صورت O در شماره تلفن و ترتیب کاملاً معکوس آدرس انگلیسی نسبت به فارسی.
 */

import type { SpecialCaseModule } from "../types";

export const G7_7_2_SPECIAL_CASE: SpecialCaseModule = {
  id: "g7-7-2-sc-zero-as-o-and-reversed-address",
  titleFa: "مورد ویژه: تلفظ صفر به‌شکل O در شماره تلفن و ترتیب معکوس آدرس انگلیسی",
  sourceRefFa: "کتاب پایه هفتم (Prospect 1 — درس ۷، صفحه ۹۶: خواندن شماره تلفن و آدرس دادن)",
  generalRuleFa:
    "در شمارش معمولی عدد صفر را zero می‌خوانیم و در فارسی آدرس را از کل (شهر/محله) به جزء (شماره پلاک) می‌نویسیم.",
  specialConditionFa:
    "در شماره تلفن انگلیسی هر رقم جداگانه خوانده می‌شود و طبق کتاب درسی به جای zero حرف O («اُ») می‌آید؛ در آدرس انگلیسی نیز ترتیب دقیقاً برعکس فارسی است و از کوچک‌ترین واحد (پلاک) به نام خیابان + Street و سپس محله یا شهر می‌رسیم.",
  generalLabelFa: "قاعدهٔ عمومی (شمارش عادی و ترتیب فارسی):",
  specialLabelFa: "شماره تلفن با O و ترتیب آدرس انگلیسی:",
  comparisons: [
    {
      generalEn: "Ordinary counting: 0 = zero / 65 = sixty-five",
      specialEn: "6503 -> six - five - O - three",
      noteFa: "در شماره تلفن ۶۵۰۳ نه دو رقم را با هم می‌خوانیم (sixty-five) و نه برای صفر از zero استفاده می‌کنیم؛ صفر به O تبدیل می‌شود.",
      origin: "textbook",
    },
    {
      generalEn: "Persian order: Manzarieh, Shahid Hakim Street, 15",
      specialEn: "15 Shahid Hakim Street, Manzarieh.",
      noteFa: "آدرس انگلیسی دقیقاً معکوس فارسی است: ابتدا پلاک ۱۵، سپس نام خیابان + Street و در پایان محله یا شهر.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g7-7-2-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "How do you read the phone number 309-5012 in English?",
    promptFa: "خوانش تلفنی انگلیسی شمارهٔ 309-5012 کدام گزینه است؟",
    cueHighlight: "ارقام تک‌به‌تک خوانده می‌شوند و هر دو صفر به O تبدیل می‌شوند",
    options: [
      "three – O – nine – five – O – one – two",
      "thirty-nine – fifty – twelve",
      "three hundred nine – fifty – twelve",
      "three – zero – ninety – five – O – twelve",
    ],
    acceptedAnswers: ["three – O – nine – five – O – one – two"],
    optionErrorMap: {
      1: "g7-7-2-reading-phone-as-multi-digit",
      2: "g7-7-2-reading-phone-as-multi-digit",
      3: "g7-7-2-reading-phone-as-multi-digit",
    },
    correctReasonFa: "تمام ۷ رقم باید یک‌به‌یک خوانده شوند و هر دو صفر به‌شکل O بیان شوند: three – O – nine – five – O – one – two.",
    fullSentenceEn: "three – O – nine – five – O – one – two",
  },
  focusedHintFa:
    "در شماره تلفن هر رقم را جداگانه بخوانید (3, 0, 9, 5, 0, 1, 2) و هر صفر را به حرف O تبدیل کنید؛ در آدرس انگلیسی نیز ابتدا پلاک، سپس نام خیابان + Street و در پایان محله یا شهر می‌آید.",
  consolidationItems: [
    {
      id: "g7-7-2-sc1-c1",
      difficulty: "medium",
      format: "word-order",
      origin: "supplementary",
      promptEn: "Order the parts to write the English address (Tehran / 12 / Ferdowsi Street):",
      promptFa: "بخش‌های آدرس «تهران، خیابان فردوسی، پلاک ۱۲» را به ترتیب درست انگلیسی بچینید:",
      cueHighlight: "ترتیب انگلیسی: پلاک (12) ← نام خیابان + Street (Ferdowsi Street,) ← شهر (Tehran.)",
      wordBank: ["Tehran.", "Street,", "Ferdowsi", "12"],
      acceptedAnswers: ["12 Ferdowsi Street, Tehran.", "12 Ferdowsi Street, Tehran"],
      itemErrorRules: [
        {
          errorCode: "g7-7-2-street-before-name",
          pattern: /\bstreet,?\s+ferdowsi\b/i,
        },
        {
          errorCode: "g7-7-2-persian-address-order",
          pattern: /^tehran|\b12\.?$/i,
        },
      ],
      correctReasonFa: "در آدرس انگلیسی کوچک‌ترین واحد (پلاک ۱۲) اول می‌آید و شهر (Tehran.) در پایان قرار می‌گیرد: 12 Ferdowsi Street, Tehran.",
      fullSentenceEn: "12 Ferdowsi Street, Tehran.",
    },
    {
      id: "g7-7-2-sc1-c2",
      difficulty: "hard",
      format: "fill-blank",
      origin: "textbook",
      promptEn: "6503 (phone reading) -> ___",
      promptFa: "چهار رقم نخست شماره تلفن کتاب درسی (6503) را به صورت تک‌رقمی و با O برای صفر به حروف بنویسید:",
      cueHighlight: "چهار رقم جدا از هم: 6 (six) · 5 (five) · 0 (O) · 3 (three)",
      acceptedAnswers: [
        "six five O three",
        "six - five - O - three",
        "six five oh three",
        "six - five - oh - three",
        "six five zero three",
        "six - five - zero - three",
      ],
      itemErrorRules: [
        {
          errorCode: "g7-7-2-reading-phone-as-multi-digit",
          exactWrong: ["sixty-five O three", "sixty five O three", "sixty-five zero three", "sixty five zero three", "sixty-five oh three"],
          pattern: /\b(?:sixty|fifteen|thirteen|thirty|fifty)\b/i,
        },
      ],
      correctReasonFa: "ارقام 6503 را تک‌به‌تک و بدون ترکیب ده‌گان می‌خوانیم و صفر را O می‌گوییم: six five O three.",
      fullSentenceEn: "six – five – O – three",
    },
  ],
};

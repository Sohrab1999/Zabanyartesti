/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [g8-3-2] (صفحهٔ ۳۴ کتاب):
 * تقابل مستقیم can + فعل ساده در برابر be + good at + Verb-ing و حذف e پایانی در take -> taking.
 */

import type { SpecialCaseModule } from "../types";

export const G8_3_2_SPECIAL_CASE: SpecialCaseModule = {
  id: "g8-3-2-sc-can-vs-good-at-conversion",
  titleFa: "مورد ویژه: تبدیل دوطرفهٔ can و good at + حذف e پایانی در taking",
  sourceRefFa: "کتاب پایه هشتم (Prospect 2 — درس ۳، صفحهٔ ۳۴: مثال‌های روش الف و روش ب)",
  generalRuleFa:
    "برای بیان توانایی دو فرمول هم‌معنا داریم: روش الف (فاعل + am/is/are + good at + Verb-ing) و روش ب (فاعل + can + فعل ساده).",
  specialConditionFa:
    "شرط ویژهٔ تبدیل و املا: (۱) در تبدیل جملهٔ can به good at هم فعل to be اضافه می‌شود و هم فعل به شکل -ing درمی‌آید (و برعکس، در تبدیل به can باید be good at و -ing را حذف کنید)؛ (۲) در فعل‌هایی که به e بی‌صدا ختم می‌شوند (مانند take)، پیش از افزودن ing حرف e حذف می‌شود (taking، نه takeing).",
  generalLabelFa: "ساختار ساده با can (بدون to، -s و -ing):",
  specialLabelFa: "تبدیل به good at (با be، حرف اضافهٔ at و حذف e پایانی در taking):",
  comparisons: [
    {
      generalEn: "I can draw.",
      specialEn: "I am good at drawing.",
      noteFa: "در صفحهٔ ۳۴ کتاب: draw بعد از can ساده می‌آید، اما بعد از good at به‌صورت drawing نوشته می‌شود.",
      origin: "textbook",
    },
    {
      generalEn: "He can take photos.",
      specialEn: "He is good at taking photos.",
      noteFa: "دقت کنید: پس از can هیچ -s یا -ing نمی‌آید (take)؛ اما در good at taking هم is اضافه شده و هم e پایانی take حذف شده است.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g8-3-2-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Convert to the 'can' structure: He is good at taking photos. -> ___",
    promptFa: "اگر جملهٔ «He is good at taking photos.» را به روش ب (با can) بازنویسی کنیم، کدام صورت درست است؟",
    cueHighlight: "is good at و پسوند -ing حذف می‌شوند و پس از can فقط فعل ساده می‌آید",
    options: [
      "He can take photos.",
      "He can taking photos.",
      "He can takes photos.",
      "He can to take photos.",
    ],
    acceptedAnswers: ["He can take photos."],
    optionErrorMap: {
      1: "g8-3-2-ing-or-to-or-s-after-can",
      2: "g8-3-2-ing-or-to-or-s-after-can",
      3: "g8-3-2-ing-or-to-or-s-after-can",
    },
    correctReasonFa: "با حذف is good at و جایگزینی can، فعل باید ساده شود: He can take photos.",
    fullSentenceEn: "He can take photos.",
  },
  focusedHintFa:
    "یادآوری: بعد از can همیشه فعل ساده می‌آید (Sara can play)؛ اما در روش الف هر سه جزء لازم است: is + good at + Verb-ing (Sara is good at playing).",
  consolidationItems: [
    {
      id: "g8-3-2-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Sara can ___ (play) tennis.",
      promptFa: "تثبیت ۱ (روش ب): شکل درست فعل play را پس از can بنویسید:",
      cueHighlight: "پس از فعل کمکی can شکل سادهٔ فعل (بدون -s، -ing و to) می‌آید",
      acceptedAnswers: ["play"],
      itemErrorRules: [
        {
          errorCode: "g8-3-2-ing-or-to-or-s-after-can",
          exactWrong: ["playing", "plays", "to play"],
          pattern: /^(?:playing|plays|to\s+play)$/i,
        },
      ],
      correctReasonFa: "بعد از can حتی برای فاعل مفرد (Sara) نیز فقط شکل سادهٔ فعل یعنی play می‌آید.",
      fullSentenceEn: "Sara can play tennis.",
    },
    {
      id: "g8-3-2-sc1-c2",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Sara is good ___ (play) tennis. (Write preposition + Verb-ing)",
      promptFa: "تثبیت ۲ (روش الف هم‌معنی): حرف اضافه و شکل درست فعل را پس از good بنویسید (دو واژه):",
      cueHighlight: "ساختار ثابت: good + at + Verb-ing (مراقب تلهٔ good in و فعل ساده باشید)",
      acceptedAnswers: ["at playing"],
      itemErrorRules: [
        {
          errorCode: "g8-3-2-wrong-preposition-after-good",
          exactWrong: ["in playing", "on playing", "in play", "playing"],
          pattern: /^(?:in|on)\s+[a-z]+(?:ing)?$|^playing$/i,
        },
        {
          errorCode: "g8-3-2-base-verb-after-good-at",
          exactWrong: ["at play", "at to play", "play", "to play"],
          pattern: /^at\s+(?:to\s+)?play$/i,
        },
      ],
      correctReasonFa: "پس از good برای بیان توانایی حتماً حرف اضافهٔ at و پس از آن فعلِ ingدار می‌آید: at playing.",
      fullSentenceEn: "Sara is good at playing tennis.",
    },
  ],
};

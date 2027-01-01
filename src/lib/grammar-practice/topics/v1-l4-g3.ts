/**
 * بستهٔ کامل مبحث [l4-g3] پایه دهم Vision 1 (مبحث یازدهم و پایانی پایه دهم):
 * «قیدهای حالت (Adverbs of Manner)»
 * برگرفته از src/data/vision-one/grammar.ts (خطوط ۳۹۶–۴۳۵) و هر ۴ تست درس ۴ (خطوط ۸۱–۸۴، بدون تغییر منابع).
 */

import type { GrammarPracticeTopic } from "../types";
import { V1_L4_G3_REINFORCEMENT_ITEMS, V1_L4_G3_TRANSFER_ITEMS } from "./v1-l4-g3-extra-items";
import { V1_L4_G3_ITEMS } from "./v1-l4-g3-items";
import { V1_L4_G3_ERROR_RULES, V1_L4_G3_REMEDIATION } from "./v1-l4-g3-rules";
import { V1_L4_G3_SPECIAL_CASES } from "./v1-l4-g3-special-cases";

export const V1_L4_G3_TOPIC: GrammarPracticeTopic = {
  bookId: "vision-one",
  lessonId: "l4-g3",
  lessonNumber: 4,
  titleFa: "قیدهای حالت",
  titleEn: "Adverbs of Manner",
  prerequisites: [
    { id: "l2-g1", labelFa: "شناخت صفت و تفاوت آن با قید (درس ۲ پایه دهم)" },
    { id: "r1", labelFa: "ترتیب استاندارد اجزای جمله (مرور پایه ۷ تا ۹)" },
  ],
  ambiguousFallbackFa:
    "پاسخ شما با الگوهای خطای مشخص منطبق نبود. لطفاً این ۳ پرسش کلیدی را بررسی کنید: (۱) فعل جمله کنشی است یا ربطی (be / seem / look / taste / smell)؟ (۲) قید باقاعده است یا بی‌قاعده (well / fast / hard / late)؟ (۳) آیا قید بین فعل و مفعول نیفتاده است؟",
  diagnosticItems: [
    {
      id: "v1-l4-g3-diag-1",
      promptFa: "در جفت جملهٔ «Reza is a hard worker. He works ___.» کدام گزینه درست است: hard یا hardly؟",
      promptEn: "Reza is a hard worker. He works ___.",
      options: [
        "hard (چون hard قید بی‌قاعده به معنای «به‌سختی» است، اما hardly یعنی «به‌ندرت»)",
        "hardly (چون هر قید حالتی در انگلیسی حتماً باید با -ly ساخته شود)",
        "هر دو گزینه دقیقاً یک معنی دارند و قابل جایگزینی‌اند",
      ],
      correctIndex: 0,
      explanationFa:
        "برگرفته از مثال خط ۴۳۲ و نکتهٔ خط ۴۲۷ کتاب: hard هم صفت و هم قید بی‌قاعده («به‌سختی») است، اما hardly قید تکرار منفی‌ساز به معنای «به‌ندرت» است.",
    },
    {
      id: "v1-l4-g3-diag-2",
      promptFa: "کدام جمله از نظر جایگاه قید حالت نادرست است؟",
      promptEn: "Choose the INCORRECT adverb placement:",
      options: [
        "They helped generously poor people.",
        "They generously helped poor people.",
        "They helped poor people generously.",
      ],
      correctIndex: 0,
      explanationFa:
        "طبق نکتهٔ خط ۴۲۲ کتاب، قید حالت هرگز میان فعل (helped) و مفعول (poor people) قرار نمی‌گیرد؛ دو جایگاه دیگر درست‌اند.",
    },
  ],
  examples: [
    {
      en: "Reza is a hard worker. He works hard.",
      fa: "رضا کارگر سخت‌کوشی است. او به سختی کار می‌کند.",
      origin: "textbook",
      noteFa: "مثال رسمی کتاب (خط ۴۳۲): کاربرد صفتی (hard worker) و قید بی‌قاعدهٔ (works hard) در کنار هم.",
    },
    {
      en: "The people of the town generously helped poor people.",
      fa: "مردم شهر با سخاوت به افراد نیازمند کمک کردند.",
      origin: "textbook",
      noteFa: "مثال رسمی نکتهٔ جایگاه قید (خط ۴۲۲): قید پیش از فعل اصلی آمده و بین فعل و مفعول قرار نگرفته است.",
    },
    {
      en: "He could hardly walk.",
      fa: "او به زحمت / به ندرت می‌توانست راه برود.",
      origin: "textbook",
      noteFa: "مثال رسمی نکتهٔ کنکوری (خط ۴۲۷): hardly قید تکرار منفی‌ساز است و با قید حالتِ hard تفاوت معنایی دارد.",
    },
    {
      en: "She speaks English well.",
      fa: "او به خوبی انگلیسی صحبت می‌کند.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: قید بی‌قاعدهٔ well (متناظر با good) پس از «فعل + مفعول».",
    },
    {
      en: "He answered the question politely.",
      fa: "او مودبانه به پرسش پاسخ داد.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: قید باقاعدهٔ politely پس از «فعل + مفعول».",
    },
    {
      en: "The food smells delicious.",
      fa: "غذا بوی خوشمزه‌ای می‌دهد.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: پس از فعل ربطی/حسی smells صفت delicious می‌آید نه قید deliciously.",
    },
    {
      en: "Our new neighbor is very friendly.",
      fa: "همسایهٔ جدید ما بسیار خون‌گرم و صمیمی است.",
      origin: "supplementary",
      noteFa: "مثال تکمیلی: واژهٔ friendly (اسم + ly) صفت است و پس از فعل ربطی is به کار می‌رود.",
    },
  ],
  errorTaxonomy: V1_L4_G3_ERROR_RULES,
  specialCases: V1_L4_G3_SPECIAL_CASES,
  remediation: V1_L4_G3_REMEDIATION,
  items: V1_L4_G3_ITEMS,
  transferItems: V1_L4_G3_TRANSFER_ITEMS,
  reinforcementItems: V1_L4_G3_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی شخصی: ۲ جملهٔ تازه (قید حالت بی‌قاعده + فعل ربطی با صفت)",
    instructionsFa:
      "دو جملهٔ تازه از خودتان بنویسید: (۱) یک جمله با قید حالت بی‌قاعده (well / fast / hard / late) در کنار فعل کنشی بدون شکستن «فعل + مفعول»، و (۲) یک جمله با فعل ربطی (looks / smells / tastes / seems / feels) + صفت.",
    prompts: [
      {
        id: "l4g3-ret-irregular",
        labelFa: "جملهٔ ۱ — جمله با قید حالت بی‌قاعده (well / fast / hard / late):",
        placeholderEn: "My sister speaks English well.",
        requiredCues: [],
        targetTense: "adverbs-irregular-manner",
      },
      {
        id: "l4g3-ret-linking",
        labelFa: "جملهٔ ۲ — جمله با فعل ربطی (looks / smells / tastes / seems) + صفت:",
        placeholderEn: "The soup smells delicious today.",
        requiredCues: [],
        targetTense: "adverbs-linking-adjective",
      },
    ],
  },
  completionRule: {
    minCorrect: 5,
    minDistinctFormats: 3,
    requireSpecialCase: true,
  },
};

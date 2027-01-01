/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [colloc-g-3]:
 * تفاوت to به‌عنوان حرف اضافهٔ ثابت (+ V-ing) در برابر to به‌عنوان نشانهٔ مصدر (+ V1)،
 * و تشخیص شکل صحیح فعل پس از حرف اضافه (interested in learning).
 */

import type { SpecialCaseModule } from "../types";

export const COLLOC_G_3_SPECIAL_CASE: SpecialCaseModule = {
  id: "colloc-g-3-sc-prep-vs-infinitive-to",
  titleFa: "مورد ویژه: to حرف اضافه‌ای (+ V-ing) در برابر to مصدری (+ V1)",
  sourceRefFa: "بستهٔ سنتزشدهٔ کالوکیشن‌ها (استنباط آموزشی تکمیلی برای جلوگیری از خطای تعمیم)",
  generalRuleFa:
    "پس از افعال مصدری (مثل want یا decide)، واژهٔ to نشانهٔ مصدر است و بعد از آن فعل ساده (V1) می‌آید؛ اما پس از حروف اضافه (in, on, of, for)، فعل باید V-ing بگیرد.",
  specialConditionFa:
    "شرط ویژه (تکمیلی): در عبارت‌هایی که خود حرف اضافهٔ ثابتشان to است (مثل look forward to یا have access to)، واژهٔ to یک حرف اضافه است نه نشانهٔ مصدر؛ پس اگر بعد از آن فعل بیاید باز هم V-ing می‌گیرد.",
  generalLabelFa: "to به‌عنوان نشانهٔ مصدر (+ V1):",
  specialLabelFa: "حرف اضافهٔ ثابت (+ V-ing):",
  comparisons: [
    {
      generalEn: "He wants to learn new idioms.",
      specialEn: "He is interested in learning new idioms.",
      noteFa: "در جملهٔ اول to نشانهٔ مصدر است (learn)؛ در جملهٔ دوم in حرف اضافه است (learning).",
      origin: "supplementary",
    },
    {
      generalEn: "NOT He is interested in learn idioms.",
      specialEn: "She is looking forward to seeing her friends.",
      noteFa: "در عبارت look forward to، چون to حرف اضافهٔ ثابت است، بعد از آن V-ing می‌آید (seeing).",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "colloc-g-3-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Which sentence uses BOTH the fixed preposition AND the verb form correctly?",
    promptFa: "کدام جمله هم حرف اضافهٔ interested و هم شکل فعل بعد از آن را درست به کار برده است؟",
    cueHighlight: "interested + in + V-ing",
    options: [
      "He is interested in learning idioms.",
      "He is interested in learn idioms.",
      "He is interested to learning idioms.",
      "He is interested in to learn idioms.",
    ],
    acceptedAnswers: ["He is interested in learning idioms."],
    optionErrorMap: {
      1: "colloc-g-3-to-inf-after-prep",
      2: "colloc-g-3-to-from-persian-transfer",
      3: "colloc-g-3-to-inf-after-prep",
    },
    correctReasonFa: "interested با حرف اضافهٔ ثابت in می‌آید و پس از حرف اضافه فعل باید به‌صورت V-ing (learning) بیاید.",
    fullSentenceEn: "He is interested in learning idioms.",
  },
  focusedHintFa:
    "تست سریع: (۱) حرف اضافهٔ ثابت را پیدا کن (interested → in، look forward → to). (۲) اگر بعد از حرف اضافه فعل آمد، حتماً به آن -ing بده!",
  consolidationItems: [
    {
      id: "colloc-g-3-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Your health depends ___ ___ (eat) a balanced diet.",
      promptFa: "تثبیت ۱: حرف اضافهٔ ثابت depend و شکل درست فعل eat را بنویسید (مثل on eating یا on, eating):",
      cueHighlight: "depend + on + V-ing",
      acceptedAnswers: ["on eating", "on, eating"],
      itemErrorRules: [
        { errorCode: "colloc-g-3-to-from-persian-transfer", pattern: /^to\b/i },
        { errorCode: "colloc-g-3-to-inf-after-prep", pattern: /\b(?:eat|to\s+eat)\s*$/i },
      ],
      correctReasonFa: "depend با حرف اضافهٔ ثابت on می‌آید و پس از آن فعل به‌صورت eating (V-ing) به کار می‌رود.",
      fullSentenceEn: "Your health depends on eating a balanced diet.",
    },
    {
      id: "colloc-g-3-sc1-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "She is looking forward ___ ___ (see) her parents next week.",
      promptFa: "تثبیت ۲: حرف اضافهٔ ثابت look forward و شکل درست فعل see را بنویسید (مثل to seeing یا to, seeing):",
      cueHighlight: "look forward + to (حرف اضافه) + V-ing",
      acceptedAnswers: ["to seeing", "to, seeing"],
      itemErrorRules: [
        { errorCode: "colloc-g-3-to-inf-after-prep", pattern: /\bsee\s*$/i },
      ],
      correctReasonFa: "در look forward to، واژهٔ to حرف اضافه است؛ بنابراین فعل بعدی باید V-ing (seeing) باشد.",
      fullSentenceEn: "She is looking forward to seeing her parents next week.",
    },
  ],
};

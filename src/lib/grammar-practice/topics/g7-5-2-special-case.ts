/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث `[g7-5-2]` (صفحهٔ ۸۲ جزوه):
 * افزودن -s/-es برای سوم شخص مفرد (مانند teach -> teaches) و افتادن -s/-es پس از does / doesn't.
 */

import type { SpecialCaseModule } from "../types";

export const G7_5_2_SPECIAL_CASE: SpecialCaseModule = {
  id: "g7-5-2-sc-third-person-es-and-does",
  titleFa: "مورد ویژه: پسوند -s/-es سوم شخص مفرد و افتادن آن با does / doesn't",
  sourceRefFa: "کتاب پایه هفتم (Prospect 1 — درس ۵، صفحهٔ ۸۲: ساختار مثبت، منفی و سؤالی حال ساده)",
  generalRuleFa:
    "در زمان حال ساده، جملهٔ مثبت برای I, you, we, they با فعل ساده می‌آید اما برای سوم شخص مفرد (he, she, it یا اسم مفرد) فعل پسوند -s می‌گیرد (مانند plays و reads).",
  specialConditionFa:
    "دو نکتهٔ کلیدی صفحهٔ ۸۲: (۱) افعالی مانند teach و watch در مثبت سوم شخص مفرد به جای -s، پسوند -es می‌گیرند (teaches, watches)؛ (۲) به‌محض ورود فعل کمکی does یا doesn't به جملهٔ سؤالی و منفی، این -s/-es از آخر فعل اصلی می‌افتد و فعل به شکل ساده برمی‌گردد.",
  generalLabelFa: "جملهٔ مثبت سوم شخص مفرد (فعل + -s / -es):",
  specialLabelFa: "سؤالی یا منفی با does / doesn't (فعل ساده بدون -s/-es):",
  comparisons: [
    {
      generalEn: "Mr. Lotfi teaches us English.",
      specialEn: "Does Mr. Lotfi teach us English?",
      noteFa: "در جملهٔ مثبت، teach برای فاعل مفرد Mr. Lotfi پسوند -es می‌گیرد؛ اما با آمدن Does به شکل سادهٔ teach برمی‌گردد.",
      origin: "textbook",
    },
    {
      generalEn: "She watches TV every night.",
      specialEn: "She doesn't watch TV every night.",
      noteFa: "با ورود doesn't، پسوند -es از انتهای watches حذف می‌شود و فعل سادهٔ watch می‌آید.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g7-5-2-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Does Mr. Lotfi ___ English? / He ___ TV every night.",
    promptFa: "کدام جفت گزینه هر دو جای‌خالی (Does Mr. Lotfi ___ English? و He ___ TV every night.) را به‌درستی کامل می‌کند؟",
    cueHighlight: "در جملهٔ اول Does داریم (فعل ساده)؛ جملهٔ دوم مثبت سوم شخص مفرد است (-es)",
    options: [
      "teach / watches",
      "teaches / watches",
      "teach / watch",
      "is teach / watches",
    ],
    acceptedAnswers: ["teach / watches"],
    optionErrorMap: {
      1: "g7-5-2-double-s-after-does",
      2: "g7-5-2-missing-third-person-s",
      3: "g7-5-2-using-to-be-with-base-verb",
    },
    correctReasonFa: "در سؤال با Does فعل سادهٔ teach و در جملهٔ مثبت برای He فعل سوم شخص watches درست است.",
    fullSentenceEn: "Does Mr. Lotfi teach English? / He watches TV every night.",
  },
  focusedHintFa:
    "جملهٔ اول Does دارد پس فعل اصلی بدون -s/-es یعنی teach می‌ماند؛ جملهٔ دوم مثبت است و فاعل He دارد پس watch پسوند -es می‌گیرد (watches).",
  consolidationItems: [
    {
      id: "g7-5-2-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Does Mr. Lotfi ___ English?",
      promptFa: "شکل درست فعل (teach) را پس از Does در جای‌خالی بنویسید:",
      cueHighlight: "حضور Does در ابتدای سؤال ← حذف -es و کاربرد فعل ساده",
      acceptedAnswers: ["teach"],
      itemErrorRules: [
        { errorCode: "g7-5-2-double-s-after-does", exactWrong: ["teaches", "teachs"], pattern: /\bteache?s\b/i },
        { errorCode: "g7-5-2-using-to-be-with-base-verb", exactWrong: ["is teach", "is teaches", "teaching"], pattern: /\b(?:am|is|are|teaching)\b/i },
      ],
      correctReasonFa: "وقتی Does در سؤال حاضر است، فعل اصلی یعنی teach حتماً به شکل ساده می‌آید.",
      fullSentenceEn: "Does Mr. Lotfi teach English?",
    },
    {
      id: "g7-5-2-sc1-c2",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "She doesn't ___ TV.",
      promptFa: "شکل درست فعل (watch) را در جملهٔ منفی زیر بنویسید: She doesn't ___ TV.",
      cueHighlight: "حضور doesn't ← افتادن -es و استفاده از فعل سادهٔ watch",
      acceptedAnswers: ["watch"],
      itemErrorRules: [
        { errorCode: "g7-5-2-double-s-after-does", exactWrong: ["watches", "watchs"], pattern: /\bwatche?s\b/i },
        { errorCode: "g7-5-2-using-to-be-with-base-verb", exactWrong: ["is watch", "watching"], pattern: /\b(?:am|is|are|watching)\b/i },
      ],
      correctReasonFa: "پس از doesn't همیشه فعل ساده (watch) بدون -s/-es قرار می‌گیرد.",
      fullSentenceEn: "She doesn't watch TV.",
    },
  ],
};

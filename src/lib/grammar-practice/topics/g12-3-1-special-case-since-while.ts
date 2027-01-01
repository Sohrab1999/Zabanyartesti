/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۱ برای مبحث [g12-3-1] (`grade-12:g12-3-1`):
 * دوگانگی «since» (زمانی پس از حال کامل ← گذشتهٔ ساده، در برابر علّی در گذشته ← گذشتهٔ کامل)
 * و قاعدهٔ «while» هم‌زمان در گذشته (دو گذشتهٔ استمراری) + تقابل will / be going to در مرور زمان‌های ص ۱۴۲.
 */

import type { SpecialCaseModule } from "../module-types";

export const G12_3_1_SPECIAL_CASE_SINCE_WHILE: SpecialCaseModule = {
  id: "g12-3-1-sc-since-while",
  titleFa: "مورد ویژه ۱: دوگانگی «since» (زمانی در برابر علّی) و «while» دو عمل هم‌زمان در گذشته",
  sourceRefFa: "کتاب جامع Vision Three — درس ۳ (`g12-1-1` بلوک ۷ و `questions-lesson-3.ts` خطوط ۴۷، ۴۸، ۵۰، ۵۲)",
  generalRuleFa:
    "در گذشتهٔ کامل، «because / since» علّی برای بیان علتِ پیشین در گذشته با «had + P.P.» به کار می‌رود (They were upset because I had not gone...).",
  specialConditionFa:
    "دو تلهٔ پرتکرار مرور زمان‌های ص ۱۴۲ کتاب: (۱) واژهٔ «since» وقتی به معنای زمانی «از وقتی که» پس از «حال کامل (have/has + P.P.)» بیاید، بلافاصله بعد از آن فقط «گذشتهٔ ساده (V2)» می‌آید نه گذشتهٔ کامل (They have won ... since they lost)؛ (۲) مطابق توضیح چاپی خط ۵۰ منبع، وقتی دو عمل ممتد هم‌زمان در گذشته جریان دارند، هر دو سوی «while» گذشتهٔ استمراری (was/were + V-ing) می‌گیرند.",
  generalLabelFa: "بافت گذشته با because/since علّی (had + P.P.)",
  specialLabelFa: "since زمانی پس از حال کامل (V2) | while دو عمل هم‌زمان (was/were V-ing)",
  comparisons: [
    {
      generalEn: "They were sad because/since they had lost the final match.",
      specialEn: "They have won all the other games easily since they lost to Germany.",
      noteFa: "خط ۵۲ منبع: چون بند پایه حال کامل است (have won)، after since زمانی فقط گذشتهٔ ساده (lost) درست است (نه had lost!).",
      origin: "textbook",
    },
    {
      generalEn: "While I was walking home, I met my old friend. (one short interruption)",
      specialEn: "While he was reading a newspaper, his dog was lying beside him.",
      noteFa: "توضیح چاپی خط ۵۰ منبع: دو عمل ممتد و هم‌زمان در گذشته ← هر دو سوی while گذشتهٔ استمراری.",
      origin: "textbook",
    },
    {
      generalEn: "I have decided to have a party. I am going to invite my friends.",
      specialEn: "I think your uncle will lend you the money. | Sorry, I forgot, I will write it soon.",
      noteFa: "خطوط ۴۴، ۴۶ و ۴۸ منبع: تصمیم قبلی ← be going to؛ نظر شخصی (I think) و تصمیم آنی ← will.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g12-3-1-sc1-diag",
    format: "mcq",
    difficulty: "hard",
    origin: "supplementary",
    promptFa: "در این جفت جمله، صورت صحیح فعل «lose» برای (الف) و (ب) به‌ترتیب کدام است؟",
    promptEn: "(A) They have won five matches since they ___ to Germany. | (B) They were upset because they ___ the final match.",
    cueHighlight: "جملهٔ الف: حال کامل + since زمانی ← V2 | جملهٔ ب: گذشته + because علّی ← had + P.P.",
    options: [
      "lost / had lost",
      "had lost / lost",
      "had lost / had lost",
      "have lost / had lost",
    ],
    acceptedAnswers: ["lost / had lost"],
    optionErrorMap: {
      1: "g12-3-1-had-without-past-context",
      2: "g12-3-1-had-without-past-context",
      3: "g12-3-1-present-perfect-instead",
    },
    correctReasonFa:
      "در (الف) بند اول حال کامل است، پس پس از since زمانی فقط گذشتهٔ ساده (lost) می‌آید؛ در (ب) روایت در گذشته است و باخت علت قبلی بوده، پس had lost درست است.",
    fullSentenceEn: "They have won five matches since they lost to Germany. / They were upset because they had lost.",
  },
  focusedHintFa:
    "دو چک فوری: (۱) اگر پیش از since حال کامل (have/has + P.P.) دیدی، بعد از since فقط V2 بگذار (هرگز had + P.P.)؛ (۲) دو عمل ممتد هم‌زمان با while ← هر دو was/were + V-ing.",
  consolidationItems: [
    {
      id: "g12-3-1-sc1-c1",
      format: "fill-blank",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۱ (تلهٔ since زمانی پس از حال کامل — شکل درست فعل lose):",
      promptEn: "She has studied much harder since she ___ that important test last year. (lose)",
      cueHighlight: "has studied (حال کامل) + since زمانی ← گذشتهٔ ساده (V2)",
      acceptedAnswers: ["lost"],
      itemErrorRules: [
        { errorCode: "g12-3-1-had-without-past-context", exactWrong: ["had lost"], pattern: /^had\s+lost$/i },
        { errorCode: "g12-3-1-present-perfect-instead", exactWrong: ["has lost", "have lost"], pattern: /^(?:has|have)\s+lost$/i },
      ],
      correctReasonFa: "بعد از since زمانی در کنار حال کامل (has studied)، فقط گذشتهٔ ساده (lost) به کار می‌رود.",
      fullSentenceEn: "She has studied much harder since she lost that important test last year.",
    },
    {
      id: "g12-3-1-sc1-c2",
      format: "mcq",
      difficulty: "medium",
      origin: "textbook",
      promptFa: "تثبیت ۲ (تست خط ۴۸ منبع — کاربرد will پس از نظر شخصی I think):",
      promptEn: "I think your uncle ________ you the money you need. He is a rich man.",
      cueHighlight: "عبارت نظر شخصی «I think» در توضیح چاپی ص ۱۴۲ ← will + V1",
      options: ["is going to lend", "will lend", "lends", "won’t lend"],
      acceptedAnswers: ["will lend"],
      optionErrorMap: {
        0: "g12-3-1-had-without-past-context",
        2: "g12-3-1-had-without-past-context",
        3: "g12-3-1-had-without-past-context",
      },
      correctReasonFa: "مطابق توضیح چاپی خط ۴۸ کتاب، برای بیان نظر شخصی و پیش‌بینی پس از «I think» از «will lend» استفاده می‌شود.",
      fullSentenceEn: "I think your uncle will lend you the money you need. He is a rich man.",
    },
    {
      id: "g12-3-1-sc1-c3",
      format: "fill-blank",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۳ (قاعدهٔ while هم‌زمان خط ۵۰ — دو فعل ممتد در گذشته، شکل درست watch):",
      promptEn: "While my mother was cooking dinner, my father ___ the evening news. (watch)",
      cueHighlight: "While + was cooking (هم‌زمان ممتد) ← was watching",
      acceptedAnswers: ["was watching"],
      itemErrorRules: [
        { errorCode: "g12-3-1-had-without-past-context", exactWrong: ["had watched", "watched", "watches"], pattern: /^(?:had\s+watched|watched|watches)$/i },
      ],
      correctReasonFa: "چون پختن شام و تماشای اخبار هر دو به‌طور هم‌زمان در گذشته در جریان بوده‌اند، هر دو گذشتهٔ استمراری (was watching) می‌گیرند.",
      fullSentenceEn: "While my mother was cooking dinner, my father was watching the evening news.",
    },
  ],
};

/**
 * ۴ کد خطای اصلی سند بالادستی برای مبحث [g12-3-1] (`grade-12:g12-3-1` — گذشتهٔ کامل و مرور زمان‌ها)
 * و بستهٔ بازآموزی «خط زمان ۲نقطه‌ای گذشتهٔ کامل + تفکیک مرور زمان‌ها و جدول ۴سطری خالص LTR».
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G12_3_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g12-3-1-reversed-before-after",
    titleFa: "جابه‌جایی زمان دو سوی «before / by the time» و «after» روی خط زمان",
    signalFa: "آوردن «had + P.P.» بلافاصله بعد از before / by the time یا آوردن گذشتهٔ ساده بعد از after کنار had + P.P.",
    pattern: /\b(?:before|by\s+the\s+time)\s+[a-z']+(?:\s+[a-z']+){0,2}\s+had\b/i,
    hints: {
      hint1Fa: "کدام اتفاق روی خط زمان «زودتر (عمل اول)» رخ داده و کدام اتفاق «دیرتر (عمل دوم)» بوده است؟",
      hint2Fa: "قانون حافظه‌ای B در برابر A: بعد از «Before / By the time» عمل دوم (گذشتهٔ ساده V2) می‌آید و بند دیگر گذشتهٔ کامل (had + P.P.) است؛ بعد از «After / Because» عمل اول (had + P.P.) می‌آید.",
      finalAnswerFa: "نمونهٔ صحیح: By the time you called me, I had written most parts of my book. | Before the police arrived, the thief had escaped.",
      ruleSummaryFa: "Before / By the time + V2, had + P.P. | After / Because + had + P.P., V2.",
    },
  },
  {
    code: "g12-3-1-present-perfect-instead",
    titleFa: "استفاده از حال کامل (have/has + P.P.) به‌جای گذشتهٔ کامل (had + P.P.) در بافت گذشته",
    signalFa: "ترکیب بند پایهٔ گذشته (were upset / arrived / showed / before they left) با have / has + P.P.",
    pattern: /\b(?:have|has)(?:n't|\s+not)?\s+(?:gone|played|called|written|been)\b/i,
    hints: {
      hint1Fa: "زمان فعلِ بند دیگر جمله (were upset / showed / before they left) حال است یا گذشته؟",
      hint2Fa: "وقتی روایت در گذشته است و عملی پیش از آن نقطهٔ گذشته رخ داده، به‌جای حال کامل (have/has) حتماً باید از گذشتهٔ کامل (had + P.P.) استفاده کنی.",
      finalAnswerFa: "نمونهٔ صحیح: They were upset because I had not gone to see them. | Zahra hadn't played chess before, so I showed her what to do.",
      ruleSummaryFa: "بند پایهٔ گذشته + عمل پیشین ← had (+ not) + P.P. (نه have/has).",
    },
  },
  {
    code: "g12-3-1-had-without-past-context",
    titleFa: "استفادهٔ بی‌مورد از «had + P.P.» در بافت حال (پس از حال کامل با since یا گفتگوی حال)",
    signalFa: "انتخاب «had lost» پس از «have won ... since» یا «had just eaten» در پاسخ به «Would you like...?»",
    pattern: /\b(?:had\s+lost|had\s+just\s+eaten|had\s+read)\b/i,
    hints: {
      hint1Fa: "آیا در این جمله دو عمل در گذشته با هم مقایسه شده‌اند، یا نقطهٔ مرجع جمله زمان «حال» است؟",
      hint2Fa: "گذشتهٔ کامل فقط با دو نقطه در گذشته می‌آید؛ بعد از «since» زمانی در کنار حال کامل (have won ... since) از گذشتهٔ ساده (lost) و در پاسخ حال (No, thanks) از حال کامل (have just eaten) استفاده کن.",
      finalAnswerFa: "نمونهٔ صحیح: They have won ... since they lost to Germany. | No, thanks. I have just eaten a sandwich.",
      ruleSummaryFa: "بدون نقطهٔ مرجع گذشته، از had + P.P. استفاده نکن (have won ... since + V2).",
    },
  },
  {
    code: "g12-3-1-active-vs-passive",
    titleFa: "خطا در مجهول گذشتهٔ کامل (حذف been یا جابه‌جایی غلط «had been» در سؤالی)",
    signalFa: "نوشتن «They had sold» برای بلیت‌ها یا «Why had been the doctor called?»",
    pattern: /\b(?:had\s+sold|had\s+been\s+\/\s+called|why\s+had\s+been)\b/i,
    hints: {
      hint1Fa: "آیا فاعل (بلیت‌ها / دکتر) انجام‌دهندهٔ کار است یا گیرندهٔ آن؟ و در سؤالی فقط کدام کلمه قبل از فاعل می‌آید؟",
      hint2Fa: "مجهول گذشتهٔ کامل «had been + P.P.» است و در سؤالی فقط «had» پیش از فاعل می‌آید و «been + P.P.» بعد از فاعل می‌ماند (Why had the doctor been called?).",
      finalAnswerFa: "نمونهٔ صحیح: They had been sold. | Why had the doctor been called before I was told?",
      ruleSummaryFa: "مجهول گذشتهٔ کامل: had been + P.P. | سؤالی مجهول: Wh- + had + Subject + been + P.P.?",
    },
  },
];

export const G12_3_1_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: خط زمان ۲نقطه‌ای گذشتهٔ کامل (عمل اول had + P.P. ← عمل دوم V2) و مرور زمان‌ها",
  decisionBranches: [
    {
      conditionFa: "۱. خط زمان ۲نقطه‌ای و فرمول حافظه‌ای B در برابر A",
      choiceEn: "Before / By the time + Simple Past (2nd) -> Past Perfect (1st) | After / Because + Past Perfect (1st) -> Simple Past (2nd)",
      cuesFa: "همیشه ابتدا بپرس کدام عمل زودتر افتاد (had + P.P.) و کدام دیرتر (V2)؛ پس از Before / By the time هرگز had + P.P. نگذار",
      exampleEn: "By the time you called me, I had written my book. | After Ali had finished his homework, he went out.",
    },
    {
      conditionFa: "۲. مرز قطعی بافت گذشته (had) در برابر بافت حال (have/has و since + V2)",
      choiceEn: "Past Anchor (were upset / showed) -> had + P.P. | Present Anchor (have won ... since / Would you like?) -> V2 / have just + P.P.",
      cuesFa: "تا دو نقطه در گذشته ندیده‌ای سراغ had + P.P. نرو؛ بعد از since در کنار حال کامل فقط V2 بیاور",
      exampleEn: "They were upset because I had not gone. | They have won every game since they lost to Germany.",
    },
    {
      conditionFa: "۳. مجهول گذشتهٔ کامل (had been + P.P.) و سؤالیِ مجهول (فقط had قبل از فاعل)",
      choiceEn: "Passive: Object + had been + P.P. | Question: Wh- + had + Subject + been + P.P.?",
      cuesFa: "در سؤالی مجهول، had و been را جدا کن و فاعل را دقیقاً بین آن دو بگذار",
      exampleEn: "There were no tickets left; they had been sold. | Why had the doctor been called before I was told?",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "Before / By the time + گذشتهٔ ساده (درست)",
      leftFormulaEn: "Before the police arrived, the thief had escaped.",
      rightTitleFa: "جابه‌جایی غلط had + P.P. بعد از Before",
      rightFormulaEn: "NOT: Before the police had arrived, the thief escaped.",
      noteFa: "رسیدن پلیس عمل دوم (V2) و فرار دزد عمل اول (had escaped) است.",
    },
    {
      leftTitleFa: "گذشتهٔ کامل با بند پایهٔ گذشته",
      leftFormulaEn: "They were upset because I had not gone to see them.",
      rightTitleFa: "آوردن حال کامل در روایت گذشته",
      rightFormulaEn: "NOT: They were upset because I have not gone to see them.",
      noteFa: "وقتی کل روایت در گذشته است (were upset)، علت پیشین حتماً had + P.P. می‌خواهد.",
    },
    {
      leftTitleFa: "since زمانی پس از حال کامل (گذشتهٔ ساده)",
      leftFormulaEn: "They have won all games since they lost to Germany.",
      rightTitleFa: "کاربرد بی‌مورد had + P.P. پس از حال کامل",
      rightFormulaEn: "NOT: They have won all games since they had lost to Germany.",
      noteFa: "چون بند اول حال کامل است (have won)، بعد از since نقطهٔ شروع با V2 می‌آید.",
    },
    {
      leftTitleFa: "سؤالی مجهول گذشتهٔ کامل (فقط had قبل از فاعل)",
      leftFormulaEn: "Why had the doctor been called before I was told?",
      rightTitleFa: "آوردن هر دو واژهٔ had been پیش از فاعل",
      rightFormulaEn: "NOT: Why had been the doctor called before I was told?",
      noteFa: "در سؤالی مجهول، «been + P.P.» همیشه پس از فاعل باقی می‌ماند.",
    },
  ],
  reinforcementItemIds: ["g12-3-1-ref-1", "g12-3-1-ref-2"],
};

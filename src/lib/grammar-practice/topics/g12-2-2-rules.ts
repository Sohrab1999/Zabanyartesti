/**
 * ۶ کد خطای اصلی سند بالادستی برای مبحث [g12-2-2] (`grade-12:g12-2-2` — جملات شرطی نوع دوم و مرور شرطی‌ها)
 * و بستهٔ بازآموزی «۳ نشانهٔ طلایی جملات شرطی + جدول تقابلی ۴سطری خالص LTR».
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G12_2_2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g12-2-2-would-in-if-clause",
    titleFa: "آوردن «would» یا «will» درون بند شرط (If-clause)",
    signalFa: "ساختارهایی مانند «If I would buy...» یا «If you will study...»",
    pattern: /\bif\s+[a-z']+\s+(?:would|wouldn't|will|won't)\b/i,
    hints: {
      hint1Fa: "جای خالی درون بند «if» قرار دارد یا جواب شرط؟ آیا در بند if مجاز به آوردن would یا will هستیم؟",
      hint2Fa: "مطابق نکتهٔ ۶ منبع، درون بند «if» هرگز would، will یا be going to نمی‌آید؛ در نوع دوم گذشتهٔ ساده (V2 / didn't + V1 / were) به کار می‌رود.",
      finalAnswerFa: "نمونهٔ صحیح: If I bought you a toy car, would you be happy? | If I had enough money, I would buy it.",
      ruleSummaryFa: "در بند if هرگز would / will نیاور: نوع ۱ ← حال ساده | نوع ۲ ← گذشتهٔ ساده (V2 / were).",
    },
  },
  {
    code: "g12-2-2-had-single-confused-with-type3",
    titleFa: "اشتباه گرفتن «had» تکی (گذشتهٔ ساده = نوع ۲) با «had + P.P.» (گذشتهٔ کامل = نوع ۳)",
    signalFa: "پاسخ نوع ۳ (`would/could have + P.P.`) برای بند شرطی که فقط `had + اسم` دارد",
    pattern: /\b(?:would|could|might)(?:n't)?\s+have\s+(?:visited|baked|driven|bought)\b/i,
    hints: {
      hint1Fa: "دقیقاً به واژهٔ بعد از «had» در بند if نگاه کن: آیا قسمت سوم فعل (P.P.) آمده یا یک اسم (مانند enough money / a car)؟",
      hint2Fa: "«had» تکی به معنای «داشتم» زمان گذشتهٔ ساده است و شرطی نوع دوم می‌سازد (جواب شرط: would/could/might + V1)، اما «had + P.P.» نوع سوم (would have + P.P.) است.",
      finalAnswerFa: "نمونهٔ صحیح: If I had enough money, I could visit 6 countries. (نوع ۲) | If I had found it, I would have sent it. (نوع ۳).",
      ruleSummaryFa: "had + اسم ← نوع ۲ (would/could + V1) | had + P.P. ← نوع ۳ (would/could + have + P.P.).",
    },
  },
  {
    code: "g12-2-2-unless-double-negative",
    titleFa: "آوردن فعل منفی پس از «unless» (دو منفی نادرست)",
    signalFa: "ساختارهایی مانند «unless you don't have...» به‌جای «unless you have...»",
    pattern: /\bunless\b[^.?!]{1,35}\b(?:don't|doesn't|didn't|won't|can't|isn't|aren't|not)\b/i,
    hints: {
      hint1Fa: "واژهٔ «unless» خودش معادل چه عبارتی در انگلیسی است؟ آیا جمله دو بار منفی نشده است؟",
      hint2Fa: "چون «unless = if ... not» است، بند متصل به unless باید همیشه فعل مثبت داشته باشد (unless you have = if you don't have).",
      finalAnswerFa: "نمونهٔ صحیح: You can't buy this car unless you have enough money.",
      ruleSummaryFa: "unless + فعل مثبت = if + فعل منفی (هرگز don't/doesn't پس از unless نیاور).",
    },
  },
  {
    code: "g12-2-2-mixed-type1-type2-mismatch",
    titleFa: "ناهماهنگی جفت زمانیِ دو بند شرطی (خلط نوع ۱ و نوع ۲)",
    signalFa: "ترکیب گذشتهٔ ساده در if با will (یا حال ساده در if با would)",
    pattern: /\b(?:will|won't|can|may)\b[^.?!]{0,30}\bif\s+[a-z']+\s+(?:were|knew|studied|bought|didn't)\b/i,
    hints: {
      hint1Fa: "زمانِ بند معلوم جمله را بررسی کن: آیا زمان حال ساده است (نوع ۱) یا گذشتهٔ ساده / were (نوع ۲)؟",
      hint2Fa: "جفت‌های ثابت شرطی: نوع ۰ (حال + حال) | نوع ۱ (حال + will/can/may) | نوع ۲ (گذشته/were + would/could/might + V1) | نوع ۳ (had+P.P. + would have+P.P.).",
      finalAnswerFa: "نمونهٔ صحیح: If they were here, I would borrow their car. | If the weather is good, we will play football.",
      ruleSummaryFa: "بند if گذشته (V2 / were) ← فقط would/could/might + V1 (نه will).",
    },
  },
  {
    code: "g12-2-2-hadnt-inversion",
    titleFa: "مخفف کردن «Hadn't» یا استفاده از «Was» / علامت سؤال در حذف «if»",
    signalFa: "ساختارهای غلط «Hadn't we missed...»، «Was I rich...» یا گذاشتن «?» در انتهای شرطی وارونه",
    pattern: /\b(?:hadn't|hadn’t|was\s+i\s+rich)\b/i,
    hints: {
      hint1Fa: "در حذف «if» با وارونگی، جایگاه «not» کجاست و آیا می‌توان Had not را مخفف کرد؟",
      hint2Fa: "در وارونگی نوع سوم منفی، «not» همیشه پس از فاعل می‌آید و مخفف نمی‌شود (`Had + Subject + not + P.P.`)؛ همچنین در نوع دوم فقط `Were` و بدون علامت سؤال می‌آید.",
      finalAnswerFa: "نمونهٔ صحیح: Had we not missed the plane, ... | Were I rich, I might spend all my time traveling.",
      ruleSummaryFa: "حذف if: Were + S ... (بدون ?) | Had + S + not + P.P. (هرگز Hadn't در ابتدا).",
    },
  },
  {
    code: "g12-2-2-tag-on-if-clause",
    titleFa: "ساخت عبارت الحاق (Tag Question) روی بند «if» به‌جای جواب شرط",
    signalFa: "تطبیق فعل تگ با بند if (مانند «If people eat..., they will get fat, don't they?»)",
    pattern: /\bif\b[^?]{3,70}\bwill\b[^?]{0,30},\s*(?:don't|doesn't)\s+[a-z]+\?/i,
    hints: {
      hint1Fa: "در جملهٔ شرطی، کدام بند مستقل است و تگ باید روی کدام بند ساخته شود؟",
      hint2Fa: "طبق نکتهٔ ۱ صفحهٔ ۹۵ کتاب، عبارت الحاق همیشه روی «جواب شرط» (بند بدون if) ساخته می‌شود؛ مثلاً «they will get fat → won't they?».",
      finalAnswerFa: "نمونهٔ صحیح: If people eat too much food, they will get fat, won't they?",
      ruleSummaryFa: "عبارت الحاق در شرطی‌ها فقط روی جواب شرط (بند مستقل) ساخته می‌شود.",
    },
  },
];

export const G12_2_2_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: ۳ نشانهٔ طلایی جملات شرطی نوع دوم و تله‌های کنکوری (درس ۲)",
  decisionBranches: [
    {
      conditionFa: "۱. جفت‌سازی سریع ۴ نوع شرطی (و تلهٔ بزرگ had تکی در برابر had + P.P.)",
      choiceEn: "Type 2: If + V2 / were / had+Noun -> would/could/might + V1 | Type 3: If + had+P.P. -> would have + P.P.",
      cuesFa: "اگر پس از had اسم بود (had money / had apples) نوع ۲ است؛ فقط اگر پس از had قسمت سوم فعل بود (had found / had had) نوع ۳ است",
      exampleEn: "If I had enough money, I could visit 6 countries; if I had found it, I would have sent it.",
    },
    {
      conditionFa: "۲. قاعدهٔ «were» برای همه و حذف «if» با Were / Had (... not)",
      choiceEn: "If I/he/she were ... -> Were I/he ... (no '?') | Had + Subject + not + P.P. (NOT Hadn't)",
      cuesFa: "در شرطی نوع دوم معیار از were استفاده کن؛ در حذف if منفی نوع سوم هرگز Hadn't به اول جمله نیاور",
      exampleEn: "Were my brother you, he would never buy it; Had we not missed the plane, we would have died.",
    },
    {
      conditionFa: "۳. سه نکتهٔ کنکوری: unless (+ مثبت)، تگ روی جواب شرط و ادات جایگزین",
      choiceEn: "unless + positive verb (= if...not) | Tag on main clause | provided that / as long as",
      cuesFa: "پس از unless فعل مثبت بیاور و عبارت الحاق را فقط از روی جواب شرط (بند بدون if) بساز",
      exampleEn: "You can't buy it unless you have money; if people eat too much, they will get fat, won't they?",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "«had» تکی = نوع ۲ (گذشتهٔ ساده)",
      leftFormulaEn: "If I had enough apples, I could bake a pie.",
      rightTitleFa: "خلط had تکی با نوع ۳ (would have)",
      rightFormulaEn: "NOT: If I had enough apples, I would have baked a pie.",
      noteFa: "تا وقتی بعد از had قسمت سوم فعل (P.P.) ندیده‌ای، حق استفاده از would have + P.P. نداری!",
    },
    {
      leftTitleFa: "گذشتهٔ ساده در بند if (بدون would/will)",
      leftFormulaEn: "If I bought you a car, would you be happy?",
      rightTitleFa: "آوردن would یا will درون بند if",
      rightFormulaEn: "NOT: If I would buy you a car, would you be happy?",
      noteFa: "فعل ناقص شرطی (would / will) فقط سهم جواب شرط است، نه بند if.",
    },
    {
      leftTitleFa: "حذف if با Were و Had + S + not",
      leftFormulaEn: "Were I rich, I might travel. | Had we not missed the plane, ...",
      rightTitleFa: "مخفف Hadn't در ابتدا یا علامت سؤال",
      rightFormulaEn: "NOT: Hadn't we missed the plane... | NOT: Were I rich, I might travel?",
      noteFa: "در وارونگیِ منفی نوع سوم، not همیشه پس از فاعل قرار می‌گیرد و علامت پایانی نقطه است.",
    },
    {
      leftTitleFa: "unless با فعل مثبت و تگ روی جواب شرط",
      leftFormulaEn: "unless you have money | ..., they will get fat, won't they?",
      rightTitleFa: "دو منفی با unless یا تگ روی بند if",
      rightFormulaEn: "NOT: unless you don't have money | NOT: ..., they will get fat, don't they?",
      noteFa: "برای ساخت تگ، بند if را نادیده بگیر و فقط از روی بند مستقل (جواب شرط) تگ بساز.",
    },
  ],
  reinforcementItemIds: ["g12-2-2-ref-1", "g12-2-2-ref-2"],
};

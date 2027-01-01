/**
 * ۵ کد خطای سند بالادستی مبحث [g11-3-1] (`grade-11:g11-3-1`) با نردبان راهنمای ۳پله‌ای
 * و بستهٔ بازآموزی «قانون خط قرمز if» با نقشهٔ ۳شاخه‌ای و جدول تقابلی ۴سطری ۱۰۰٪ خالص LTR.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G11_3_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g11-3-1-will-in-if-clause",
    titleFa: "استفاده از will، 'll، won't، be going to، would یا was در بند if (نقض خط قرمز نکتهٔ ۶)",
    signalFa: "الگوهای نادرست مانند If it will rain tomorrow، If he is going to study، If he was coming یا if she won't",
    pattern: /\b(?:will|'ll|won't|going\s+to|would|was)\b/i,
    hints: {
      hint1Fa: "جای‌خالی درون بندِ متصل به «if» است یا در جواب شرط؟ حتی اگر قید tomorrow در جمله باشد، به محل if دقت کن.",
      hint2Fa: "طبق نکتهٔ ۶ صفحهٔ ۹۴، بلافاصله بعد از if هرگز will، won't، be going to، would و حتی was نمی‌آید؛ بند if باید در زمان حال باشد.",
      finalAnswerFa: "نمونه‌های درست: If it rains tomorrow, we will stay at home. · if there is any problem, I'll call you · if she doesn't hurry up.",
      ruleSummaryFa: "قانون خط قرمز if (نکتهٔ ۶): پس از if فقط زمان حال می‌آید (هرگز will / be going to / would / was نیاورید).",
    },
  },
  {
    code: "g11-3-1-missing-third-person-s",
    titleFa: "فراموشی -s/-es یا doesn't برای فاعل سوم‌شخص مفرد (he/she/it) در بند if",
    signalFa: "الگوهای نادرست مانند If he answer، If it rain tomorrow، If he come یا If she don't hurry",
    pattern: /\b(?:answer|rain|come|study|win|hurry|don't)\b/i,
    hints: {
      hint1Fa: "فاعلِ بند شرط (he / she / it / Ali / Sara / Raman) سوم‌شخص مفرد است یا جمع؟",
      hint2Fa: "در زمان حال ساده با فاعل سوم‌شخص مفرد، فعل مثبت «-s/-es» می‌گیرد (answers / rains / studies / wins) و منفی با «doesn't + V1» ساخته می‌شود.",
      finalAnswerFa: "نمونه‌های درست: if he answers · If it rains tomorrow · If Sara studies · if she doesn't hurry up.",
      ruleSummaryFa: "مطابقت حال ساده در بند if: با he / she / it حتماً -s/-es یا doesn't به کار ببرید.",
    },
  },
  {
    code: "g11-3-1-would-in-main-clause",
    titleFa: "آوردن would یا زمان گذشته در شرطی نوع اول (اختلاط با شرطی نوع دوم/گذشته)",
    signalFa: "الگوهای نادرست مانند If it rains, we would stay یا bought / found / answered / had gone / were going",
    pattern: /\b(?:would|wouldn't|bought|found|answered|rained|studied|went|had\s+gone|were\s+going|didn't|couldn't)\b/i,
    hints: {
      hint1Fa: "آیا جمله دربارهٔ یک موقعیت ممکن در آینده (شرطی نوع اول) است یا فرض غیرواقعی؟ بندِ دیگر جمله در چه زمانی است؟",
      hint2Fa: "در شرطی نوع اول پایه یازدهم، بند if زمان حال است و جواب شرط با will / can / may / must / should / be going to یا امری می‌آید (نه would و نه گذشته).",
      finalAnswerFa: "نمونه‌های درست: we will stay at home · we are going to have a picnic · If you buy..., you'll get...",
      ruleSummaryFa: "شرطی نوع اول = حال در بند if + آینده (will / modal / be going to / امری) در جواب شرط؛ بدون would یا گذشته.",
    },
  },
  {
    code: "g11-3-1-question-on-if-clause",
    titleFa: "سؤالی کردن بند if به‌جای جواب شرط (نقض نکتهٔ ۲ منبع)",
    signalFa: "الگوهای نادرست مانند If does it rain, will you stay home? یا ترتیب اشتباه در جملهٔ شرطی پرسشی",
    pattern: /\bif\s+(?:does|do|will|can|is|are)\b/i,
    hints: {
      hint1Fa: "در جملهٔ شرطی پرسشی، کدام بند باید به صورت سؤالی (فعل کمکی پیش از فاعل) بیاید: جواب شرط یا بند if؟",
      hint2Fa: "طبق نکتهٔ ۲ صفحهٔ ۹۴، بند if همیشه خبری می‌ماند (if it rains) و فقط جواب شرط سؤالی می‌شود (Will you stay home...? / Can you call me...?).",
      finalAnswerFa: "نمونهٔ درست: Will you stay home if it rains in the afternoon? · If you find it, can you call me?",
      ruleSummaryFa: "نکتهٔ ۲ (سؤالی کردن): فقط جواب شرط سؤالی می‌شود؛ بند if همواره خبری است.",
    },
  },
  {
    code: "g11-3-1-comma-error",
    titleFa: "خطای نگارشی ویرگول در جابه‌جایی بندها (گذاشتن ویرگول پیش از if در وسط جمله یا حذف آن در ابتدا)",
    signalFa: "الگوهایی مانند You will learn a lot, if you study more. یا Will you stay home, if it rains?",
    pattern: /(?:^,\s*if\b|,\s+if\b)/i,
    hints: {
      hint1Fa: "کلمهٔ «if» در ابتدای جمله قرار گرفته است یا در وسط جمله؟",
      hint2Fa: "وقتی جمله با If شروع می‌شود بین دو بند ویرگول (,) لازم است؛ اما وقتی جواب شرط اول می‌آید و if وسط جمله قرار می‌گیرد، ویرگول حذف می‌شود.",
      finalAnswerFa: "نمونهٔ درست: If you study more, you will learn a lot.  →  You will learn a lot if you study more.",
      ruleSummaryFa: "قانون ویرگول: If در ابتدا ← با ویرگول؛ if در وسط جمله ← بدون ویرگول.",
    },
  },
];

export const G11_3_1_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: «قانون خط قرمز if» — نقشهٔ ۳شاخه‌ای و جدول تقابلی ۴سطری شرطی نوع اول",
  decisionBranches: [
    {
      conditionFa: "۱. اول محل if را پیدا کن (خط قرمز نکتهٔ ۶)",
      choiceEn: "If + Present Simple / Continuous / Perfect (NO will / going to / would / was)",
      cuesFa: "حتی با قید tomorrow / next week، هرگز پس از if از will / be going to / would / was استفاده نکن",
      exampleEn: "If it rains tomorrow, we will stay home.",
    },
    {
      conditionFa: "۲. انتخاب‌های مجاز جواب شرط (نکات ۱، ۳ و ۴)",
      choiceEn: "will / can / may / must / should + V1 | be going to + V1 | V1 / Don't + V1",
      cuesFa: "برای آیندهٔ قطعی will، احتمال/توصیه فعل ناقص، قصد be going to و دستور/پیشنهاد فعل امری",
      exampleEn: "If he comes here, tell him I am not home.",
    },
    {
      conditionFa: "۳. جابه‌جایی بندها، ویرگول و سؤالی‌سازی (نکتهٔ ۲)",
      choiceEn: "If + S + V, S + will + V1 | S + will + V1 if + S + V | Will + S + V1 if + S + V?",
      cuesFa: "If در ابتدا ← ویرگول لازم؛ if در وسط ← ویرگول حذف؛ سؤالی‌سازی فقط روی جواب شرط",
      exampleEn: "Will you stay home if it rains?",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "خط قرمز if حتی با قید آینده tomorrow",
      leftFormulaEn: "If it rains tomorrow, we will stay home.",
      rightTitleFa: "خطای ممنوع: will / be going to بعد از if",
      rightFormulaEn: "NOT: If it will rain / is going to rain tomorrow",
      noteFa: "وجود قیدهای آینده مثل tomorrow یا next Friday قانون بند if را تغییر نمی‌دهد؛ بند شرط همیشه در زمان حال است.",
    },
    {
      leftTitleFa: "-s سوم‌شخص / doesn't در if و منع would در جواب شرط",
      leftFormulaEn: "If he comes / doesn't hurry, he will miss it.",
      rightTitleFa: "خطای حذف -s یا اختلاط با would / won't",
      rightFormulaEn: "NOT: If he come / won't hurry, he would miss it.",
      noteFa: "با فاعل سوم‌شخص مفرد (he/she/it) در بند شرط -s/-es یا doesn't لازم است و در جواب شرط نوع اول would به کار نمی‌رود.",
    },
    {
      leftTitleFa: "گسترش‌های مجاز بند if و جواب شرط (نکات ۱ تا ۵)",
      leftFormulaEn: "If he has written..., post it. | are studying -> shouldn't",
      rightTitleFa: "خطای will یا was درون بند if",
      rightFormulaEn: "NOT: If he will write... | NOT: If he was studying...",
      noteFa: "حال استمراری و حال کامل در بند if و افعال ناقص، be going to و جملهٔ امری در جواب شرط کاملاً مجازند.",
    },
    {
      leftTitleFa: "جابه‌جایی بندها (حذف ویرگول) و سؤالی روی جواب شرط",
      leftFormulaEn: "You will learn if you study. | Will you stay if it rains?",
      rightTitleFa: "ویرگول اضافه پیش از if یا سؤالی‌سازی بند if",
      rightFormulaEn: "NOT: learn, if you study. | NOT: If does it rain, will you stay?",
      noteFa: "با آمدن if به وسط جمله ویرگول حذف می‌شود و برای سؤالی کردن فقط جواب شرط تغییر می‌کند.",
    },
  ],
  reinforcementItemIds: ["g11-3-1-ref-1", "g11-3-1-ref-2"],
};

/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [g8-4-1] (صفحهٔ ۴۰ کتاب).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G8_4_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g8-4-1-yes-no-for-whats-wrong",
    titleFa: "پاسخ دادن با Yes / No به سؤال‌های What's wrong / the matter / the problem?",
    signalFa: "شروع پاسخ با Yes یا No برای سؤالی که با What's پرسیده شده است.",
    pattern: /^(?:yes|no)(?:[,\s.!]|$)|what(?:'s|\s+is)\s+(?:wrong|the\s+matter|the\s+problem)\b.*\b(?:yes|no)[,\s.!]/i,
    hints: {
      hint1Fa: "این پرسش با What آغاز شده نه Are/Is؛ آیا می‌توان به پرسش «چه شده؟» با بله یا خیر جواب داد؟",
      hint2Fa: "Yes/No را کنار بگذارید و مستقیم مشکل سلامتی را با have بیان کنید (I have a headache.).",
      finalAnswerFa: "نمونهٔ درست: What's wrong? — I have a headache. / I have the flu.",
      ruleSummaryFa: "تفکیک دو پرسش: Are/Is ... OK? جواب Yes/No دارد؛ اما What's wrong/the matter/the problem? مستقیم مشکل را می‌پرسد.",
    },
  },
  {
    code: "g8-4-1-missing-a-or-the-before-illness",
    titleFa: "حذف a پیش از دردها (-ache) یا نوشتن a flu به‌جای the flu",
    signalFa: "نگذاشتن a پیش از headache / backache / toothache / stomachache یا آوردن a قبل از flu.",
    pattern: /\b(?:have|has)\s+(?:the\s+)?(?:headache|toothache|backache|stomachache|cough)\b|\b(?:have|has)\s+(?:a\s+)?flu\b/i,
    hints: {
      hint1Fa: "به دو مثال صفحهٔ ۴۰ کتاب دقت کنید: پیش از headache چه حرف تعریفی آمده و پیش از flu چه حرف تعریفی؟",
      hint2Fa: "برای دردها (-ache و running nose) از حرف تعریف a و برای flu حتماً از the استفاده کنید.",
      finalAnswerFa: "نمونهٔ درست: I have a headache. / No, he has a backache. / I have the flu.",
      ruleSummaryFa: "قانون کاربرد بیماری‌ها: a headache / a toothache / a backache / a running nose در برابر the flu.",
    },
  },
  {
    code: "g8-4-1-to-or-ing-after-should-or-why-dont-you",
    titleFa: "آوردن to، پسوند -ing یا -s پس از You should یا Why don't you",
    signalFa: "نوشتن should to / should seeing / shoulds یا Why don't you getting / to get.",
    pattern:
      /\bshoulds\b|\b(?:should|why\s+don't\s+you)\s+(?:to\s+[a-z]+|[a-z]+ing|gets|sees|goes)\b|^(?:should\s+to|shoulds|should\s+[a-z]+ing)$/i,
    hints: {
      hint1Fa: "پس از فعل توصیه‌ای should و ساختار Why don't you شکل فعل اصلی چگونه می‌آید؟",
      hint2Fa: "کلمهٔ to و پسوندهای -ing و -s را حذف کنید و تنها شکل سادهٔ فعل (get / see / go) را بنویسید.",
      finalAnswerFa: "نمونهٔ درست: Why don't you get some rest? / You should see a doctor.",
      ruleSummaryFa: "در هر سه الگوی توصیه (Why don't you...?، You should... و Go to...) فعل به شکل ساده می‌آید.",
    },
  },
  {
    code: "g8-4-1-wrong-pronunciation-group",
    titleFa: "اشتباه در گروه آوایی استثناهای ch با صدای /k/ یا ea با صدای /e/",
    signalFa: "قرار دادن کلماتی مثل stomachache / mechanic در گروه صدای «چ» یا bread / headache در گروه صدای «ای».",
    pattern: /^(?:chair|teacher|watch|tea|meat|eat)$/i,
    hints: {
      hint1Fa: "واژه‌های school و head را بلند بخوانید؛ ترکیب ch و ea در این گروه چه صدایی می‌دهند؟",
      hint2Fa: "در school، backache، mechanic، zucchini و stomachache صدای ch مثل «ک» (/k/) و در headache، bread، health، sweater و weather صدای ea مثل «اِ» (/e/) است.",
      finalAnswerFa: "نمونهٔ درست: ch = /k/ -> stomachache, mechanic | ea = /e/ -> bread, headache",
      ruleSummaryFa: "گروه ۵گانهٔ کتاب: ch (/k/) = school, backache, mechanic, zucchini, stomachache | ea (/e/) = headache, bread, health, sweater, weather.",
    },
  },
];

export const G8_4_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: پرسش‌های سلامتی، الگوهای توصیه و a / the در بیماری‌ها",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. پرسش اطلاعی (What's...) در برابر احوالپرسی بله/خیر (Are/Is...)",
      choiceEn: "What's wrong/the matter/the problem? vs Are/Is + subject + OK/all right?",
      cuesFa: "اولی مستقیم مشکل را بیان می‌کند؛ دومی با Yes یا No پاسخ داده می‌شود",
      exampleEn: "What's wrong? — I have a headache. | Is Ali OK? — No, he has a backache.",
    },
    {
      conditionFa: "۲. سه الگوی توصیهٔ درمان با فعل ساده",
      choiceEn: "Why don't you + V1? / You should + V1 / Go to + noun",
      cuesFa: "پس از Why don't you و should هرگز to، -s یا -ing نیاورید",
      exampleEn: "Why don't you get some rest? / You should see a doctor. / Go to the dentist.",
    },
    {
      conditionFa: "۳. حرف تعریف بیماری‌ها و تلفظ استثنای ch و ea",
      choiceEn: "a headache / a toothache / a backache vs the flu",
      cuesFa: "برای دردها a و برای flu حتماً the؛ در mechanic/stomachache صدای ch=/k/ و در bread/headache صدای ea=/e/",
      exampleEn: "I have a toothache. / I have the flu.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "پرسش با What's (بدون Yes/No)",
      leftFormulaEn: "What's wrong? — I have a headache.",
      rightTitleFa: "پاسخ Yes/No یا حذف حرف تعریف a",
      rightFormulaEn: "NOT Yes, I have headache.",
      noteFa: "برای What's wrong? مستقیم بیماری را با a headache / the flu بگویید.",
    },
    {
      leftTitleFa: "الگوی توصیه با فعل ساده",
      leftFormulaEn: "You should see a doctor.",
      rightTitleFa: "افزودن to یا -ing بعد از should",
      rightFormulaEn: "NOT You should to see / seeing.",
      noteFa: "بعد از should و Why don't you فقط فعل ساده می‌آید.",
    },
    {
      leftTitleFa: "تفاوت a با the در بیماری‌ها",
      leftFormulaEn: "I have a backache. / I have the flu.",
      rightTitleFa: "آوردن a پیش از flu یا حذف a پیش از backache",
      rightFormulaEn: "NOT I have a flu. / NOT he has backache.",
      noteFa: "آنفلوانزا همیشه the flu است و دردهایی مانند backache و toothache با a می‌آیند.",
    },
  ],
  reinforcementItemIds: ["g8-4-1-ref-1", "g8-4-1-ref-2"],
};

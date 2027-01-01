/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی سه‌ستونهٔ `am / is / are` مبحث `[g7-1-2]`.
 * خلوص کامل LTR در تمام فرمول‌های انگلیسی و بدون بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G7_1_2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g7-1-2-be-agreement",
    titleFa: "عدم تطابق فعل to be (am / is / are) با فاعل جمله",
    signalFa: "به کار بردن is یا are برای I، آوردن are یا am برای He / She / It، یا آوردن is / am برای You / We / They.",
    pattern:
      /^(?:be|you\s+(?:is|am)|it\s+(?:are|am)|they\s+(?:is|am)|she\s+(?:are|am)|i\s+(?:is|are))$|\b(?:i\s+(?:is|are)|(?:he|she|it)\s+(?:are|am)|(?:you|we|they)\s+(?:is|am))\b/i,
    hints: {
      hint1Fa:
        "ابتدا فاعل جمله را پیدا کن و ببین در کدام گروه سه تایی قرار می‌گیرد: اول‌شخص مفرد (I)، سوم‌شخص مفرد (He / She / It / اسم مفرد)، یا جمع و مخاطب (You / We / They)؟",
      hint2Fa:
        "جدول صفحه ۴۹ کتاب را به یاد بیاور: I همیشه با am، ضمایر He / She / It و اسم مفرد با is، و ضمایر You / We / They (حتی You مفرد) همیشه با are می‌آیند.",
      finalAnswerFa:
        "نمونهٔ درست: I am a student. | She is my English teacher. | We are in the classroom. | They are = They're.",
      ruleSummaryFa:
        "قانون سه‌گانهٔ صرف حال to be: I -> am ('m) | He / She / It / اسم مفرد -> is ('s) | You / We / They / اسم جمع -> are ('re).",
    },
  },
  {
    code: "g7-1-2-its-vs-it-is",
    titleFa: "نوشتن Its بدون آپاستروف به‌جای مخفف It's",
    signalFa: "حذف آپاستروف در مخفف It is و نوشتن Its در ابتدای جمله یا پیش از اسم به معنی «آن هست» (تذکر صفحه ۴۹ کتاب).",
    pattern: /^its'?$|\bits\s+(?:a|an|my|your|his|her|our|their|the|very|good|nice|here)\b/i,
    hints: {
      hint1Fa:
        "در عبارت مخفف «آن هست»، حرف i از فعل is حذف شده است؛ چه نشانه‌ای باید جای حرف حذف‌شده بنشیند؟",
      hint2Fa:
        "در جدول صفحه ۴۹ کتاب صریحاً یادآوری شده که چاپ Its بدون آپاستروف نادرست بوده است؛ برای مخفف It is حتماً باید آپاستروف قبل از s بگذاری: It's.",
      finalAnswerFa:
        "نمونهٔ درست: It's my book. یا It is my book. (و همچنین It's a pen. نه Its a pen.).",
      ruleSummaryFa:
        "مخفف It is همیشه با آپاستروف به صورت It's نوشته می‌شود؛ Its بدون آپاستروف هرگز جایگزین It is نیست.",
    },
  },
  {
    code: "g7-1-2-subject-pronoun-after-verb-prep",
    titleFa: "آوردن ضمیر فاعلی بعد از فعل یا حرف اضافه به‌جای ضمیر مفعولی",
    signalFa: "به کار بردن I / he / she / we / they پس از فعل (مثل Tell I) یا پس از حرف اضافه (مثل talk to he).",
    pattern: /\b(?:tell|talk\s+to)\s+(?:i|he|she|we|they)\b/i,
    hints: {
      hint1Fa:
        "به جایگاه واژه دقت کن: آیا در ابتدای جمله (جایگاه فاعل) هستیم یا بعد از فعل (Tell) و حرف اضافه (to)؟",
      hint2Fa:
        "طبق نکتهٔ صفحه ۴۸ کتاب، ضمایر فاعلی فقط ابتدای جمله می‌آیند؛ بعد از فعل و حرف اضافه باید از ضمیر مفعولی استفاده کرد (me به‌جای I و him به‌جای he).",
      finalAnswerFa:
        "نمونهٔ درست صفحه ۴۸: Tell me your name. | Let's talk to him.",
      ruleSummaryFa:
        "بعد از فعل (مانند Tell) و بعد از حرف اضافه (مانند to) همیشه ضمیر مفعولی (me / him / her / us / them) می‌آید نه ضمیر فاعلی.",
    },
  },
  {
    code: "g7-1-2-singular-after-many",
    titleFa: "آوردن اسم مفرد بعد از many به‌جای اسم جمع",
    signalFa: "حذف نشانهٔ جمع (-s / -es) از اسم قابل‌شمارش پس از واژهٔ many (مانند many friend یا many book).",
    pattern: /\bmany\s+(?:a\s+)?(?:friend|book|student|pen|teacher|classmate)\b/i,
    hints: {
      hint1Fa:
        "واژهٔ many به معنی «تعداد زیادی» است؛ آیا اسم بعد از آن باید به صورت مفرد بیاید یا جمع؟",
      hint2Fa:
        "طبق قاعدهٔ ششم صفحه ۴۸ کتاب، بعد از many همیشه اسم قابل‌شمارش به شکل جمع (با -s یا -es) می‌آید؛ مانند مثال منبع many friends.",
      finalAnswerFa:
        "نمونهٔ درست: many friends | We have many books.",
      ruleSummaryFa:
        "پس از واژهٔ many همیشه اسم جمع (مانند friends / books / students) قرار می‌گیرد و هرگز اسم مفرد یا a نمی‌آید.",
    },
  },
];

export const G7_1_2_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: جدول سه‌ستونهٔ am / is / are با دسته‌بندی مفرد و جمع + مخفف‌ها",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. اول‌شخص مفرد (من — همیشه با حرف بزرگ I)",
      choiceEn: "I + am -> I'm",
      cuesFa: "فقط برای ضمیر I از am و شکل مخفف I'm استفاده می‌کنیم",
      exampleEn: "I am a student. | I'm a student.",
    },
    {
      conditionFa: "۲. سوم‌شخص مفرد (او / آن / اسم مفرد)",
      choiceEn: "He / She / It + is -> He's / She's / It's",
      cuesFa: "برای He، She، It و نام یک شخص (مثل Ali / My sister) از is و در It's حتماً از آپاستروف استفاده کن",
      exampleEn: "She is my teacher. | It's a pen.",
    },
    {
      conditionFa: "۳. جمع و مخاطب (تو / شما / ما / آن‌ها / اسم جمع)",
      choiceEn: "You / We / They + are -> You're / We're / They're",
      cuesFa: "ضمیر You چه برای یک نفر و چه چند نفر همراه با We و They همیشه are می‌گیرد",
      exampleEn: "You are my friend. | They're in the classroom.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "اول‌شخص مفرد (شکل کامل)",
      leftFormulaEn: "I am a student.",
      rightTitleFa: "مخفف دقیق اول‌شخص",
      rightFormulaEn: "I'm a student.",
      noteFa: "حرف a از am حذف می‌شود و آپاستروف جای آن می‌نشیند.",
    },
    {
      leftTitleFa: "سوم‌شخص مفرد + اسم مفرد",
      leftFormulaEn: "He / She / It is ...",
      rightTitleFa: "مخفف سوم‌شخص + گارد It's",
      rightFormulaEn: "He's / She's / It's (NOT Its)",
      noteFa: "مخفف It is حتماً با آپاستروف (It's) است؛ Its بدون آپاستروف غلط است.",
    },
    {
      leftTitleFa: "مخاطب You (مفرد و جمع) و ضمایر جمع",
      leftFormulaEn: "You / We / They are ...",
      rightTitleFa: "مخفف‌های are با 're",
      rightFormulaEn: "You're / We're / They're",
      noteFa: "در جدول صفحه ۴۹ هر دو کاربرد You (تو و شما) با are صرف می‌شوند.",
    },
    {
      leftTitleFa: "ضمیر مفعولی بعد از فعل و حرف اضافه (ص ۴۸)",
      leftFormulaEn: "Tell me | talk to him",
      rightTitleFa: "اسم جمع پس از many (ص ۴۸)",
      rightFormulaEn: "many friends | many books",
      noteFa: "قواعد پایهٔ جایگاه کلمات در صفحه ۴۸: بعد از فعل/حرف اضافه ضمیر مفعولی و بعد از many اسم جمع می‌آید.",
    },
  ],
  reinforcementItemIds: ["g7-1-2-ref-1", "g7-1-2-ref-2"],
};

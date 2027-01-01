/**
 * ۶ کد خطای سند بالادستی مبحث [g12-1-1] (`grade-12:g12-1-1`) با نردبان راهنمای ۳پله‌ای
 * و بستهٔ بازآموزی «ماتریس ۸ زمان مجهول + ۵ فعل لازم پرتکرار کنکور» با ۳ شاخه و ۴ سطر خالص LTR.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G12_1_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g12-1-1-intransitive-passivized",
    titleFa: "مجهول کردن افعال لازم (ناگذر) مانند happen، occur، take place، arrive و die",
    signalFa: "ساختار نادرست be + P.P. روی افعال جدول ص ۲۷ (was happened، is occurred، was died، were arrived، was taken place)",
    pattern: /\b(?:am|is|are|was|were|be|been|being)\s+(?:happened|occurred|taken\s+place|arrived|died|appeared|disappeared|fallen|risen|belonged)\b/i,
    hints: {
      hint1Fa: "آیا فعل این جمله مفعول می‌پذیرد (می‌توان پرسید «چه چیزی را ...»)؟",
      hint2Fa: "افعال لازم مانند happen، occur، take place، arrive، die و disappear مفعول ندارند و در انگلیسی هرگز مجهول نمی‌شوند.",
      finalAnswerFa: "این فعل باید به صورت معلوم نوشته شود: The accident happened last night. / No problem has occurred yet.",
      ruleSummaryFa: "افعال لازم (۲۸ فعل ص ۲۷، به‌جز understand که متعدی است) هرگز مجهول نمی‌شوند.",
    },
  },
  {
    code: "g12-1-1-missing-be-being-been",
    titleFa: "حذف جزء میانی «be / being / been» در زمان‌های مرکب یا ننوشتن شکل سوم فعل (P.P.)",
    signalFa: "ساختار ناقص در مجهول استمراری/کامل/آینده/ناقص (was make، have built به‌جای have been built، will cleaned، should sent، forced leaving)",
    pattern: /\b(?:was\s+make|will\s+cleaned|should\s+sent|have\s+built|had\s+eaten|has\s+eaten|forced\s+leaving|covered\s+with\s+snow)\b/i,
    hints: {
      hint1Fa: "جمله مجهول است، اما آیا نشانهٔ کاملِ آن زمان (being / been / be) را پیش از شکل سوم فعل آورده‌ای؟",
      hint2Fa: "مجهول استمراری به «being + P.P.»، مجهول کامل به «been + P.P.» و مجهول آینده/ناقص به «be + P.P.» نیاز دارد.",
      finalAnswerFa: "نمونه‌های درست: was being made (گذشته استمراری) · have been built (حال کامل) · should be sent (ناقص).",
      ruleSummaryFa: "در مجهول مرکب، جزء میانی (being / been / be) و شکل سوم فعل (P.P.) هر دو الزامی هستند.",
    },
  },
  {
    code: "g12-1-1-aux-agreement-old-subject",
    titleFa: "تطبیق فعل کمکی با فاعل جملهٔ معلوم به‌جای نائب فاعل جدید",
    signalFa: "ناهماهنگی مفرد/جمع میان نائب فاعل و فعل کمکی (Many apartments has been built، He were seen، The yard were covered)",
    pattern: /\b(?:he\s+were|she\s+were|it\s+were|yard\s+were|apartments\s+has|windows\s+was|advances\s+was)\b/i,
    hints: {
      hint1Fa: "نائب فاعل جدید ابتدای جملهٔ مجهول مفرد است یا جمع؟",
      hint2Fa: "در جملهٔ مجهول، فعل کمکی (is/are، was/were، has/have) باید با نائب فاعل (مفعولِ پیشین که اول جمله آمده) مطابقت کند، نه با کننده‌کار.",
      finalAnswerFa: "نمونه‌های درست: Many apartments have been built · He was seen · The yard was covered with snow.",
      ruleSummaryFa: "شمار فعل کمکی در جملهٔ مجهول همیشه تابع نائب فاعل (ابتدای جملهٔ مجهول) است.",
    },
  },
  {
    code: "g12-1-1-pronoun-case-error",
    titleFa: "تغییر ندادن حالت ضمیر (فاعلی/مفعولی) هنگام جابه‌جایی یا در Who / By whom",
    signalFa: "ضمیر مفعولی در جایگاه فاعل (Him was seen، Me was sent) یا ضمیر فاعلی بعد از by (by they، by he، by who)",
    pattern: /^\s*(?:him|her|them|me|us)\s+(?:was|were|is|are)|\bby\s+(?:he|she|they|i|we|who)\b/i,
    hints: {
      hint1Fa: "ضمایر ابتدای جمله و پس از حرف اضافهٔ «by» را بررسی کن.",
      hint2Fa: "در ابتدای جمله فقط ضمیر فاعلی (I, He, She, We, They) و پس از حرف اضافهٔ «by» فقط ضمیر مفعولی (me, him, her, us, them, whom) می‌آید.",
      finalAnswerFa: "نمونه‌های درست: He was seen in the park (by them). · By whom was this poem written?",
      ruleSummaryFa: "ابتدای جمله = ضمیر فاعلی (He/They)؛ پس از by = ضمیر مفعولی (him/them/whom).",
    },
  },
  {
    code: "g12-1-1-by-instead-of-with-instrument",
    titleFa: "کاربرد «by» به‌جای «with» برای عامل غیرانسان، مادهٔ پوشش‌دهنده یا ابزار",
    signalFa: "الگوهای نادرست مانند covered by snow یا filled by smoke در بافت‌های پوششی منبع",
    pattern: /\b(?:covered|filled)\s+by\s+(?:the\s+)?(?:snow|smoke|water|ice|dust)\b/i,
    hints: {
      hint1Fa: "آیا «snow» (برف) یک عامل انسانی است یا غیرانسان/مادهٔ پوشش‌دهنده؟",
      hint2Fa: "مطابق نکتهٔ کتاب درسی (ص ۲۸)، برای عامل غیرانسان، پوشش یا ابزار در جملهٔ مجهول از حرف اضافهٔ «with» استفاده می‌کنیم.",
      finalAnswerFa: "صورت استاندارد در منبع: The yard was covered with snow.",
      ruleSummaryFa: "برای عامل انسانی ← by؛ برای عامل غیرانسان، مادهٔ پوششی یا ابزار ← with.",
    },
  },
  {
    code: "g12-1-1-question-moves-two-aux",
    titleFa: "جابه‌جا کردن بیش از یک فعل کمکی پیش از فاعل در سؤالی کردن جملهٔ مجهول",
    signalFa: "آوردن have been یا will be یا are being یکجا پیش از نائب فاعل (Have been their names added?)",
    pattern: /^\s*(?:(?:have|has|had)\s+been|(?:will|should|must|can)\s+be|(?:am|is|are|was|were)\s+being)\s+[a-z]+/i,
    hints: {
      hint1Fa: "وقتی جملهٔ مجهول بیش از یک فعل کمکی دارد، کدام‌یک پیش از نائب فاعل می‌آید؟",
      hint2Fa: "طبق نکتهٔ ۱ منبع، در سؤالی کردن مجهول فقط «اولین فعل کمکی» پیش از فاعل می‌آید و بقیه (been / being / be) سر جای خود می‌مانند.",
      finalAnswerFa: "شکل صحیح منبع: Have their names just been added on this list?",
      ruleSummaryFa: "در سؤالی و منفی مجهول، جابه‌جایی یا افزودن not همیشه فقط روی «اولین فعل کمکی» انجام می‌شود.",
    },
  },
];

export const G12_1_1_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: ماتریس ۸ زمان مجهول، ۵ فعل لازم پرتکرار کنکور و نکات سؤالی/ضمیر/with",
  decisionBranches: [
    {
      conditionFa: "۱. خط قرمز افعال لازم (پیش از ساخت مجهول چک کن)",
      choiceEn: "happen, occur, take place, arrive, die -> Active ONLY",
      cuesFa: "اگر فعل مفعول نمی‌پذیرد، تمام گزینه‌های مجهول را فوراً خط بزن و فعل معلوم بنویس",
      exampleEn: "The accident happened last night. | No problem has occurred.",
    },
    {
      conditionFa: "۲. ماتریس ۸ زمان + شمار نائب فاعل جدید",
      choiceEn: "am/is/are, was/were + P.P. | be, being, been + P.P.",
      cuesFa: "قید زمان را با ردیف جدول تطبیق بده و مفرد/جمع را با نائب فاعل چک کن (نه فاعل قبلی)",
      exampleEn: "was being made | have been built | had been eaten | should be sent",
    },
    {
      conditionFa: "۳. نکات کلیدی تست (سؤالی تک‌کمکی، ضمیر، with و being/to be)",
      choiceEn: "1st Aux + Subj + been/being + P.P. | with snow | Passive + to V1",
      cuesFa: "در سؤالی فقط اولین کمکی جابه‌جا می‌شود؛ بعد از by ضمیر مفعولی و برای پوشش غیرانسان with می‌آید",
      exampleEn: "Have their names been added? | covered with snow | forced to leave",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "ماتریس ساختار to be در ۸ زمان + افعال ناقص",
      leftFormulaEn: "is spoken | was built | was being made | have been built | should be sent",
      rightTitleFa: "خطای حذف جزء میانی (be / being / been) یا شکل سوم",
      rightFormulaEn: "NOT: was make | NOT: should sent | NOT: have built (passive)",
      noteFa: "استمراری همیشه being + P.P.، کامل همیشه been + P.P. و آینده/ناقص همیشه be + P.P. دارد.",
    },
    {
      leftTitleFa: "۵ فعل لازم پرتکرار کنکور (همیشه معلوم)",
      leftFormulaEn: "happen, occur, take place, arrive, die -> Active",
      rightTitleFa: "تلهٔ شماره‌یک کنکور (مجهول‌سازی فعل لازم)",
      rightFormulaEn: "NOT: was happened | NOT: is occurred | NOT: were arrived | NOT: was died",
      noteFa: "افعال لازم مفعول ندارند و هرگز مجهول نمی‌شوند (یادآوری: understand متعدی است و مجهول می‌شود).",
    },
    {
      leftTitleFa: "سؤالی تک‌کمکی، تبدیل ضمیر و with غیرانسان",
      leftFormulaEn: "Have their names been added? | He ... by them | covered with snow",
      rightTitleFa: "انتقال دو کمکی، خطای ضمیر یا by برای پوشش",
      rightFormulaEn: "NOT: Have been their names...? | NOT: Him ... by they | NOT: covered by snow",
      noteFa: "فقط اولین فعل کمکی پیش از فاعل می‌آید و پس از by همیشه ضمیر مفعولی (him/her/them/whom) قرار می‌گیرد.",
    },
    {
      leftTitleFa: "مجهول غیرشخصی و بعد از مجهول (نکات ۴ تا ۷)",
      leftFormulaEn: "like being taken | wanted ... to be posted | were forced to leave",
      rightTitleFa: "خلط اسم مصدر یا آوردن V-ing پس از مجهول",
      rightFormulaEn: "NOT: were forced leaving | NOT: looking forward to sending (passive)",
      noteFa: "مجهول اسم مصدر/حرف اضافه = being + P.P.، مجهول مصدر با to = to be + P.P. و بعد از مجهول همیشه to + V1 می‌آید.",
    },
  ],
  reinforcementItemIds: ["g12-1-1-ref-1", "g12-1-1-ref-2"],
};

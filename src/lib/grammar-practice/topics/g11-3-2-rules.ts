/**
 * ۴ کد خطای سند بالادستی مبحث [g11-3-2] (`grade-11:g11-3-2`) با نردبان راهنمای ۳پله‌ای
 * و بستهٔ بازآموزی «آزمون دوپرسشی -ed/-ing و قانون ۱۵ فعل ربطی» با نقشهٔ ۳شاخه‌ای و جدول تقابلی ۴سطری خالص LTR.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G11_3_2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g11-3-2-human-always-ed",
    titleFa: "کلیشهٔ غلط «انسان = همیشه -ed» یا برعکس‌کردن قطبیتِ اثرگذار (-ing) و اثرپذیر (-ed)",
    signalFa: "انتخاب interested به‌جای interesting برای شخص جذاب، یا انتخاب -ing به‌جای -ed برای احساس خود فرد",
    pattern: /\b(?:interested\s+person|bored\s+speaker|frightening\s+when|exciting\s+about|surprising\s+at)\b/i,
    hints: {
      hint1Fa: "در این جمله، شخصِ مورد نظر خودش دچار احساس شده (-ed) یا این حس را در دیگران ایجاد می‌کند (-ing)؟",
      hint2Fa: "صفات -ing هم برای اشیا و هم برای انسانِ اثرگذار به کار می‌روند (My brother is an interesting person)؛ اما برای احساس خودِ فرد (اغلب همراه حرف اضافه مثل interested in / excited about) از -ed استفاده کنید.",
      finalAnswerFa: "نمونه‌های درست: My brother is an interesting person. · He is very excited about going there. · She got frightened.",
      ruleSummaryFa: "آزمون دوپرسشی: ایجادکنندهٔ حس (حتی انسان) = -ing؛ دریافت‌کنندهٔ حس = -ed.",
    },
  },
  {
    code: "g11-3-2-thing-with-ed",
    titleFa: "استفاده از صفت مفعولی (-ed) برای شیء، رویداد یا جملهٔ غیرجاندار",
    signalFa: "الگوهای نادرست مانند The movie was bored، an excited cartoon، confused instructions یا It is not surprised",
    pattern: /\b(?:cartoon\s+is\s+excited|movie\s+was\s+bored|it\s+is\s+not\s+surprised|confused\s+instructions)\b/i,
    hints: {
      hint1Fa: "آیا فیلم، کارتون، خبر یا دستورالعمل خودش می‌تواند احساس هیجان، کسالت یا شگفتی را تجربه کند؟",
      hint2Fa: "اشیا و رویدادها احساس ندارند؛ آن‌ها عاملِ ایجاد احساس در انسان‌ها هستند، پس همیشه صفت فاعیلی (-ing) می‌گیرند.",
      finalAnswerFa: "نمونه‌های درست: the cartoon is exciting · It is not surprising · confusing instructions.",
      ruleSummaryFa: "اشیا و رویدادهای بی‌جان اثرگذارند ← همیشه صفت -ing می‌گیرند، نه -ed.",
    },
  },
  {
    code: "g11-3-2-adverb-after-linking",
    titleFa: "آوردن قید حالت (-ly) پس از افعال ربطی (نقض قانون طلایی صفحهٔ ۹۶)",
    signalFa: "الگوهایی مانند seemed tiredly، became coldly، got amusedly، was frighteningly یا It is not surprisingly",
    pattern: /\b(?:tiredly|tiringly|coldly|amusedly|amusingly|frighteningly|surprisingly|interestingly|boringly|worriedly|worryingly|satisfiedly|excitedly|confusedly|annoyingly)\b/i,
    hints: {
      hint1Fa: "فعلِ پیش از جای خالی (seem / get / become / feel / look / to be) چه نوع فعلی است؟ آیا انجام یک عمل را نشان می‌دهد یا حالت فاعل را؟",
      hint2Fa: "این فعل جزو ۱۵ فعل ربطی منبع است؛ پس از افعال ربطی وضعیتِ فاعل توصیف می‌شود و همیشه «صفت» می‌آید، هرگز قید «-ly» نیاورید.",
      finalAnswerFa: "نمونه‌های درست: My mother seemed tired. · We got amused. · The weather became cold. · It is not surprising.",
      ruleSummaryFa: "قانون طلایی صفحهٔ ۹۶: بعد از ۱۵ فعل ربطی همیشه صفت می‌آید، هرگز قید -ly نمی‌آید.",
    },
  },
  {
    code: "g11-3-2-confused-with-verb-tense",
    titleFa: "اشتباه گرفتن صفت -ed/-ing با فعل ساده/مصدر/اسم، حذف فعل ربطی یا تفضیلی غلط",
    signalFa: "انتخاب فعل ساده (excite / frighten / surprise / tire)، مصدر (to excite)، اسم (excitement) یا حذف فعل ربطی",
    pattern: /^(?:to\s+)?(?:excite|frighten|surprise|tire|bore|amuse|interest|worry|satisfy|confuse|annoy|excitement)$/i,
    hints: {
      hint1Fa: "جای خالی پس از فعل ربطی (is / was / seemed / got) یا پیش از اسم به «صفت» نیاز دارد یا به فعل ساده/اسم؟",
      hint2Fa: "افعال جدول ۱۸تایی صفحهٔ ۹۵ با افزودن پسوند -ed یا -ing به صفت تبدیل می‌شوند؛ پس از افعال ربطی و پیش از اسم، شکل صفتی لازم است و تفضیلی آن‌ها فقط با more است.",
      finalAnswerFa: "نمونه‌های درست: He is very excited · was very frightened · It is not surprising · My brother is an interesting person.",
      ruleSummaryFa: "پس از افعال ربطی و پیش از اسم باید صفت (-ed/-ing) بیاید، نه فعل ساده، مصدر یا اسم.",
    },
  },
];

export const G11_3_2_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: آزمون دوپرسشی «-ed در برابر -ing» و قانون طلایی ۱۵ فعل ربطی",
  decisionBranches: [
    {
      conditionFa: "۱. آزمون دوپرسشی (اثرگذار یا اثرپذیر؟)",
      choiceEn: "Cause of feeling -> -ing | Receiver of feeling -> -ed",
      cuesFa: "اشیا و رویدادها (movie, cartoon, news, it) حس ایجاد می‌کنند ← همیشه -ing؛ انسانِ دارای حس ← -ed",
      exampleEn: "The cartoon is exciting; the children are excited.",
    },
    {
      conditionFa: "۲. استثنای انسان با -ing و نشانهٔ حرف اضافه",
      choiceEn: "Human causing feeling -> -ing | Human feeling -> -ed + prep",
      cuesFa: "انسانِ جذاب/کسل‌کننده = interesting / boring؛ اما همراه in / about / with / of ← -ed",
      exampleEn: "My brother is an interesting person. / interested in physics",
    },
    {
      conditionFa: "۳. فهرست ۱۵ فعل ربطی ← فقط صفت (هرگز -ly)",
      choiceEn: "get, become, turn, go, grow | seem, look, feel, sound, taste, smell, appear | be, remain, stay + Adj",
      cuesFa: "بلافاصله پس از این ۱۵ فعل ربطی، گزینه‌های قیدی (-ly) را خط بزن و صفت بدون -ly بگذار",
      exampleEn: "My mother seemed tired. / We got amused.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "شیء/رویداد اثرگذار (-ing) در برابر احساس انسان (-ed)",
      leftFormulaEn: "The cartoon is exciting. | The children are excited.",
      rightTitleFa: "خطای آوردن -ed برای شیء یا رویداد بی‌جان",
      rightFormulaEn: "NOT: The cartoon is excited. | NOT: It is not surprised.",
      noteFa: "اشیا و موقعیت‌ها نمی‌توانند احساس را تجربه کنند؛ آن‌ها باعث ایجاد احساس می‌شوند و صفت -ing می‌گیرند.",
    },
    {
      leftTitleFa: "استثنای کلیدی: انسانِ اثرگذار (-ing) در برابر اثرپذیر (-ed)",
      leftFormulaEn: "My brother is an interesting person. | He is bored.",
      rightTitleFa: "کلیشهٔ غلط «انسان = همیشه -ed»",
      rightFormulaEn: "NOT: an interested person (for funny) | NOT: a bored speaker",
      noteFa: "برای انسان هر دو حالت ممکن است؛ به سرنخ بافتی دقت کنید که آیا او منبع حس است (-ing) یا دریافت‌کننده (-ed).",
    },
    {
      leftTitleFa: "قانون طلایی ۱۵ فعل ربطی (فقط صفت بدون -ly)",
      leftFormulaEn: "seemed tired | got amused | became very cold",
      rightTitleFa: "خطای رایج قید حالت (-ly) بعد از فعل ربطی",
      rightFormulaEn: "NOT: seemed tiredly | got amusedly | became coldly",
      noteFa: "افعال ربطی حالت فاعل را وصف می‌کنند (مانند علامت =)؛ بنابراین بعد از آن‌ها هرگز قید -ly نمی‌آید.",
    },
    {
      leftTitleFa: "املای صرفی جدول ۱۸ فعل (حذف e و تبدیل y به ied)",
      leftFormulaEn: "amusing, tiring, boring, exciting | worried, satisfied",
      rightTitleFa: "خطای صرفی یا آوردن فعل ساده به‌جای صفت",
      rightFormulaEn: "NOT: boreing, exciteing, worryed | NOT: was frighten",
      noteFa: "پیش از -ing حرف e خاموش حذف می‌شود (excite -> exciting) و پیش از -ed حرف y به ied تبدیل می‌شود (worry -> worried).",
    },
  ],
  reinforcementItemIds: ["g11-3-2-ref-1", "g11-3-2-ref-2"],
};

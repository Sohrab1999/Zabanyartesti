/**
 * ۵ کد خطای اصلی سند بالادستی برای مبحث [g12-1-4] (`grade-12:g12-1-4`)
 * و بستهٔ بازآموزی «۳ نشانهٔ طلایی کلمات ربط + جدول تقابلی ۴سطری خالص LTR».
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G12_1_4_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g12-1-4-so-for-direction-swap",
    titleFa: "جابه‌جایی جهت علت و معلول در «so» و «for» (یا خلط با تضاد)",
    signalFa: "به کار بردن «so» پیش از دلیل یا به کار بردن «for» پیش از نتیجه",
    pattern: /\b(?:upset|heavy|sick)\b[^.?!]{0,30},\s*so\s+(?:he|she|it|they)\s+(?:had|has|was)|\b(?:studied|hungry|long)\b[^.?!]{0,30},\s*for\s+(?:he|she|it|they)\s+(?:passed|ate|took)/i,
    hints: {
      hint1Fa: "ابتدا جهت رابطه را مشخص کن: جملهٔ دوم «نتیجه» است یا «دلیل» جملهٔ اول؟",
      hint2Fa: "«so» به معنای «بنابراین» همیشه پیش از نتیجه می‌آید (علت + , so + نتیجه)، اما «for» هم‌معنای «because» بوده و همیشه پیش از دلیل می‌آید (نتیجه + , for + دلیل).",
      finalAnswerFa: "نمونهٔ صحیح: Saeed studied a lot, so he passed the exam. | My brother was upset, for he had lost all his money.",
      ruleSummaryFa: "پیش از نتیجه ← , so | پیش از دلیل ← , for (= because).",
    },
  },
  {
    code: "g12-1-4-nor-no-inversion",
    titleFa: "رعایت نکردن وارونگی فعل کمکی پس از «, nor» یا مثبت بودن بند نخست",
    signalFa: "ساختارهایی مانند «nor he eats»، «nor she watched»، «nor eats he» یا آوردن «, nor» پس از بند مثبت",
    pattern: /\bnor\s+(?:i|you|he|she|it|we|they)\s+[a-z']+|\bnor\s+(?:eats|watched|sent)\s+(?:he|she|they)\b/i,
    hints: {
      hint1Fa: "حرف ربط «nor» دو شرط ویژه دارد: بند اول منفی باشد و ترتیب جملهٔ دوم پرسشی (وارونه) شود.",
      hint2Fa: "بلافاصله پس از «, nor» باید فعل کمکیِ مثبتِ هم‌زمان (do/does/did/is/are/can) پیش از فاعل بیاید: «nor does he eat»، «nor did they send»، «nor is it».",
      finalAnswerFa: "ساختار صحیح: بند منفی + , nor + فعل کمکی + فاعل + فعل (He doesn't eat cake, nor does he eat biscuits.).",
      ruleSummaryFa: "بند اول منفی + , nor + Aux + Subject + Verb (بدون نفی تکراری).",
    },
  },
  {
    code: "g12-1-4-correlative-mismatch",
    titleFa: "ناهماهنگی در حروف ربط جفتی (Correlative Conjunctions)",
    signalFa: "جفت‌های ناهماهنگ مانند neither ... or، either ... nor، both ... or، not only ... and also یا whether ... and",
    pattern: /\bneither\b[^.?!]{1,40}\b(?:or|and)\b|\beither\b[^.?!]{1,40}\b(?:nor|and)\b|\bboth\b[^.?!]{1,40}\b(?:or|nor)\b|\bnot\s+only\b[^.?!]{1,40}\band\s+also\b/i,
    hints: {
      hint1Fa: "حروف ربط جفتی فقط با زوج اختصاصی خودشان درست هستند؛ بخش اول جمله کدام واژه است؟",
      hint2Fa: "۶ جفت رسمی کتاب را چک کن: both...and | either...or | neither...nor | whether...or | not...but | not only...but also.",
      finalAnswerFa: "جفت‌های صحیح: neither ... nor | either ... or | both ... and | whether ... or | not only ... but also.",
      ruleSummaryFa: "هر ربطی جفتی فقط زوج خودش را می‌پذیرد (neither→nor، either→or، both→and، not only→but also).",
    },
  },
  {
    code: "g12-1-4-comma-after-fanboys",
    titleFa: "گذاشتن کاما پس از حرف ربط FANBOYS به‌جای پیش از آن (یا حذف کاما میان دو جملهٔ کامل)",
    signalFa: "نگارش نادرست «so, he ate...» یا «but, she went...» به‌جای «, so he ate...»",
    pattern: /(?<!,)\s+(?:for|and|nor|but|or|yet|so),\s+[a-z]/i,
    hints: {
      hint1Fa: "در نگارش جملهٔ مرکب، جایگاه کاما پیش از حرف ربط FANBOYS است یا بعد از آن؟",
      hint2Fa: "میان دو جملهٔ کامل (هر دو دارای فاعل و فعل)، کاما همیشه دقیقاً «پیش از» حرف ربط قرار می‌گیرد (Clause 1, so Clause 2) و پس از حرف ربط کاما نمی‌گذاریم.",
      finalAnswerFa: "نقطه‌گذاری استاندارد: He was very hungry, so he ate all the food.",
      ruleSummaryFa: "در جملهٔ مرکب: بند ۱ + کاما + FANBOYS + بند ۲ (نه FANBOYS + کاما).",
    },
  },
  {
    code: "g12-1-4-although-with-but",
    titleFa: "تداخل فارسی («اگرچه ... اما ...»): آوردن هم‌زمان although / though / even though و but",
    signalFa: "ساختارهایی مانند «Although it was raining, but we went...» یا «Even though ..., but ...»",
    pattern: /\b(?:even\s+though|although|though)\b[^.?!]{2,100}\bbut\b/i,
    hints: {
      hint1Fa: "در فارسی می‌گوییم «اگرچه ... اما ...»، اما آیا در انگلیسی آوردن هم‌زمان although و but مجاز است؟",
      hint2Fa: "در انگلیسی فقط یکی از این دو را به کار می‌بریم: یا «Although/Even though ..., Subject ...» بدون but، یا «..., but ...» بدون although.",
      finalAnswerFa: "جملهٔ صحیح: Although it was raining heavily, we went to the stadium.",
      ruleSummaryFa: "با although / though / even though هرگز «but» نمی‌آوریم.",
    },
  },
];

export const G12_1_4_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: ۳ نشانهٔ طلایی کلمات ربط همپایه‌ساز و جفتی (نگارش درس ۱)",
  decisionBranches: [
    {
      conditionFa: "۱. جهت رابطهٔ معنایی و نقطه‌گذاری FANBOYS (علت/نتیجه/تضاد/انتخاب)",
      choiceEn: "Clause 1, so (result) | , for (cause) | , but / , yet (contrast) | , or (choice)",
      cuesFa: "کاما همیشه پیش از FANBOYS می‌آید؛ «so» پیش از نتیجه، «for» پیش از دلیل و «yet» برای تضاد غیرمنتظره",
      exampleEn: "Saeed studied hard, so he passed; his brother was upset, for he lost his keys.",
    },
    {
      conditionFa: "۲. قانون ویژهٔ وارونگی پس از «, nor»",
      choiceEn: "Negative Clause 1, nor + Aux (do/does/did/is/can) + Subject + Verb",
      cuesFa: "همیشه بند اول منفی است و پس از «, nor» فعل کمکیِ مثبت پیش از فاعل قرار می‌گیرد",
      exampleEn: "She didn't read the book, nor did she watch the movie.",
    },
    {
      conditionFa: "۳. ۶ جفت ربطی ثابت و قانون «although» بدون «but»",
      choiceEn: "both...and | either...or | neither...nor | whether...or | not only...but also | Although..., S+V",
      cuesFa: "زوج هر ربطی جفتی را حفظ کن و در جملهٔ دارای although/though/even though هرگز «but» نیاور",
      exampleEn: "Although it was raining heavily, we went to the stadium.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "جهت درست «so» و «for»",
      leftFormulaEn: "Cause, so Result | Result, for (= because) Cause",
      rightTitleFa: "برعکس کردن علت و معلول",
      rightFormulaEn: "NOT: Result, so Cause | NOT: Cause, for Result",
      noteFa: "برای تشخیص فوری، جای «for» واژهٔ because بگذار؛ اگر جمله معنادار شد «for» درست است.",
    },
    {
      leftTitleFa: "وارونگی اجباری پس از «, nor»",
      leftFormulaEn: "He doesn't eat cake, nor does he eat biscuits.",
      rightTitleFa: "ترتیب خبری یا بند اول مثبت",
      rightFormulaEn: "NOT: ..., nor he eats biscuits | NOT: Positive clause, nor did he...",
      noteFa: "فقط حرف ربط «nor» پس از خود ترتیب پرسشی (فعل کمکی + فاعل) و بند نخست منفی می‌خواهد.",
    },
    {
      leftTitleFa: "۶ حرف ربط جفتی هماهنگ",
      leftFormulaEn: "both...and | either...or | neither...nor | whether...or | not only...but also",
      rightTitleFa: "بهم‌ریختگی زوج جفتی‌ها",
      rightFormulaEn: "NOT: neither...or | NOT: either...nor | NOT: not only...and also",
      noteFa: "در آزمون‌های نگارش و تست، یکی از رایج‌ترین تله‌ها جابه‌جایی زوجِ neither/either/not only است.",
    },
    {
      leftTitleFa: "نقطه‌گذاری FANBOYS و «although» بدون «but»",
      leftFormulaEn: "Clause 1, so Clause 2 | Although Clause 1, Clause 2",
      rightTitleFa: "کاما پس از FANBOYS یا تداخل فارسی although+but",
      rightFormulaEn: "NOT: Clause 1 so, Clause 2 | NOT: Although Clause 1, but Clause 2",
      noteFa: "کاما همیشه پیش از FANBOYS می‌آید و با although/though/even though هرگز «but» به کار نمی‌رود.",
    },
  ],
  reinforcementItemIds: ["g12-1-4-ref-1", "g12-1-4-ref-2"],
};

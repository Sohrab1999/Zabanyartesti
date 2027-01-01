/**
 * ۴ کد خطای اصلی سند بالادستی + تفکیک خطای زمان فعل از خطای هم‌آیندی برای مبحث [g12-1-3] (`grade-12:g12-1-3`)
 * و بستهٔ بازآموزی «۳ نشانهٔ طلایی هم‌آیندی + جدول تقابلی ۴سطری خالص LTR».
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G12_1_3_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g12-1-3-make-do-swap",
    titleFa: "جابه‌جا کردن make و do به‌سبب ترجمهٔ یکسان «انجام دادن / کردن» در فارسی",
    signalFa: "الگوهایی مانند do a mistake / noise / suggestion / dialogue یا make homework / exercise / experiment",
    pattern: /\b(?:do|does|did)\s+(?:a\s+)?(?:mistake|noise|suggestion|dialogue|voyage|movie)\b|\b(?:make|makes|made)\s+(?:my\s+|your\s+|his\s+|her\s+)?(?:homework|exercise|experiment)\b/i,
    hints: {
      hint1Fa: "این اسم در جدول هم‌آیندی‌های کتاب با «make» می‌آید یا با «do»؟",
      hint2Fa: "تکلیف، ورزش و آزمایش با «do» می‌آیند (do homework/exercise/experiment)؛ اما اشتباه، سر و صدا، پیشنهاد، گفت‌وگو و سفر دریایی با «make» هم‌آیندند.",
      finalAnswerFa: "ترکیب درست: make a mistake / noise / suggestion / dialogue / voyage · do homework / exercise / experiment.",
      ruleSummaryFa: "تکلیف/ورزش/آزمایش ← do | اشتباه/سر و صدا/پیشنهاد/گفت‌وگو/فیلم ← make.",
    },
  },
  {
    code: "g12-1-3-intensifier-swap",
    titleFa: "خلط صفت‌های تشدیدکننده و سرعت (heavy در برابر strong؛ fast در برابر quick)",
    signalFa: "ناهماهنگی صفت با اسم در strong rain/snow، heavy wind، quick food یا fast meal",
    pattern: /\bstrong\s+(?:rain|snow)\b|\bheavy\s+wind\b|\bquick\s+food\b|\bfast\s+meal\b/i,
    hints: {
      hint1Fa: "در فارسی هر دو را «شدید» یا «سریع» می‌گوییم، اما جفتِ انگلیسیِ این اسم کدام صفت است؟",
      hint2Fa: "باران و برف با «heavy» و باد با «strong» می‌آیند؛ همچنین غذای آماده «fast food» و وعدهٔ زودپخت «quick meal» است.",
      finalAnswerFa: "صورت استاندارد: heavy rain / snow · strong wind · fast food · quick meal.",
      ruleSummaryFa: "باران و برف ← heavy | باد ← strong | غذای آماده ← fast food | غذای زودپخت ← quick meal.",
    },
  },
  {
    code: "g12-1-3-literal-persian-verb",
    titleFa: "انتخاب فعلِ ترجمه‌تحت‌اللفظی از فارسی به‌جای فعل اختصاصی انگلیسی",
    signalFa: "الگوهایی مانند get photos/temperature، give attention، ride a plane، cook a cake یا cry into tears",
    pattern: /\b(?:get|got)\s+(?:photos|temperature|turn)\b|\b(?:give|gave)\s+(?:attention|toll)\b|\b(?:ride|rode)\s+(?:a|the)\s+plane\b|\b(?:cook|cooked)\s+(?:a|the)\s+cake\b/i,
    hints: {
      hint1Fa: "این عبارت را کلمه‌به‌کلمه از فارسی ترجمه کرده‌ای؛ فعل اختصاصی آن در جدول هم‌آیندی‌های کتاب کدام است؟",
      hint2Fa: "برای عکس، تب و نوبت از «take»، برای توجه و عوارض از «pay»، برای هواپیما از «board»، برای کیک از «bake» و برای به گریه افتادن از «burst into tears» استفاده می‌کنیم.",
      finalAnswerFa: "هم‌آیندی‌های صحیح: take photos / temperature · pay attention to / toll · board a plane · bake a cake · burst into tears.",
      ruleSummaryFa: "از ترجمهٔ کلمه‌به‌کلمهٔ فارسی (گرفتن=get، دادن=give، سوار شدن=ride) بپرهیز و فعل اختصاصی جدول را به کار ببر.",
    },
  },
  {
    code: "g12-1-3-wrong-preposition",
    titleFa: "انتخاب حرف اضافهٔ نادرست در هم‌آیندی‌های حرف‌اضافه‌ای ثابت",
    signalFa: "عبارت‌هایی مانند rich of، emphasis in/at، with heart، forgive ... about، access of یا in accident",
    pattern: /\brich\s+(?:of|from)\b|\bemphasis\s+(?:in|at|about)\b|\b(?:with|from)\s+heart\b|\bforgive\s+\w+\s+(?:about|from)\b|\baccess\s+(?:of|in)\b|\bin\s+accident\b/i,
    hints: {
      hint1Fa: "واژهٔ اصلی درست است، اما حرف اضافهٔ ثابتِ همراه آن را دوباره بررسی کن.",
      hint2Fa: "هم‌آیندی‌های حرف‌اضافه‌ای شکل ثابت دارند: be rich in، put emphasis on، pay attention to، have access to، forgive sb for sth، by heart و by accident.",
      finalAnswerFa: "حرف اضافهٔ صحیح را جایگزین کن: be rich in · put emphasis on · by heart · by accident · forgive sb for sth · have access to.",
      ruleSummaryFa: "در هم‌آیندی‌های حرف‌اضافه‌ای تغییر حرف اضافه غلط است: rich in | emphasis on | access to | by heart.",
    },
  },
  {
    code: "g12-1-3-verb-tense-form",
    titleFa: "انتخاب هم‌آیندی درست اما نیاز به اصلاح زمانِ فعل (تفکیک زمان از هم‌آیندی)",
    signalFa: "نوشتن شکل پایهٔ فعلِ هم‌آیندِ درست (مانند make) در جملهٔ دارای نشانهٔ گذشته (Yesterday)",
    hints: {
      hint1Fa: "آفرین! انتخاب هم‌آیندی «make a mistake» کاملاً درست است؛ اما به نشانهٔ زمان ابتدای جمله (Yesterday) نگاه کن.",
      hint2Fa: "هم‌آیندی را درست تشخیص دادی و مشکل فقط زمان فعل است: چون قید گذشتهٔ Yesterday داریم، باید شکل گذشتهٔ فعل هم‌آیند یعنی «made» را بنویسی.",
      finalAnswerFa: "شکل گذشتهٔ صحیح همین هم‌آیندی: Yesterday, Reza made a serious mistake...",
      ruleSummaryFa: "انتخاب واژهٔ هم‌آیند درست بود؛ در جملهٔ واقعی باید زمان فعل هم‌آیند را نیز با زمان جمله هماهنگ کرد (make → made).",
    },
  },
];

export const G12_1_3_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: ۳ نشانهٔ طلایی هم‌آیندی‌ها (جدول ۸۳ردیفی صفحات ۱۶ و ۱۷)",
  decisionBranches: [
    {
      conditionFa: "۱. تفکیک make و do در هم‌آیندی‌های «فعل + اسم»",
      choiceEn: "make: mistake, noise, suggestion, voyage | do: homework, exercise, experiment",
      cuesFa: "تکلیف، ورزش و آزمایش همیشه با do می‌آیند؛ اشتباه، سر و صدا، پیشنهاد و گفت‌وگو با make",
      exampleEn: "Do your homework carefully and do not make a mistake.",
    },
    {
      conditionFa: "۲. تقابل صفت‌های شدت/سرعت و افعال اختصاصی انگلیسی",
      choiceEn: "heavy rain/snow | strong wind | fast food vs quick meal | take/pay/board/bake",
      cuesFa: "ترجمهٔ تحت‌اللفظی فارسی (شدید/سریع/گرفتن/دادن/سوار شدن) را کنار بگذار و جفت اختصاصی را انتخاب کن",
      exampleEn: "We boarded the plane on time despite the heavy rain and strong wind.",
    },
    {
      conditionFa: "۳. حفظ حرف اضافهٔ ثابت در ساختارهای حرف‌اضافه‌ای",
      choiceEn: "be rich in | put emphasis on | pay attention to | by heart | forgive sb for",
      cuesFa: "حرف اضافهٔ هر هم‌آیندی ثابت است و با حدس از فارسی (of / with / in) جایگزین نمی‌شود",
      exampleEn: "Our country is rich in natural resources and students learn poems by heart.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "تفکیک make و do در جدول کتاب",
      leftFormulaEn: "make a mistake / noise / suggestion | do homework / exercise / experiment",
      rightTitleFa: "ترجمهٔ یکسان «انجام دادن» از فارسی",
      rightFormulaEn: "NOT: do a mistake / noise | NOT: make homework / exercise",
      noteFa: "در فارسی هر دو را «انجام دادن/کردن» می‌گوییم، اما جفت انگلیسی هر اسم در جدول منبع ثابت است.",
    },
    {
      leftTitleFa: "تقابل heavy/strong و fast/quick",
      leftFormulaEn: "heavy rain / snow | strong wind | fast food | quick meal",
      rightTitleFa: "جابه‌جایی صفت‌های «شدید» و «سریع»",
      rightFormulaEn: "NOT: strong rain / snow | NOT: heavy wind | NOT: quick food / fast meal",
      noteFa: "باران و برف با heavy، باد با strong، غذای آماده با fast و وعدهٔ زودپخت خانگی با quick می‌آید.",
    },
    {
      leftTitleFa: "افعال اختصاصی در برابر ترجمهٔ تحت‌اللفظی",
      leftFormulaEn: "take photos / temperature | pay attention / toll | board a plane | bake a cake",
      rightTitleFa: "افعال عمومی ترجمه‌شده از فارسی",
      rightFormulaEn: "NOT: get photos / temperature | NOT: give attention | NOT: ride a plane | NOT: cook a cake",
      noteFa: "در آزمون کنکور و کلوزتست، گزینه‌های تله معمولاً دقیقاً ترجمهٔ کلمه‌به‌کلمه از فارسی هستند.",
    },
    {
      leftTitleFa: "حرف اضافهٔ ثابت در هم‌آیندی‌ها",
      leftFormulaEn: "be rich in | put emphasis on | by heart | by accident | forgive sb for | access to",
      rightTitleFa: "تغییر حرف اضافه بر پایهٔ فارسی",
      rightFormulaEn: "NOT: rich of | NOT: emphasis in | NOT: with heart | NOT: forgive about | NOT: access of",
      noteFa: "هم‌آیندی‌های حرف‌اضافه‌ای را به‌صورت یک بستهٔ واحد (با حرف اضافه‌شان) به خاطر بسپار.",
    },
  ],
  reinforcementItemIds: ["g12-1-3-ref-1", "g12-1-3-ref-2"],
};

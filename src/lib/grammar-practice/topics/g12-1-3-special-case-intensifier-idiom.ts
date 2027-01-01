/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۱ برای مبحث [g12-1-3] (`grade-12:g12-1-3`):
 * تقابل‌های فریبندهٔ صفت‌ها (`heavy/strong`، `fast/quick`)، هم‌آیندی‌های اصطلاحی
 * (`spare no pain/pains`، `hard of hearing`، `burst into tears`) و ۴ جفت دوگانهٔ رسمی جدول منبع.
 */

import type { SpecialCaseModule } from "../module-types";

export const G12_1_3_SPECIAL_CASE_INTENSIFIER_IDIOM: SpecialCaseModule = {
  id: "g12-1-3-sc-intensifier-idiom",
  titleFa: "مورد ویژه ۱: تقابل heavy/strong و fast/quick، اصطلاحات فریبنده و ۴ جفت دوگانهٔ جدول",
  sourceRefFa: "کتاب جامع Vision Three — درس ۱، صفحات ۱۶ و ۱۷ (`grammar.ts` خطوط ۷۹۴–۸۸۵)",
  generalRuleFa:
    "در حالت کلی، هر هم‌آیندی انگلیسی از یک جفت واژهٔ قراردادیِ ثابت تشکیل می‌شود و جایگزین کردن یکی از اجزای آن با مترادف ظاهریِ ترجمه‌شده از فارسی (مانند strong rain یا quick food) عبارت را غیرطبیعی و غلط می‌کند.",
  specialConditionFa:
    "سه گروه ویژه در جدول منبع نیازمند توجه مضاعف هستند: (۱) صفات تشدیدکننده و سرعت با ترجمهٔ فارسی مشترک («شدید / سریع»): برای باران و برف همیشه «heavy rain / snow» ولی برای باد «strong wind»؛ برای غذای آماده «fast food» ولی برای وعدهٔ زودپخت «quick meal»؛ (۲) هم‌آیندی‌های اصطلاحی با معنای غیرتحت‌اللفظی: «spare no pain / pains» (از هیچ تلاشی دریغ نکردن — نه درد!)، «hard of hearing» (کم‌شنوا) و «burst into tears» (ناگهان به گریه افتادن)؛ (۳) چهار جفتی که در خود جدول منبع دو معادل جایگزینِ کاملاً مجاز دارند: «produce / make a movie»، «tell / narrate a story»، «geographical position / location» و «all over / around the world».",
  generalLabelFa: "هم‌آیندی یکتا بدون معادل جایگزین (جایگزینی مترادف فارسی غلط است)",
  specialLabelFa: "heavy/strong & fast/quick | اصطلاحات غیرتحت‌اللفظی | ۴ جفت دوگانهٔ مجاز منبع",
  comparisons: [
    {
      generalEn: "heavy rain / heavy snow | fast food (ready-made food)",
      specialEn: "strong wind | quick meal (e.g., fried eggs cooked quickly)",
      noteFa: "برگرفته از خطوط ۷۹۶، ۸۲۹، ۸۴۳ و ۸۴۸ منبع: در فارسی هر دو «شدید / سریع» ترجمه می‌شوند، اما در انگلیسی جفت صفت هر اسم متفاوت است.",
      origin: "textbook",
    },
    {
      generalEn: "literal words: pain | hard | burst",
      specialEn: "spare no pain (pains) | hard of hearing | burst into tears",
      noteFa: "ردیف‌های ۸۱۰، ۸۴۶ و ۸۵۴ منبع: spare no pain = از هیچ تلاشی دریغ نکردن (نه درد!)، hard of hearing = کم‌شنوا و burst into tears = ناگهان به گریه افتادن.",
      origin: "textbook",
    },
    {
      generalEn: "make a mistake (only make, not do)",
      specialEn: "produce / make a movie | tell / narrate a story | all over / around the world",
      noteFa: "ردیف‌های ۸۰۳، ۸۰۷، ۸۰۹ و ۸۶۳ منبع: در این چهار مورد خاص، هر دو معادل ثبت‌شده در جدول کتاب کاملاً درست و پذیرفته هستند.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g12-1-3-sc1-diag",
    format: "mcq",
    difficulty: "hard",
    origin: "supplementary",
    promptFa: "جفت درست هر دو جملهٔ زیر را با توجه به عبارت اصطلاحی کتاب و صفت صحیح باران انتخاب کنید:",
    promptEn: "(a) He spared no ___ to help his family. / (b) Because of the ___, we drove slowly.",
    cueHighlight: "spare no pain (دریغ نکردن، نه time/money) | باران شدید ← heavy rain (نه strong rain)",
    options: [
      "pain / heavy rain",
      "pain / strong rain",
      "money / heavy rain",
      "time / strong rain",
    ],
    acceptedAnswers: ["pain / heavy rain"],
    optionErrorMap: {
      1: "g12-1-3-intensifier-swap",
      2: "g12-1-3-literal-persian-verb",
      3: "g12-1-3-intensifier-swap",
    },
    correctReasonFa:
      "عبارت ثابت جدول کتاب برای «از هیچ تلاشی دریغ نکردن» «spare no pain» (و در انگلیسی معیار نیز spare no pains / efforts) و ترکیب باران شدید «heavy rain» است.",
    fullSentenceEn: "He spared no pain to help his family. / Because of the heavy rain, we drove slowly.",
  },
  focusedHintFa:
    "سه چک سریع: (۱) باران/برف ← heavy، باد ← strong؛ (۲) غذای آماده ← fast food، غذای زودپخت ← quick meal؛ (۳) «دریغ نکردن» ← spare no pain (یا pains) و «کم‌شنوا» ← hard of hearing.",
  consolidationItems: [
    {
      id: "g12-1-3-sc1-c1",
      format: "mcq",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۱ (تقابل هم‌زمان quick meal / fast food و strong wind):",
      promptEn: "We prepared a ___ meal at home instead of buying ___ food, because a ___ wind was blowing outside.",
      cueHighlight: "وعدهٔ زودپخت خانگی ← quick meal | غذای آماده ← fast food | باد شدید ← strong wind",
      options: [
        "quick / fast / strong",
        "fast / quick / strong",
        "quick / fast / heavy",
        "fast / quick / heavy",
      ],
      acceptedAnswers: ["quick / fast / strong"],
      optionErrorMap: {
        1: "g12-1-3-intensifier-swap",
        2: "g12-1-3-intensifier-swap",
        3: "g12-1-3-intensifier-swap",
      },
      correctReasonFa:
        "غذای زودپخت خانگی «quick meal»، غذای آماده «fast food» و باد شدید «strong wind» است.",
      fullSentenceEn: "We prepared a quick meal at home instead of buying fast food, because a strong wind was blowing outside.",
    },
    {
      id: "g12-1-3-sc1-c2",
      format: "fill-blank",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۲ (هم‌آیندی اصطلاحی ردیف ۸۵۴ منبع برای «کم‌شنوا / مشکل شنوایی داشتن»):",
      promptEn: "My grandfather is ___ of hearing, so please speak slowly and clearly.",
      cueHighlight: "هم‌آیندی ثابت کتاب برای مشکل شنوایی: hard of hearing",
      acceptedAnswers: ["hard"],
      itemErrorRules: [
        { errorCode: "g12-1-3-intensifier-swap", exactWrong: ["heavy", "strong", "weak"], pattern: /^(?:heavy|strong|weak)$/i },
        { errorCode: "g12-1-3-literal-persian-verb", exactWrong: ["bad", "low", "poor"], pattern: /^(?:bad|low|poor)$/i },
      ],
      correctReasonFa:
        "هم‌آیندی ثابت جدول کتاب برای «کم‌شنوا / دارای مشکل شنوایی» عبارت «hard of hearing» است.",
      fullSentenceEn: "My grandfather is hard of hearing, so please speak slowly and clearly.",
    },
    {
      id: "g12-1-3-sc1-c3",
      format: "fill-blank",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۳ (پذیرش هر دو معادل رسمی ردیف ۸۰۳ جدول کتاب برای «تولید فیلم»):",
      promptEn: "The young director hopes to ___ a movie about Iran's geographical location.",
      cueHighlight: "در ردیف ۸۰۳ جدول منبع هر دو فعل produce و make پذیرفته هستند (ولی do غلط است)",
      acceptedAnswers: ["produce", "make"],
      itemErrorRules: [
        { errorCode: "g12-1-3-make-do-swap", exactWrong: ["do"], pattern: /^do$/i },
        { errorCode: "g12-1-3-literal-persian-verb", exactWrong: ["build", "create", "take"], pattern: /^(?:build|create|take)$/i },
      ],
      correctReasonFa:
        "ردیف ۸۰۳ جدول کتاب هر دو هم‌آیندی «produce a movie» و «make a movie» را رسمی و مجاز می‌داند و سامانه هر دو را درست می‌پذیرد.",
      fullSentenceEn: "The young director hopes to produce / make a movie about Iran's geographical location.",
    },
  ],
};

/**
 * دو چرخهٔ ۶مرحله‌ای استثناهای منبع برای مبحث [l1-g2] (`vision-one:l1-g2`):
 * ۱) انتخاب a / an بر اساس اولین آوای تلفظ‌شده (`an hour` ↔ `a unit / a one-penny coin` — خط ۱۴۷)
 * ۲) جمع‌های استثنای جدول منبع (`roofs, beliefs, pianos` و مفرد/جمع یکسان `sheep, series, species` — خطوط ۱۳۶، ۱۳۹، ۱۴۱)
 */

import type { SpecialCaseModule } from "../types";

export const V1_L1_G2_SPECIAL_CASES: readonly SpecialCaseModule[] = [
  {
    id: "v1-l1-g2-sc-phonetic-article",
    titleFa: "استثنای ۱: انتخاب a / an بر اساس اولین «آوا» نه حرف نوشتاری",
    sourceRefFa: "برگرفته از نکتهٔ حروف تعریف a / an کتاب Vision 1 (درس ۱، خط ۱۴۷)",
    generalRuleFa:
      "به‌طور ظاهری معمولاً گفته می‌شود پیش از حروف صدادار نوشتاری (a, e, i, o, u) از an و پیش از سایر حروف از a استفاده می‌شود.",
    specialConditionFa:
      "اما معیار واقعی در انگلیسی «اولین صدای تلفظ‌شده» است نه حرف نوشتاری! اگر h خاموش باشد (hour, honest) با صدای صدادار شروع می‌شود ← an؛ و اگر u یا o با صدای بی‌صدای /j/ یا /w/ تلفظ شود (unit, university, one-penny) ← a.",
    generalLabelFa: "تطابق ظاهری با حرف:",
    specialLabelFa: "استثنای آوایی (تلفظ اول):",
    comparisons: [
      {
        generalEn: "a house",
        specialEn: "an hour",
        noteFa: "در hour حرف h خوانده نمی‌شود و واژه با صدای صدادار /aʊ/ آغاز می‌شود ← an hour.",
        origin: "textbook",
      },
      {
        generalEn: "an umbrella",
        specialEn: "a unit",
        noteFa: "در umbrella حرف u صدای /ʌ/ دارد (an)، اما در unit صدای بی‌صدای /j/ دارد ← a unit.",
        origin: "textbook",
      },
      {
        generalEn: "an orange",
        specialEn: "a one-penny coin",
        noteFa: "واژهٔ one با صدای بی‌صدای /w/ تلفظ می‌شود (مثل won)، بنابراین a one-penny coin درست است.",
        origin: "textbook",
      },
    ],
    diagnosticItem: {
      id: "v1-l1-g2-sc1-diag",
      difficulty: "medium",
      format: "mcq",
      origin: "textbook",
      promptEn: "Choose the correct articles: ___ hour / ___ unit / ___ umbrella / ___ one-penny coin",
      promptFa: "بر پایهٔ اولین صدای تلفظ‌شده، ترکیب درست هر ۴ عبارت منبع را انتخاب کنید.",
      cueHighlight: "hour · unit · umbrella · one-penny coin",
      options: ["an / a / an / a", "a / an / an / an", "an / an / an / a", "a / a / an / an"],
      acceptedAnswers: ["an / a / an / a"],
      optionErrorMap: { 1: "l1g2-a-an-by-letter-not-sound", 2: "l1g2-a-an-by-letter-not-sound", 3: "l1g2-a-an-by-letter-not-sound" },
      correctReasonFa: "تلفظ آغازین تعیین‌کننده است: an hour (/aʊ/)، a unit (/j/)، an umbrella (/ʌ/) و a one-penny coin (/w/).",
      fullSentenceEn: "an hour / a unit / an umbrella / a one-penny coin",
    },
    focusedHintFa:
      "تلفظ اول هر واژه را با صدای بلند بسنجید: hour (h خاموش ← an)، unit (صدای /j/ ← a)، umbrella (صدای /ʌ/ ← an) و one-penny (صدای /w/ ← a).",
    consolidationItems: [
      {
        id: "v1-l1-g2-sc1-c1",
        difficulty: "medium",
        format: "fill-blank",
        origin: "supplementary",
        promptEn: "She studies at ___ (a / an) university in Shiraz.",
        promptFa: "با توجه به تلفظ آغازین university، حرف تعریف مناسب را بنویسید.",
        cueHighlight: "university (/juː/)",
        acceptedAnswers: ["a"],
        itemErrorRules: [{ errorCode: "l1g2-a-an-by-letter-not-sound", exactWrong: ["an"] }],
        correctReasonFa: "واژهٔ university با صدای بی‌صدای /j/ شروع می‌شود (مانند unit)؛ پس a درست است.",
        fullSentenceEn: "She studies at a university in Shiraz.",
      },
      {
        id: "v1-l1-g2-sc1-c2",
        difficulty: "medium",
        format: "fill-blank",
        origin: "supplementary",
        promptEn: "Ali is ___ (a / an) honest student in our class.",
        promptFa: "با توجه به خاموش بودن حرف h در honest، حرف تعریف درست را بنویسید.",
        cueHighlight: "honest (h خاموش)",
        acceptedAnswers: ["an"],
        itemErrorRules: [{ errorCode: "l1g2-a-an-by-letter-not-sound", exactWrong: ["a"] }],
        correctReasonFa: "حرف h در honest تلفظ نمی‌شود و واژه با صدای صدادار شروع می‌شود؛ بنابراین an درست است.",
        fullSentenceEn: "Ali is an honest student in our class.",
      },
    ],
  },
  {
    id: "v1-l1-g2-sc-plural-exceptions",
    titleFa: "استثنای ۲: جمع‌های استثنا (roofs / beliefs / pianos) و مفرد/جمع یکسان (sheep / species)",
    sourceRefFa: "برگرفته از جدول ۸گانهٔ جمع بستن کتاب Vision 1 (درس ۱، خطوط ۱۳۶، ۱۳۹ و ۱۴۱)",
    generalRuleFa:
      "در قواعد عمومی جدول کتاب، اسامی ختم به f/fe به -ves تبدیل می‌شوند (knives)، اسامی صامت+o پسوند -es می‌گیرند (tomatoes) و اغلب اسامی برای جمع -s می‌گیرند.",
    specialConditionFa:
      "اما در استثناهای جدول منبع: roofs و beliefs و pianos فقط -s می‌گیرند (هرگز rooves یا pianoes نمی‌شوند) و sheep / series / species در مفرد و جمع دقیقاً یکسان‌اند (هرگز sheeps نمی‌شوند).",
    generalLabelFa: "قاعدهٔ عمومی جدول:",
    specialLabelFa: "استثنای جدول منبع:",
    comparisons: [
      {
        generalEn: "knives",
        specialEn: "roofs",
        noteFa: "برخلاف knife → knives، واژه‌های roof و belief در جدول منبع فقط -s می‌گیرند: roofs / beliefs.",
        origin: "textbook",
      },
      {
        generalEn: "tomatoes",
        specialEn: "pianos",
        noteFa: "برخلاف tomato → tomatoes، واژهٔ piano استثنای جدول منبع است و فقط -s می‌گیرد: pianos.",
        origin: "textbook",
      },
      {
        generalEn: "cows",
        specialEn: "sheep",
        noteFa: "واژه‌های sheep، series و species مفرد و جمع یکسان دارند و هیچ‌گاه -s نمی‌گیرند.",
        origin: "textbook",
      },
    ],
    diagnosticItem: {
      id: "v1-l1-g2-sc2-diag",
      difficulty: "medium",
      format: "mcq",
      origin: "textbook",
      promptEn: "Choose the exact plural forms for {knife, roof, tomato, piano, mouse, sheep}:",
      promptFa: "شکل جمع دقیق هر ۶ واژهٔ جدول منبع را بدون خطای تعمیم انتخاب کنید.",
      cueHighlight: "knife · roof · tomato · piano · mouse · sheep",
      options: [
        "knives, roofs, tomatoes, pianos, mice, sheep",
        "knives, rooves, tomatoes, pianoes, mice, sheeps",
        "knifes, roofs, tomatos, pianos, mouses, sheep",
        "knives, roofs, tomatoes, pianoes, mouses, sheeps",
      ],
      acceptedAnswers: ["knives, roofs, tomatoes, pianos, mice, sheep"],
      optionErrorMap: { 1: "l1g2-plural-f-o-y-rule", 2: "l1g2-plural-f-o-y-rule", 3: "l1g2-plural-f-o-y-rule" },
      correctReasonFa: "ترکیب دقیق جدول منبع: knives (f→ves)، roofs و pianos (استثنای فقط -s)، tomatoes (-es)، mice (بی‌قاعده) و sheep (یکسان).",
      fullSentenceEn: "knives, roofs, tomatoes, pianos, mice, sheep",
    },
    focusedHintFa:
      "باقاعده‌ها (knives، tomatoes) و بی‌قاعده (mice) را از استثناهای جدول منبع جدا کنید: roofs و pianos فقط -s می‌گیرند و sheep بدون تغییر می‌ماند.",
    consolidationItems: [
      {
        id: "v1-l1-g2-sc2-c1",
        difficulty: "hard",
        format: "fill-blank",
        origin: "supplementary",
        promptEn: 'Fix the mistake in "There are ten sheeps and two pianoes." → There are ___.',
        promptFa: "هر دو خطای جمع بستن را اصلاح کنید و عبارت درست را بنویسید.",
        cueHighlight: "sheeps · pianoes",
        acceptedAnswers: ["ten sheep and two pianos", "10 sheep and 2 pianos"],
        itemErrorRules: [{
          errorCode: "l1g2-plural-f-o-y-rule",
          exactWrong: [
            "ten sheeps and two pianoes", "ten sheeps and two pianos", "ten sheep and two pianoes",
            "10 sheeps and 2 pianoes", "10 sheeps and 2 pianos", "10 sheep and 2 pianoes",
          ],
        }],
        correctReasonFa: "جمع sheep بدون تغییر (ten sheep) و جمع piano فقط با -s (two pianos) نوشته می‌شود.",
        fullSentenceEn: "There are ten sheep and two pianos.",
      },
      {
        id: "v1-l1-g2-sc2-c2",
        difficulty: "medium",
        format: "fill-blank",
        origin: "supplementary",
        promptEn: "All the old houses in this village have red ___ (roof).",
        promptFa: "شکل جمع درست واژهٔ استثنای roof را بنویسید.",
        cueHighlight: "roof (استثنای جدول منبع)",
        acceptedAnswers: ["roofs"],
        itemErrorRules: [
          { errorCode: "l1g2-plural-f-o-y-rule", exactWrong: ["rooves", "roofes", "roof"] },
        ],
        correctReasonFa: "واژهٔ roof از استثناهای جدول منبع است؛ حرف f تغییر نمی‌کند و فقط -s می‌گیرد: roofs.",
        fullSentenceEn: "All the old houses in this village have red roofs.",
      },
    ],
  },
];

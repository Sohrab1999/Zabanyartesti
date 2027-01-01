/**
 * ۴ کد خطای اختصاصی سند بالادستی برای مبحث `[g7-0-1]` (`grade-7:g7-0-1` — الفبای انگلیسی)
 * و بستهٔ بازآموزی «جدول ۴ دستهٔ اسامی خاص منبع و قاعدهٔ بزرگ‌نویسی».
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G7_0_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g7-0-1-missing-capital-start",
    titleFa: "کوچک نوشتن حرف اول جمله (مثل how are you?)",
    signalFa: "شروع جملهٔ انگلیسی با حرف کوچک لاتین به‌جای حرف بزرگ (Capital Letter).",
    pattern: /^[a-z]/,
    hints: {
      hint1Fa: "به اولین حرف ابتدای جمله نگاه کن؛ چه قاعده‌ای برای شروع جمله در انگلیسی وجود دارد؟",
      hint2Fa: "حرف اول کلمهٔ آغازین جمله را به شکل بزرگ (Capital Letter) تبدیل کن.",
      finalAnswerFa: "نمونهٔ صحیح: How are you? | My friend Ali lives in Iran. — همیشه اولین حرف جمله با حرف بزرگ نوشته می‌شود.",
      ruleSummaryFa: "اولین حرف هر جملهٔ انگلیسی همیشه با حرف بزرگ (Capital) نوشته می‌شود.",
    },
  },
  {
    code: "g7-0-1-lowercase-proper-noun",
    titleFa: "کوچک نوشتن نام شخص، کشور، شهر، قاره، زبان یا ماه (مثل iran / persian / mehr)",
    signalFa: "نوشتن نام‌های خاص با حرف کوچک در ابتدا یا میانهٔ جمله.",
    pattern: /\b(?:ali|hassan|sara|iran|khorasan|asia|tehran|shiraz|mashhad|persian|english|mehr)\b/,
    hints: {
      hint1Fa: "این واژه نام یک شخص، مکان، زبان یا ماه است؛ چطور باید نوشته شود؟",
      hint2Fa: "حرف اول نام‌های خاص حتی در وسط یا انتهای جمله باید با حرف بزرگ نوشته شود.",
      finalAnswerFa: "نمونهٔ صحیح: Iran / Persian / Mehr / Ali / Hassan / Asia — اسامی خاص همیشه با حرف بزرگ آغاز می‌شوند.",
      ruleSummaryFa: "نام انسان، کشور، شهر، قاره، زبان و ماه حتی در میانهٔ جمله با حرف بزرگ شروع می‌شود.",
    },
  },
  {
    code: "g7-0-1-vowel-consonant-confusion",
    titleFa: "جابه‌جا کردن حروف صدادار (a, e, i, o, u) با حروف بی‌صدا",
    signalFa: "حذف یکی از ۵ حرف صدادار (مثل u) یا افزودن حرف صامت (مثل y، b یا m) به فهرست صدادارها.",
    hints: {
      hint1Fa: "فهرست ۵ حرف صدادار انگلیسی (vowels) را دوباره مرور کن.",
      hint2Fa: "حروف صدادار دقیقاً پنج حرف a, e, i, o, u هستند؛ گزینه را با همین پنج حرف تطبیق بده.",
      finalAnswerFa: "۵ حرف صدادار انگلیسی دقیقاً عبارت‌اند از: a, e, i, o, u (۲۱ حرف دیگر بی‌صدا یا consonant هستند).",
      ruleSummaryFa: "حروف صدادار دقیقاً ۵ حرف هستند: a, e, i, o, u.",
    },
  },
  {
    code: "g7-0-1-case-pair-confusion",
    titleFa: "اشتباه گرفتن جفت حروف مشابه (مثل b/d، p/q یا I/l)",
    signalFa: "انتخاب جفت کوچک یا بزرگ نادرست برای حروف هم‌شکل یا نوشتن کل کلمه با حروف بزرگ (ALL CAPS).",
    hints: {
      hint1Fa: "به جهت انحنای حرف در شکل بزرگ و کوچک آن با دقت نگاه کن.",
      hint2Fa: "شکل کوچک حرف مورد نظر را با شکل بزرگ آن مقایسه کن: B با b، D با d، P با p، Q با q و L با l.",
      finalAnswerFa: "جفت‌های دقیق: B-b (boy) | D-d (door) | P-p (pen) | Q-q (queen) | I-i (Iran) | L-l (live).",
      ruleSummaryFa: "در حروف مشابه به جهت انحنا دقت کن: B-b، D-d، P-p، Q-q، I-i و L-l.",
    },
  },
];

export const G7_0_1_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: جدول ۴ دستهٔ اسامی خاص منبع و قاعدهٔ بزرگ‌نویسی",
  decisionBranches: [
    {
      conditionFa: "۱. ابتدای هر جمله (حرف اول همیشه بزرگ)",
      choiceEn: "Start of sentence -> Capital (How are you?)",
      cuesFa: "اولین واژهٔ جمله چه اسم خاص باشد چه نباشد، همیشه با حرف بزرگ آغاز می‌شود",
      exampleEn: "How are you? | My name is Sara.",
    },
    {
      conditionFa: "۲. چهار دستهٔ اسامی خاص منبع (حتی در وسط جمله)",
      choiceEn: "Person | Place | Language | Month -> Capital",
      cuesFa: "نام انسان، کشور/شهر/قاره، زبان و نام ماه در هر جای جمله با حرف بزرگ شروع می‌شوند",
      exampleEn: "He is Ali from Iran. | We speak Persian in Mehr.",
    },
    {
      conditionFa: "۳. پنج حرف صدادار و جفت حروف مشابه",
      choiceEn: "Vowels: a, e, i, o, u | Pairs: B-b, D-d, P-p, Q-q, I-i, L-l",
      cuesFa: "صدا‌دارها دقیقاً ۵ حرف‌اند و جفت‌های b/d، p/q و I/l را با جهت انحنا تفکیک کن",
      exampleEn: "a, e, i, o, u | B-b, D-d, P-p, Q-q",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "دستهٔ ۱ منبع — نام انسان‌ها (درست)",
      leftFormulaEn: "Ali / Hassan / Sara",
      rightTitleFa: "کوچک نوشتن نام انسان (غلط)",
      rightFormulaEn: "NOT: ali / hassan / sara",
      noteFa: "نام اشخاص (حتی در وسط یا انتهای جمله) همیشه با حرف بزرگ شروع می‌شود.",
    },
    {
      leftTitleFa: "دستهٔ ۲ منبع — کشور، شهر، استان و قاره (درست)",
      leftFormulaEn: "Iran / Khorasan / Asia / Shiraz",
      rightTitleFa: "کوچک نوشتن مکان جغرافیایی (غلط)",
      rightFormulaEn: "NOT: iran / khorasan / asia / shiraz",
      noteFa: "نام کشورها، شهرها، استان‌ها و قاره‌ها طبق کتاب با حرف بزرگ نوشته می‌شوند.",
    },
    {
      leftTitleFa: "دستهٔ ۳ منبع — نام زبان‌ها (درست)",
      leftFormulaEn: "Persian / English",
      rightTitleFa: "کوچک نوشتن نام زبان (غلط)",
      rightFormulaEn: "NOT: persian / english",
      noteFa: "نام زبان‌ها در انگلیسی همیشه اسم خاص است و با حرف بزرگ شروع می‌شود.",
    },
    {
      leftTitleFa: "دستهٔ ۴ منبع — نام ماه‌ها و ابتدای جمله (درست)",
      leftFormulaEn: "Mehr | How are you?",
      rightTitleFa: "کوچک نوشتن نام ماه یا ابتدای جمله (غلط)",
      rightFormulaEn: "NOT: mehr | how are you?",
      noteFa: "هم نام ماه‌ها (Mehr) و هم اولین حرف هر جمله (How are you?) همیشه با حرف بزرگ آغاز می‌شوند.",
    },
  ],
  reinforcementItemIds: ["g7-0-1-ref-1", "g7-0-1-ref-2"],
};

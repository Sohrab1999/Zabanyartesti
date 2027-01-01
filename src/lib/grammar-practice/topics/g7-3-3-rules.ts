/**
 * قوانین ۳گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی on + Day ↔ in + Month مبحث `[g7-3-3]`.
 * خلوص کامل LTR در تمام فرمول‌های انگلیسی و پرهیز کامل از بک‌تیک خام.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G7_3_3_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g7-3-3-in-on-swap",
    titleFa: "جابه‌جایی حروف اضافهٔ زمان on (برای روز) و in (برای ماه)",
    signalFa: "به کار بردن in یا at قبل از روزهای هفته (in Monday) یا آوردن on/at قبل از نام ماه‌ها (on Bahman / on April).",
    pattern: /\b(?:(?:in|at|of)\s+(?:sunday|monday|tuesday|wednesday|thursday|friday|saturday)s?|(?:on|at)\s+(?:january|february|march|april|may|june|july|august|september|october|november|december|farvardin|ordibehesht|khordad|tir|mordad|shahrivar|mehr|aban|azar|dey|bahman|esfand))\b/i,
    hints: {
      hint1Fa:
        "به واژهٔ زمانی پس از جای‌خالی دقت کن: آیا نام یکی از «روزهای هفته» است یا نام یکی از «ماه‌های سال»؟",
      hint2Fa:
        "در انگلیسی برای همهٔ روزهای هفته از حرف اضافهٔ on (مانند on Saturday) و برای همهٔ ماه‌های میلادی و شمسی از حرف اضافهٔ in (مانند in Azar / in Bahman) استفاده می‌کنیم.",
      finalAnswerFa:
        "نمونهٔ درست: We go to school on Saturday. | My birthday is in Azar. | It's in Bahman.",
      ruleSummaryFa:
        "روزهای هفته ← on + Day (on Monday) | ماه‌های سال (میلادی و شمسی) ← in + Month (in Bahman / in April).",
    },
  },
  {
    code: "g7-3-3-lowercase-day-month",
    titleFa: "کوچک نوشتن حرف اول روزهای هفته یا نام ماه‌ها",
    signalFa: "نوشتن monday، friday، saturday، june، april، mehr یا bahman با حرف کوچک اول حتی در میانهٔ جمله.",
    pattern: /\b(?:sunday|monday|tuesday|wednesday|thursday|friday|saturday|january|february|march|april|june|july|august|september|october|november|december|farvardin|ordibehesht|khordad|tir|mordad|shahrivar|mehr|aban|azar|dey|bahman|esfand)\b/,
    hints: {
      hint1Fa:
        "به حرف اول نام روز یا ماه نگاه کن: در زبان انگلیسی نام روزهای هفته و ماه‌ها با حرف کوچک نوشته می‌شوند یا حرف بزرگ؟",
      hint2Fa:
        "حرف اول تمام روزهای هفته و ماه‌های میلادی و شمسی در هر جای جمله (حتی وسط یا آخر جمله) باید با حرف بزرگ نوشته شود.",
      finalAnswerFa:
        "نمونهٔ درست: on Monday (نه on monday) | in June (نه in june) | in Bahman / in Mehr.",
      ruleSummaryFa:
        "حرف اول همهٔ روزهای هفته و ماه‌ها همیشه بزرگ است: Saturday, Monday, June, April, Mehr, Bahman.",
    },
  },
  {
    code: "g7-3-3-singular-after-plural-number",
    titleFa: "آوردن اسم مفرد پس از اعداد بزرگ‌تر از یک (یا جمع بستن پس از one)",
    signalFa: "نوشتن two boy، three book، ten girl، two student به تقلید از فارسی یا نوشتن one books پس از عدد one.",
    pattern: /\b(?:(?:two|three|four|five|six|seven|eight|nine|ten|twelve)\s+(?:boy|girl|book|student|teacher|day|month)|one\s+(?:boys|girls|books|students|teachers|days))\b/i,
    hints: {
      hint1Fa:
        "عدد پیش از اسم یک (one) است یا بیشتر از یک (two, three, ten, twelve)؟ در انگلیسی شکل اسم چگونه تغییر می‌کند؟",
      hint2Fa:
        "فقط بعد از عدد one اسم مفرد می‌ماند (one book)؛ بعد از تمام اعداد دیگر (۲ به بالا) باید به پایان اسم پسوند جمع -s اضافه کنی.",
      finalAnswerFa:
        "نمونهٔ درست: one book / one student | two boys / three books / ten girls / Two students are in the classroom.",
      ruleSummaryFa:
        "فقط پس از one اسم مفرد است (one teacher)؛ پس از اعداد ۲ به بالا اسم همیشه جمع است (twelve girls, two students).",
    },
  },
];

export const G7_3_3_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: مقایسهٔ on + Day و in + Month همراه با بزرگ‌نویسی و جمع پس از عدد",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. روزهای هفته (Saturday تا Friday — با حرف بزرگ)",
      choiceEn: "on + Day",
      cuesFa: "برای همهٔ ایام هفته همیشه on می‌آید و حرف اول روز بزرگ است",
      exampleEn: "on Monday / on Saturday",
    },
    {
      conditionFa: "۲. ماه‌های سال (میلادی و شمسی — با حرف بزرگ)",
      choiceEn: "in + Month",
      cuesFa: "برای همهٔ ماه‌ها (January..December و Farvardin..Esfand) حرف اضافهٔ in می‌آید",
      exampleEn: "in Bahman / in April",
    },
    {
      conditionFa: "۳. اسم پس از عدد (one مفرد، ۲ به بالا جمع با -s)",
      choiceEn: "one + N / 2+ + N-s",
      cuesFa: "برخلاف فارسی پس از اعداد بزرگ‌تر از یک باید اسم را جمع بست",
      exampleEn: "one book / two boys",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "حرف اضافهٔ روز هفته در برابر ماه",
      leftFormulaEn: "on Monday / on Friday",
      rightTitleFa: "حرف اضافهٔ ماه (نه on و نه in برای روز)",
      rightFormulaEn: "in Bahman / in Mehr (NOT in Monday)",
      noteFa: "همیشه اول نوع واژهٔ زمانی را تشخیص بده: روز هفته ← on، ماه سال ← in.",
    },
    {
      leftTitleFa: "بزرگ‌نویسی روز و ماه حتی در میانهٔ جمله",
      leftFormulaEn: "on Saturday / in June",
      rightTitleFa: "خطای حرف کوچک اول",
      rightFormulaEn: "NOT on saturday / NOT in june",
      noteFa: "نام روزها و ماه‌ها در انگلیسی اسم خاص محسوب می‌شوند و حرف اولشان همیشه بزرگ است.",
    },
    {
      leftTitleFa: "تطابق عدد با مفرد و جمع اسم",
      leftFormulaEn: "one student / ten girls",
      rightTitleFa: "خطای ترجمهٔ مستقیم از فارسی",
      rightFormulaEn: "NOT ten girl / NOT two boy",
      noteFa: "بعد از one اسم مفرد و بعد از دو به بالا (two, three, seven, ten, twelve) اسم جمع می‌آید.",
    },
  ],
  reinforcementItemIds: ["g7-3-3-ref-1", "g7-3-3-ref-2"],
};

/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث `[g7-7-1]` (صفحه ۹۵).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G7_7_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g7-7-1-hour-not-incremented-with-to",
    titleFa: "اضافه نکردن ۱ به ساعت هنگام استفاده از to در نیم‌ساعت دوم",
    signalFa: "به کار بردن ساعت دیجیتال فعلی پس از to در دقیقه‌های بالای ۳۰ (مانند twenty to four برای 4:40 یا ten to ten برای 10:50).",
    pattern: /\b(?:twenty\s+to\s+four|ten\s+to\s+(?:six|ten)|quarter\s+to\s+(?:seven|eleven)|twenty\s+to\s+nine)\b/i,
    hints: {
      hint1Fa:
        "وقتی از کلمهٔ to (مانده به) استفاده می‌کنیم، به ساعتی که گذشته اشاره می‌کنیم یا به ساعت بعدی که نزدیک است؟",
      hint2Fa:
        "در نیم‌ساعت دوم (دقیقه ۳۱ تا ۵۹) ساعت را باید یک واحد بالا ببریم (h + 1): مثلاً برای 4:40 به ساعت ۵ نزدیکیم (twenty to five) و برای 10:50 به ساعت ۱۱ (ten to eleven).",
      finalAnswerFa:
        "نمونهٔ درست: 4:40 -> It's twenty to five. | 6:50 -> It's ten to seven. | 10:50 -> It's ten to eleven.",
      ruleSummaryFa:
        "فرمول نیم‌ساعت دوم: (60 - دقیقه) + to + (ساعت فعلی + ۱).",
    },
  },
  {
    code: "g7-7-1-minute-not-subtracted-with-to",
    titleFa: "کم نکردن دقیقه از ۶۰ در روش to (نیم‌ساعت دوم)",
    signalFa: "نوشتن عدد بالای ۳۰ مثل forty یا fifty پیش از کلمهٔ to (مانند forty to five به‌جای twenty to five).",
    pattern: /\b(?:thirty[-\s]?five|forty|forty[-\s]?five|fifty|fifty[-\s]?five)\s+to\b/i,
    hints: {
      hint1Fa:
        "پیش از کلمهٔ to باید چند دقیقه از ساعت گذشته را بنویسیم یا چند دقیقه تا ساعت بعدی مانده است؟",
      hint2Fa:
        "در روش اول، عددهای بالای ۳۰ مستقیماً قبل از to نمی‌آیند؛ ابتدا دقیقه را از ۶۰ کم کن (مثلاً 60 - 40 = 20 یعنی twenty و 60 - 50 = 10 یعنی ten).",
      finalAnswerFa:
        "نمونهٔ درست: 4:40 -> It's twenty to five. (نه forty to five) | 7:45 -> It's quarter to eight.",
      ruleSummaryFa:
        "پیش از to همیشه باقیمانده تا ۶۰ (60 - m) می‌آید؛ عدد ۴۰ یا ۵۰ فقط در روش مستقیم کاربرد دارد.",
    },
  },
  {
    code: "g7-7-1-reversed-order-in-past-to",
    titleFa: "آوردن ساعت پیش از دقیقه در روش past یا to",
    signalFa: "جا به‌جا نوشتن جای ساعت و دقیقه (مانند two past quarter، two half past یا five to twenty).",
    pattern: /\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+(?:(?:past|to)\s+(?:quarter|twenty|ten|five|forty[-\s]?five)|half\s+past)\b/i,
    hints: {
      hint1Fa:
        "در روش اول با past و to کدام بخش اول می‌آید: عدد دقیقه یا عدد ساعت؟",
      hint2Fa:
        "تفاوت مهم دو روش در ترتیب است: در روش دوم (مستقیم) ساعت اول می‌آید (two fifteen)، اما در روش اول (past/to) همیشه ابتدا دقیقه و سپس past/to و در پایان ساعت می‌آید (quarter past two).",
      finalAnswerFa:
        "نمونهٔ درست: It's quarter past two. | It's half past two. | It's twenty to five.",
      ruleSummaryFa:
        "در روش past/to ترتیب ثابت است: دقیقه + past/to + ساعت (برخلاف روش مستقیم).",
    },
  },
  {
    code: "g7-7-1-mixing-two-methods",
    titleFa: "ترکیب دو روش بیان ساعت یا کاربرد نادرست o'clock و half",
    signalFa: "افزودن o'clock به دقیقه‌های غیرصفر (seven forty-five o'clock)، حذف past پس از half (two half) یا آوردن half to / ten and ten.",
    pattern: /\b(?:half\s+to|(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+(?:half|and\s+ten)|(?:fifteen|thirty|forty|forty[-\s]?five|fifty)\s+o'?clock|past\s+ten\s+ten)\b/i,
    hints: {
      hint1Fa:
        "آیا کلمهٔ o'clock را همراه ساعت دقیقه‌دار آورده‌اید یا واژه‌های دو روش جداگانه (past/to و ارقام مستقیم) را قاطی کرده‌اید؟",
      hint2Fa:
        "دو روش کاملاً از هم جدا هستند: o'clock فقط برای ساعت تمام (:00) است؛ half فقط با past می‌آید (half past two، هرگز half to یا two half نه)؛ و در روش مستقیم هیچ past/to یا and بین اعداد نمی‌آید (ten ten).",
      finalAnswerFa:
        "نمونهٔ درست: 3:00 -> It's three o'clock. | 2:30 -> It's half past two. | 10:10 -> It's ten ten.",
      ruleSummaryFa:
        "هرگز o'clock را همراه دقیقه نیاورید و دو روش past/to و خواندن مستقیم ارقام را با هم ترکیب نکنید.",
    },
  },
];

export const G7_7_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: ساعت دوکفه‌ای (نیم‌ساعت اول با past در برابر نیم‌ساعت دوم با to و h+1)",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. نیم‌ساعت اول (دقیقه ۱ تا ۳۰ ← دقیقه + past + ساعت فعلی)",
      choiceEn: "m (1..30): [minute] + past + [hour]",
      cuesFa: "۱ تا ۳۰ دقیقه گذشته از همان ساعت؛ برای ۱۵ از quarter/a quarter و برای ۳۰ فقط از half past استفاده کن",
      exampleEn: "10:10 -> It's ten past ten.",
    },
    {
      conditionFa: "۲. نیم‌ساعت دوم (دقیقه ۳۱ تا ۵۹ ← (60-m) + to + (h+1))",
      choiceEn: "m (31..59): [60-m] + to + [hour+1]",
      cuesFa: "از ۳۱ تا ۵۹ دو تغییر هم‌زمان داریم: دقیقه را از ۶۰ کم کن و ساعت را ۱ واحد زیاد کن",
      exampleEn: "10:50 -> It's ten to eleven.",
    },
    {
      conditionFa: "۳. روش مستقیم ارقام (ساعت + دقیقه، بدون o'clock و بدون past/to)",
      choiceEn: "[hour] + [minute] (o'clock ONLY for :00)",
      cuesFa: "ابتدا عدد ساعت و سپس عدد دقیقه را پشت سر هم بخوان؛ o'clock فقط برای ساعت رند است",
      exampleEn: "4:40 -> It's four forty.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "افزایش ساعت و تفریق دقیقه از ۶۰ در نیم‌ساعت دوم",
      leftFormulaEn: "10:50 -> It's ten to eleven.",
      rightTitleFa: "خطای نگه داشتن ساعت ۱۰ یا دقیقهٔ ۵۰",
      rightFormulaEn: "NOT ten to ten / NOT fifty to eleven",
      noteFa: "در ۱۰:۵۰ دقیقه ۵۰ بالای ۳۰ است؛ پس هم ۶۰-۵۰=۱۰ می‌شود و هم ساعت از ۱۰ به ۱۱ می‌رود.",
    },
    {
      leftTitleFa: "ترتیب «دقیقه پیش از ساعت» در روش past/to",
      leftFormulaEn: "2:15 -> It's quarter past two.",
      rightTitleFa: "وارونگی ساعت پیش از دقیقه",
      rightFormulaEn: "NOT It's two past quarter.",
      noteFa: "در روش اول همیشه دقیقه اول و ساعت دوم می‌آید؛ فقط در روش مستقیم ساعت اول می‌آید (two fifteen).",
    },
    {
      leftTitleFa: "تفکیک کامل دو روش و ممنوعیت ترکیب آن‌ها",
      leftFormulaEn: "4:40 -> It's four forty. / It's twenty to five.",
      rightTitleFa: "آوردن o'clock با دقیقه یا حذف past",
      rightFormulaEn: "NOT four forty o'clock / NOT two half",
      noteFa: "یا از past/to استفاده کن یا فقط ارقام را بخوان؛ هرگز o'clock را برای ساعت دقیقه‌دار نیاور.",
    },
  ],
  reinforcementItemIds: ["g7-7-1-ref-1", "g7-7-1-ref-2"],
};

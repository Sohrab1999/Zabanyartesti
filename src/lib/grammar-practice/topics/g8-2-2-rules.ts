/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [g8-2-2] (صفحهٔ ۲۴).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G8_2_2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g8-2-2-keeping-s-with-does",
    titleFa: "نگه داشتن پسوند -s روی فعل اصلی در حضور Does / doesn't",
    signalFa: "آوردن فعل -s دار بعد از Does یا doesn't (مانند Does she drinks یا Your dog doesn't barks).",
    pattern:
      /\b(?:does|doesn't|does\s+not)\s+(?:(?:he|she|it|ali|sara|reza|your\s+dog|my\s+friend|your\s+brother|my\s+sister)\s+)?(?:drinks|comes|cleans|works|barks|plays|reads|studies|lives|takes|goes)\b/i,
    hints: {
      hint1Fa: "در حضور فعل کمکی Does یا doesn't، فعل اصلی باید -s داشته باشد یا ساده بماند؟",
      hint2Fa: "پسوند -s را از پایان فعل (drink / bark / work / play) بردارید، چون خودش در does آمده است.",
      finalAnswerFa: "نمونهٔ درست: Does she drink tea very often? / Your dog doesn't bark loudly.",
      ruleSummaryFa: "قانون طلایی ص ۲۴: هر جا Does یا doesn't آمد، فعل اصلی همیشه به صورت ساده (V1) می‌آید.",
    },
  },
  {
    code: "g8-2-2-do-with-singular-noun",
    titleFa: "انتخاب نادرست Do / don't برای فاعل‌های اسمی مفرد (تلهٔ Your + اسم مفرد)",
    signalFa: "به کار بردن Do یا don't همراه با فاعل مفرد سوم شخص مانند Your dog یا My friend یا he/she.",
    pattern:
      /\bdo\s+(?:he|she|it|ali|sara|reza|your\s+dog|my\s+friend|your\s+brother|my\s+sister)\b|\b(?:he|she|it|ali|sara|reza|your\s+dog|my\s+friend|your\s+brother|my\s+sister)\s+(?:don't|do\s+not)\b/i,
    hints: {
      hint1Fa: "به هستهٔ فاعل نگاه کنید؛ به جای Your dog یا Your brother کدام ضمیر (it/he یا they) می‌نشیند؟",
      hint2Fa: "چون هستهٔ فاعل مفرد سوم شخص (he / she / it) است، گول کلمهٔ Your را نخورید و از Does / doesn't استفاده کنید.",
      finalAnswerFa: "نمونهٔ درست: Your dog doesn't bark loudly. / Does your brother play tennis?",
      ruleSummaryFa: "تشخیص فاعل: در Your dog هستهٔ فاعل dog (مفرد = it) است، پس Does / doesn't لازم است.",
    },
  },
  {
    code: "g8-2-2-using-is-are-instead-of-do-does",
    titleFa: "استفاده از is / are / isn't به جای do / does در کنار فعل اصلی",
    signalFa: "سؤالی یا منفی کردن فعل‌های کاری (drink / work / bark / play) با افعال to be.",
    pattern:
      /\b(?:is|are|am|isn't|aren't|is\s+not|are\s+not|am\s+not)\s+(?:(?:he|she|it|they|i|workers|your\s+dog|my\s+friend|my\s+friends)\s+)?(?:drink|drinks|come|clean|work|works|bark|barks|live|lives|play|plays|study|studies)\b/i,
    hints: {
      hint1Fa: "در جمله فعل اصلیِ کار (مثل drink, work, bark) داریم نه صفت یا اسم؛ برای حال ساده از to be استفاده می‌کنیم یا do/does؟",
      hint2Fa: "فعل کمکی Is / isn't / aren't را کنار بگذارید و جای آن Do/Does یا don't/doesn't بیاورید.",
      finalAnswerFa: "نمونهٔ درست: Does she drink tea? / He doesn't work for I.R.I.B.",
      ruleSummaryFa: "تفکیک دو ساختار: در حال ساده، سؤالی و منفیِ فعل‌های کاری فقط با do / does ساخته می‌شود نه am / is / are.",
    },
  },
  {
    code: "g8-2-2-not-without-auxiliary",
    titleFa: "گذاشتن not به‌تنهایی پیش از فعل اصلی بدون do / does",
    signalFa: "منفی کردن فعل حال ساده تنها با آوردن not (مانند He not work یا Your dog not barks).",
    pattern:
      /^(?!.*\b(?:do|does|don't|doesn't|is|are|am|isn't|aren't)\b).*\bnot\s+(?:drink|drinks|come|clean|work|works|bark|barks|live|lives|play|plays|study|studies)\b/i,
    hints: {
      hint1Fa: "آیا در زمان حال ساده می‌توانیم کلمهٔ not را به‌تنهایی پیش از فعل اصلی بیاوریم؟",
      hint2Fa: "برای منفی کردن، not به فعل کمکی نیاز دارد؛ از don't (برای جمع و I/you) یا doesn't (برای مفرد سوم شخص) استفاده کنید.",
      finalAnswerFa: "نمونهٔ درست: He doesn't work for I.R.I.B. / Your dog doesn't bark loudly.",
      ruleSummaryFa: "قانون منفی‌سازی: در حال ساده، کلمهٔ not همیشه همراه do یا does می‌آید (don't / doesn't + فعل ساده).",
    },
  },
];

export const G8_2_2_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: انتخاب Do / Does، تلهٔ Your + اسم مفرد و حذف -s فعل",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. فاعل سوم شخص مفرد (he / she / it / Your dog / My friend)",
      choiceEn: "Does + Subject + V1? / Subject + doesn't + V1",
      cuesFa: "اگر هستهٔ فاعل مفرد باشد (حتی اگر با Your شروع شود مثل Your dog)، از Does یا doesn't استفاده کن",
      exampleEn: "Your dog doesn't bark loudly.",
    },
    {
      conditionFa: "۲. فاعل I / you / we / they یا اسم جمع (workers / My friends)",
      choiceEn: "Do + Subject + V1? / Subject + don't + V1",
      cuesFa: "با ضمیر I و اسم‌های جمع مثل workers همیشه از Do یا don't پیش از فعل ساده استفاده کن",
      exampleEn: "Do workers clean here every Monday?",
    },
    {
      conditionFa: "۳. پرهیز از -s پس از does و پرهیز از is/are/not تنها",
      choiceEn: "Never Does + V-s / Never is + V1 / Never not + V1",
      cuesFa: "پس از does/doesn't فعل ساده می‌شود و برای فعل‌های کاری هرگز از isn't یا not تنها استفاده نکن",
      exampleEn: "Does she drink tea very often?",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "حذف -s در حضور Does / doesn't",
      leftFormulaEn: "Does she drink...? / doesn't bark",
      rightTitleFa: "باقی گذاشتن -s روی فعل اصلی",
      rightFormulaEn: "NOT Does she drinks / NOT doesn't barks",
      noteFa: "وقتی does وارد جمله می‌شود، نشانهٔ سوم شخص را با خودش می‌برد و فعل اصلی ساده می‌ماند.",
    },
    {
      leftTitleFa: "تطابق فاعل اسمی مفرد در برابر جمع",
      leftFormulaEn: "Your dog (= it) doesn't / workers (= they) Do",
      rightTitleFa: "گول خوردن با Your یا جمع بستن با doesn't",
      rightFormulaEn: "NOT Your dog don't / NOT Do your brother",
      noteFa: "در Your dog کلمهٔ Your صفت ملکی است؛ هستهٔ فاعل dog (مفرد = it) است پس doesn't می‌گیرد.",
    },
    {
      leftTitleFa: "منفی و سؤالی با فعل کمکی do/does",
      leftFormulaEn: "He doesn't work for I.R.I.B.",
      rightTitleFa: "استفاده از isn't یا not تنها با فعل کار",
      rightFormulaEn: "NOT He isn't work / NOT He not work",
      noteFa: "فعل‌های کاری در حال ساده حتماً با do/does سؤالی و با don't/doesn't منفی می‌شوند.",
    },
  ],
  reinforcementItemIds: ["g8-2-2-ref-1", "g8-2-2-ref-2"],
};

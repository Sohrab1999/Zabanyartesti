/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [g9-1-4] (درس ۱ پایه نهم، صفحات ۲۷ تا ۳۰ کتاب).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G9_1_4_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g9-1-4-there-are-with-uncountable",
    titleFa: "آوردن There are یا These/Those برای اسم غیرقابل‌شمارش",
    signalFa: "هم‌نشینی Are there / There are / These / Those با اسم‌هایی مثل water، money، milk یا rice.",
    pattern:
      /\b(?:there\s+(?:are|aren't|are\s+not)|are\s+there)\s+(?:any\s+|some\s+|much\s+|no\s+)?(?:water|money|milk|rice|tea|coffee|bread|sugar)\b|\b(?:these|those)\s+(?:water|money|milk|rice|tea|coffee|bread|sugar)\b/i,
    hints: {
      hint1Fa: "آیا water یا money قابل‌شمارش هستند؟ اسم‌های غیرقابل‌شمارش در انگلیسی مفردند یا جمع؟",
      hint2Fa: "برای اسم‌های غیرقابل‌شمارش همیشه از فعل و صفت اشارهٔ مفرد (Is there / There is / That ... is) استفاده کنید.",
      finalAnswerFa: "نمونهٔ درست: Is there any water in the jug? / That money is in my pocket.",
      ruleSummaryFa: "غیرقابل‌شمارش (water, money, milk) -> مفرد: Is there / That is | جمع قابل‌شمارش -> Are there / Those are.",
    },
  },
  {
    code: "g9-1-4-wrong-es-or-radioes",
    titleFa: "حذف e در جمع -ch/-sh/-x/-s یا نوشتن radioes",
    signalFa: "نوشتن شکل نادرست boxs، watchs، dishs، buss یا اضافه کردن es به استثنای radio (radioes).",
    pattern: /\b(?:radioes|boxs|watchs|dishs|bushs|buss|classs|quizs|matchs|potatos|tomatos)\b/i,
    hints: {
      hint1Fa: "به حروف پایانی اسم (ch, sh, x, s, ss, z, o) دقت کنید و استثنای radio را به یاد بیاورید.",
      hint2Fa: "پس از x/ch/sh/s باید -es بیاید (boxes, watches, dishes)، اما radio فقط -s می‌گیرد (radios).",
      finalAnswerFa: "نمونهٔ درست: boxes, watches, dishes, buses, radios.",
      ruleSummaryFa: "پایان ch/sh/z/x/ss/s/o -> -es | استثنای کتاب: radio -> radios.",
    },
  },
  {
    code: "g9-1-4-plural-adjective",
    titleFa: "جمع بستن صفت در انگلیسی",
    signalFa: "اضافه کردن -s به صفت پیش از اسم جمع (مانند two kinds boys یا polites students).",
    pattern:
      /\b(?:kinds|polites|talls|shorts|bigs|smalls|goods|bads|olds|news|happies|smarts|nices|heavies)\s+(?:boys?|girls?|men|women|students?|teachers?|books?|cars?|boxes?)\b/i,
    hints: {
      hint1Fa: "در انگلیسی آیا صفت برای اسم جمع تغییر می‌کند و -s می‌گیرد؟",
      hint2Fa: "طبق قانون سوم صفت، صفت هرگز جمع بسته نمی‌شود؛ فقط اسم پس از آن جمع می‌شود.",
      finalAnswerFa: "نمونهٔ درست: He is a kind boy. / They are two kind boys.",
      ruleSummaryFa: "۳ قانون صفت: پس از to be | پیش از اسم | هرگز جمع نمی‌شود.",
    },
  },
  {
    code: "g9-1-4-wrong-plural-s-pronunciation",
    titleFa: "تشخیص نادرست تلفظ پایانی /s/، /z/ و /iz/",
    signalFa: "قرار دادن کلماتی مثل pens/boys در گروه /s/ یا قرار دادن watches/boxes/dishes در گروه /z/.",
    pattern: /\bwrong-pronunciation\b/i,
    hints: {
      hint1Fa: "به آخرین صدای اسم مفرد قبل از اضافه شدن -s یا -es نگاه کنید.",
      hint2Fa: "پس از p, t, k, f صدای /s/ (cats, maps)؛ پس از s, sh, ch, x, z صدای /iz/ (buses, boxes, dishes)؛ بقیه /z/ (pens, boys, apples).",
      finalAnswerFa: "نمونهٔ درست: books/cats/maps (/s/) | pens/boys/teachers/apples (/z/) | buses/watches/boxes/dishes (/iz/).",
      ruleSummaryFa: "p/t/k/f -> /s/ | s/sh/ch/x/z -> /iz/ | بقیه صداها -> /z/.",
    },
  },
];

export const G9_1_4_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: غیرقابل‌شمارش‌ها، استثنای radios و سه تلفظ -s/-es",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. ساختار There is/are و صفات اشاره (مفرد، غیرقابل‌شمارش، جمع)",
      choiceEn: "Singular & Uncountable: There is / This / That | Plural: There are / These / Those",
      cuesFa: "اسم‌های غیرقابل‌شمارش (water, money, milk) همیشه مفردند و با is / This / That می‌آیند",
      exampleEn: "Is there any water in the jug? / That money is in my pocket. / Are there fifty books?",
    },
    {
      conditionFa: "۲. املای جمع (-s/-es) و سه قانون صفت",
      choiceEn: "ch, sh, z, x, ss, s, o -> -es | Exception: radio -> radios | Adjective: NEVER plural",
      cuesFa: "صفت هرگز -s جمع نمی‌گیرد و کلمهٔ radio فقط با -s جمع بسته می‌شود",
      exampleEn: "boxes, watches, dishes, radios / He is polite. / He is a kind boy.",
    },
    {
      conditionFa: "۳. سه تلفظ پسوند جمع (-s/-es)",
      choiceEn: "/p,t,k,f/ -> /s/ | /s,sh,ch,x,z/ -> /iz/ | others -> /z/",
      cuesFa: "در جدول کتاب: apples صدای /z/ و dishes صدای /iz/ دارند",
      exampleEn: "books, cats, maps (/s/) | pens, boys, teachers, apples (/z/) | buses, watches, boxes, dishes (/iz/)",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "غیرقابل‌شمارش با فعل و اشارهٔ مفرد",
      leftFormulaEn: "Is there any water? / That money is...",
      rightTitleFa: "اشتباه رایج جمع آوردن غیرقابل‌شمارش",
      rightFormulaEn: "NOT Are there any water? / NOT Those money are...",
      noteFa: "حتی وقتی any یا That می‌آید، water و money همیشه از نظر گرامری مفرد هستند.",
    },
    {
      leftTitleFa: "جمع با -es در برابر استثنای radios",
      leftFormulaEn: "box -> boxes / watch -> watches / dish -> dishes",
      rightTitleFa: "استثنای -o و صفت بدون جمع",
      rightFormulaEn: "radio -> radios (NOT radioes) / two kind boys (NOT kinds)",
      noteFa: "کلمهٔ radio فقط -s می‌گیرد و صفت‌ها در انگلیسی هیچ‌گاه جمع بسته نمی‌شوند.",
    },
    {
      leftTitleFa: "گروه /s/ و /z/ (تک‌هجایی/روان)",
      leftFormulaEn: "cats, maps (/s/) | pens, boys, apples (/z/)",
      rightTitleFa: "گروه /iz/ (صدای صفیری اضافی)",
      rightFormulaEn: "buses, watches, boxes, dishes (/iz/)",
      noteFa: "وقتی پایان اسم مفرد یکی از s, sh, ch, x, z باشد، پسوند -es صدای /iz/ می‌دهد.",
    },
  ],
  reinforcementItemIds: ["g9-1-4-ref-1", "g9-1-4-ref-2"],
};

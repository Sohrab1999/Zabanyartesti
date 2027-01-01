/**
 * ۶ کد خطای سند بالادستی مبحث [g12-1-2] (`grade-12:g12-1-2`) با نردبان راهنمای ۳پله‌ای
 * و بستهٔ بازآموزی «چک‌لیست ۳مرحله‌ای عبارات الحاق + جدول تقابلی ۴سطری خالص LTR».
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G12_1_2_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g12-1-2-double-negative-with-semi-neg",
    titleFa: "ساختن تگ منفی برای جمله‌ای که قید منفی‌ساز یا nobody / nothing دارد",
    signalFa: "وجود یکی از ۱۲ قید منفی‌ساز (never, hardly, seldom, rarely, few, little, ...) یا nobody/nothing همراه با تگ منفی (n't)",
    pattern: /\b(?:never|hardly|seldom|rarely|barely|scarcely|nobody|no\s+one|nothing)\b.*,\s*(?:doesn't|don't|didn't|couldn't|isn't|aren't|wasn't|weren't)/i,
    hints: {
      hint1Fa: "به تمام کلمات جملهٔ اصلی دوباره نگاه کن؛ آیا کلمه‌ای هست که به‌طور پنهانی جمله را منفی کرده باشد؟",
      hint2Fa: "کلماتی مثل never، hardly، seldom، rarely، few، little، nobody و nothing جمله را منفی می‌کنند؛ پس عبارت الحاق باید «مثبت» باشد.",
      finalAnswerFa: "نمونه‌های درست: His sister never behaves politely, does she? · The old woman could hardly walk, could she? · Nobody called you, did they?",
      ruleSummaryFa: "۱۲ قید منفی‌ساز نکتهٔ ۹ و نیز nobody / no one / nothing جمله را منفی می‌کنند ← تگ همیشه مثبت است.",
    },
  },
  {
    code: "g12-1-2-amnt-or-isnt-for-i-am",
    titleFa: "نوشتن amn't I یا am not I یا isn't I برای جملهٔ مثبت I am",
    signalFa: "ساختار غلط amn't I، am not I، isn't I یا ain't I پس از جملهٔ مثبت I am / I'm",
    pattern: /\b(?:amn't|am\s+not|isn't|ain't)\s+i\b/i,
    hints: {
      hint1Fa: "آیا در انگلیسی استاندارد فرم مخفف amn't وجود دارد؟ استثنای طلایی نکتهٔ ۷ را به یاد بیاور.",
      hint2Fa: "برای جملهٔ مثبت I am ... به‌عنوان استثنای رسمی از «aren't I?» استفاده می‌شود (اما برای I am not همان «am I?»).",
      finalAnswerFa: "صورت استاندارد: I am a good teacher, aren't I? · I am not a good teacher, am I?",
      ruleSummaryFa: "استثنای نکتهٔ ۷: I am (مثبت) ← aren't I? | I am not (منفی) ← am I?.",
    },
  },
  {
    code: "g12-1-2-singular-for-everybody",
    titleFa: "کاربرد ضمیر مفرد (he/she/it) یا فعل مفرد (doesn't) برای ضمایر نامشخص انسان",
    signalFa: "فاعل از دستهٔ everybody / everyone / somebody / someone / anybody / anyone / nobody همراه با تگ مفرد",
    pattern: /\b(?:everybody|everyone|somebody|someone|nobody|no\s+one)\b.*,\s*(?:doesn't|does|isn't|is|wasn't|didn't)\s+(?:he|she|it)\b/i,
    hints: {
      hint1Fa: "درست است که Everybody در جملهٔ اصلی فعل مفرد گرفته، اما در عبارت الحاق چه ضمیری جایگزین آن می‌شود؟",
      hint2Fa: "ضمایر نامشخص انسان (everybody, someone, nobody, anyone) در تگ همیشه به ضمیر جمع «they» تبدیل می‌شوند و فعل کمکی هم جمع می‌شود.",
      finalAnswerFa: "شکل صحیح: Everybody knows the answer, don't they? · Nobody called you last night, did they?",
      ruleSummaryFa: "ضمایر نامشخص انسان ← در تگ ضمیر و فعل جمع (they)؛ اما ضمایر غیرانسان (everything/nothing) ← it.",
    },
  },
  {
    code: "g12-1-2-have-main-vs-aux",
    titleFa: "خلط have / has / had کمکی (+ P.P.) با فعل اصلی (داشتن/خوردن) یا have to در معیار کنکور",
    signalFa: "کاربرد hasn't/haven't/hadn't برای has to / had to یا have ملکی به‌جای doesn't/don't/didn't",
    pattern: /\b(?:have|has|had)\s+(?:to|a|an|dinner|lunch|breakfast)\b.*,\s*(?:haven't|hasn't|hadn't)\b/i,
    hints: {
      hint1Fa: "بلافاصله بعد از have / has / had شکل سوم فعل (P.P.) آمده یا اسم / «to + V1»؟",
      hint2Fa: "وقتی have/has/had به معنای داشتن، خوردن یا «have to» (مجبور بودن) باشد، در کتاب درسی و معیار کنکور فعل اصلی محسوب می‌شود و تگ آن با don't / doesn't / didn't ساخته می‌شود (هرچند در انگلیسی بریتانیایی برای مالکیت گاهی hasn't شنیده می‌شود).",
      finalAnswerFa: "معیار کنکور: My sister has to wash the dishes, doesn't she? · Your brother has a watch, doesn't he? (در برابر: He hasn't arrived yet, has he?).",
      ruleSummaryFa: "have/has/had + P.P. ← فعل کمکی (haven't/hasn't/hadn't) | have + اسم یا have to ← فعل اصلی (don't/doesn't/didn't).",
    },
  },
  {
    code: "g12-1-2-uncontracted-not",
    titleFa: "نوشتن not به‌صورت جداگانه و غیرمخفف در تگ منفی (مانند is not he? یا will not he?)",
    signalFa: "حضور واژهٔ جداگانهٔ not درون عبارت الحاق به‌جای شکل مخفف الزامی n't",
    pattern: /\b(?:am|is|are|was|were|do|does|did|have|has|had|will|would|can|could|should|must)\s+not\s+(?:i|you|he|she|it|we|they|there)\b/i,
    hints: {
      hint1Fa: "قالب نوشتاری تگ منفی را بررسی کن؛ آیا شکل مخفف را به کار برده‌ای؟",
      hint2Fa: "طبق نکتهٔ ۳ کتاب، در عبارت الحاق منفی هرگز not به‌صورت جدا نوشته نمی‌شود و همواره شکل مخفف «n't» الزامی است (و will not ← won't).",
      finalAnswerFa: "صورت صحیح: won't he? · isn't she? · doesn't he? · don't they?",
      ruleSummaryFa: "در تگ منفی همیشه شکل مخفف n't الزامی است و نوشتن not جداگانه غلط است.",
    },
  },
  {
    code: "g12-1-2-lets-vs-let-us-swap",
    titleFa: "خلط «shall we?» و «will you?» در جملات Let's، Let us و امری منفی Don't",
    signalFa: "الگوهای نادرست مانند Let's ..., will you? یا Let us ..., shall we? یا Don't ..., won't you?",
    pattern: /\blet's\b.*,\s*will\s+you|\blet\s+us\b.*,\s*shall\s+we|\bdon't\b.*,\s*won't\s+you/i,
    hints: {
      hint1Fa: "جمله با Let's (پیشنهاد با هم) شروع شده یا با Let us / Don't (درخواست از مخاطب)؟",
      hint2Fa: "Let's همیشه با «shall we?» می‌آید؛ اما Let us و امری منفی (Don't...) همیشه با «will you?» می‌آیند.",
      finalAnswerFa: "صورت‌های صحیح: Let's play football, shall we? · Let us study together, will you? · Don't turn on the radio, will you?",
      ruleSummaryFa: "Let's ← shall we? | Let us و Don't ← will you? | امری مثبت ← won't / will / would / could you?.",
    },
  },
];

export const G12_1_2_REMEDIATION: RemediationPack = {
  triggerAfterConsecutive: 2,
  titleFa: "بازآموزی سریع: چک‌لیست ۳مرحله‌ای عبارات الحاق (۲۰ نکتهٔ درس ۱ پایه دوازدهم)",
  decisionBranches: [
    {
      conditionFa: "۱. بررسی قطبیت و ۱۲ قید منفی‌ساز پنهان",
      choiceEn: "never, hardly, seldom, rarely, few, little, nobody -> Positive Tag",
      cuesFa: "اول جمله را برای قیدهای منفی‌ساز اسکن کن؛ اگر یکی از آن‌ها بود، تگ حتماً مثبت است",
      exampleEn: "His sister never behaves politely, does she? | Nobody called, did they?",
    },
    {
      conditionFa: "۲. فاعل خاص (I am / there / everybody) و نوع have",
      choiceEn: "I am -> aren't I | Everybody -> don't they | have+P.P. vs have to",
      cuesFa: "برای have نگاه کن بعدش P.P. آمده (کمکی) یا اسم/to (در کنکور don't/doesn't/didn't)",
      exampleEn: "My sister has to wash the dishes, doesn't she? | He hasn't arrived, has he?",
    },
    {
      conditionFa: "۳. امری، Let's / Let us و مرکب در برابر I/we + فعل ذهنی",
      choiceEn: "Let's -> shall we | Let us / Don't -> will you | I think + clause -> 2nd clause",
      cuesFa: "در جملهٔ مرکب عادی تگ روی بند پایه است، اما با I/we + think/believe/hear تگ روی بند دوم است",
      exampleEn: "I've heard he is not well, is he? | Open your books, won't/will/would/could you?",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "قطبیت معکوس، مخفف الزامی n't و استثنای I am",
      leftFormulaEn: "isn't she? | won't he? | I am -> aren't I? | I am not -> am I?",
      rightTitleFa: "not جداگانه یا ساخت نادرست amn't I",
      rightFormulaEn: "NOT: is not she? | NOT: will not he? | NOT: amn't I? / isn't I?",
      noteFa: "در تگ منفی هرگز not جداگانه نوشته نمی‌شود و برای I am مثبت فقط aren't I صحیح است.",
    },
    {
      leftTitleFa: "۱۲ قید منفی‌ساز و ضمایر نامشخص (انسان و غیرانسان)",
      leftFormulaEn: "never eats -> does he? | Everybody -> don't they? | Nothing -> was it?",
      rightTitleFa: "نفی مضاعف یا ضمیر مفرد برای everybody / nobody",
      rightFormulaEn: "NOT: never -> doesn't he? | NOT: Everybody -> doesn't he?",
      noteFa: "ضمایر انسان (everybody, someone, nobody) در تگ به they جمع تبدیل می‌شوند و قیدهای منفی‌ساز تگ مثبت می‌گیرند.",
    },
    {
      leftTitleFa: "تمایز have / has / had کمکی از اصلی و have to",
      leftFormulaEn: "has caught -> hasn't | has a watch / has to wash -> doesn't",
      rightTitleFa: "تکرار hasn't برای have to یا have ملکی در کنکور",
      rightFormulaEn: "NOT: has to wash -> hasn't she? | NOT: had to go -> hadn't he?",
      noteFa: "فقط وقتی بلافاصله بعد از have/has/had شکل سوم فعل (P.P.) باشد فعل کمکی است؛ وگرنه در کنکور do/does/did می‌آید.",
    },
    {
      leftTitleFa: "امری مثبت/منفی، Let's / Let us و I/we + افعال ذهنی",
      leftFormulaEn: "Open -> won't/will/would/could you? | Let's -> shall we? | Don't/Let us -> will you?",
      rightTitleFa: "خلط Let's با Let us یا ساخت تگ روی I think",
      rightFormulaEn: "NOT: Let's -> will you? | NOT: Don't -> won't you? | NOT: I think he is ill, don't I?",
      noteFa: "پس از I/we + hear, think, believe, suppose, feel, know عبارت الحاق همیشه برای بند دوم (عقیده) نوشته می‌شود.",
    },
  ],
  reinforcementItemIds: ["g12-1-2-ref-1", "g12-1-2-ref-2"],
};

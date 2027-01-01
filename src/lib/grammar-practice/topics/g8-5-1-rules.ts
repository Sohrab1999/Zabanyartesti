/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [g8-5-1] (صفحات ۴۸ و ۴۹ کتاب).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G8_5_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g8-5-1-repeating-like-in-answer",
    titleFa: "تکرار کلمهٔ like در پاسخ به «What's ... like?» یا اشتباه گرفتن آن با «دوست داشتن»",
    signalFa: "نوشتن It's like big / I like Tabriz در پاسخ به پرسش توصیف ظاهر شهر.",
    pattern: /\b(?:it(?:'s|\s+is)|i)\s+like\b|^(?:it(?:'s|\s+is)\s+)?like\s+(?:big|old|clean|beautiful|warm|nice|small|modern)\b/i,
    hints: {
      hint1Fa: "در سؤال What's Tabriz like? از ظاهر و ویژگی شهر می‌پرسیم؛ آیا در مثال کتاب کلمهٔ like در پاسخ تکرار شده است؟",
      hint2Fa: "کلمهٔ like را از پاسخ حذف کنید و مستقیم با الگوی It's + صفت جواب دهید (It's big and old.).",
      finalAnswerFa: "نمونهٔ درست: What's Tabriz like? — It's big and old.",
      ruleSummaryFa: "در What's [city] like? واژهٔ like حرف اضافه به معنای «چگونه» است و هرگز در پاسخ تکرار نمی‌شود.",
    },
  },
  {
    code: "g8-5-1-is-there-with-plural-or-any",
    titleFa: "به هم زدن تطابق Is there a/an و Are there any با اسم مفرد و جمع",
    signalFa: "آوردن Is there با any/اسم جمع یا Are there با a/an/اسم مفرد.",
    pattern: /\bis\s+there\s+any\b|\bare\s+there\s+(?:a|an)\b|\bis\s+there\s+(?:a|an)?\s*(?:museums|parks|mosques|stadiums|airports|bridges)\b/i,
    hints: {
      hint1Fa: "به اسمِ پس از جای‌خالی دقت کنید: مفرد است (stadium / airport) یا جمع (museums)؟",
      hint2Fa: "برای اسم مفرد از Is there a/an و برای اسم جمع حتماً از Are there any استفاده کنید.",
      finalAnswerFa: "نمونهٔ درست: Is there a stadium? / Are there any museums?",
      ruleSummaryFa: "تطابق ثابت درس ۵: مفرد = Is there a/an + singular | جمع = Are there any + plural.",
    },
  },
  {
    code: "g8-5-1-it-instead-of-there-in-short-answer",
    titleFa: "جایگزینی there با it / they در پاسخ کوتاه به Is there / Are there",
    signalFa: "نوشتن Yes, it is. یا Yes, they are. در پاسخ کوتاه سؤال‌های وجود امکانات.",
    pattern: /\b(?:yes|no)[,\s]+(?:it\s+(?:is|isn't|is\s+not)|they\s+(?:are|aren't|are\s+not))\b|^(?:it\s+(?:is|isn't)|they\s+(?:are|aren't))$/i,
    hints: {
      hint1Fa: "پرسش با Is there یا Are there آغاز شده است؛ در پاسخ کوتاه کدام کلمه را باید حفظ کنیم؟",
      hint2Fa: "به جای it یا they همان کلمهٔ there را نگه دارید (Yes, there is. / Yes, there are.).",
      finalAnswerFa: "نمونهٔ درست: Yes, there is. / No, there isn't. / Yes, there are.",
      ruleSummaryFa: "در پاسخ کوتاه به Is/Are there...? فاعل صوری there حفظ می‌شود و به it/they تبدیل نمی‌شود.",
    },
  },
  {
    code: "g8-5-1-wrong-preposition-after-famous",
    titleFa: "آوردن حرف اضافهٔ نادرست پس از famous (مانند of، by یا to به‌جای for)",
    signalFa: "نوشتن famous of / famous by / famous to به‌جای ترکیب ثابت famous for.",
    pattern: /\bfamous\s+(?:of|by|to|in|at|with|from|on|about)\b|^(?:of|by|to|with|from|about)$/i,
    hints: {
      hint1Fa: "در انگلیسی «معروف به خاطر چیزی بودن» پس از famous با چه حرف اضافه‌ای می‌آید؟",
      hint2Fa: "حرف اضافهٔ نادرست را کنار بگذارید و ترکیب ثابت famous for را بنویسید.",
      finalAnswerFa: "نمونهٔ درست: What's Isfahan famous for? — It's famous for its old mosques.",
      ruleSummaryFa: "صفت famous در بیان شهرت شهر همیشه با حرف اضافهٔ for می‌آید: famous for.",
    },
  },
];

export const G8_5_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: ۴ سؤال طلایی دربارهٔ یک شهر (مکان، ظاهر، امکانات، معروفیت)",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. موقعیت جغرافیایی و شکل ظاهری شهر (Where is / What's ... like?)",
      choiceEn: "Where is [city]? -> It's in the [direction]. | What's [city] like? -> It's [adj].",
      cuesFa: "در پاسخ موقعیت از in the + جهت و در پاسخ ظاهر بدون کلمهٔ like مستقیم صفت می‌آوریم",
      exampleEn: "Where is Mashhad? — It's in the north-east of Iran. | What's Tabriz like? — It's big and old.",
    },
    {
      conditionFa: "۲. پرسش وجود امکانات با حفظ there در پاسخ کوتاه",
      choiceEn: "Is there a/an + singular? (Yes, there is.) vs Are there any + plural? (Yes, there are.)",
      cuesFa: "مفرد با Is there a/an و جمع با Are there any؛ در جواب کوتاه همیشه there حفظ می‌شود",
      exampleEn: "Is there a stadium? — Yes, there is. | Are there any museums? — No, there aren't.",
    },
    {
      conditionFa: "۳. معروفیت شهر (famous for) و تلفظ بی‌واک th (/θ/)",
      choiceEn: "What's [city] famous for? -> It's famous for ... | th = /θ/",
      cuesFa: "بعد از famous همیشه for می‌آید؛ در north, south, three, thanks, math صدای th مثل «ث» (/θ/) است",
      exampleEn: "What's Isfahan famous for? — It's famous for its old mosques.",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "پاسخ بدون تکرار like",
      leftFormulaEn: "What's Tabriz like? — It's big and old.",
      rightTitleFa: "تکرار نادرست like در پاسخ",
      rightFormulaEn: "NOT It's like big and old. / NOT I like Tabriz.",
      noteFa: "در پرسش What's ... like? کلمهٔ like در سؤال می‌ماند و در پاسخ تکرار نمی‌شود.",
    },
    {
      leftTitleFa: "حفظ there در پاسخ کوتاه",
      leftFormulaEn: "Are there any museums? — Yes, there are.",
      rightTitleFa: "تبدیل نادرست there به it / they",
      rightFormulaEn: "NOT Yes, they are. / NOT Yes, it is.",
      noteFa: "پاسخ کوتاه Is there با there is و Are there با there are ساخته می‌شود.",
    },
    {
      leftTitleFa: "ترکیب ثابت famous for",
      leftFormulaEn: "It's famous for its old mosques.",
      rightTitleFa: "حرف اضافهٔ غلط پس از famous",
      rightFormulaEn: "NOT It's famous of / by / to its old mosques.",
      noteFa: "حرف اضافهٔ استاندارد پس از famous همیشه for است.",
    },
  ],
  reinforcementItemIds: ["g8-5-1-ref-1", "g8-5-1-ref-2"],
};

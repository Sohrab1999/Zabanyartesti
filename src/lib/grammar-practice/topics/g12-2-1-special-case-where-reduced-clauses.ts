/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۲ برای مبحث [g12-2-1] (`grade-12:g12-2-1`):
 * مرز دقیق «where» و «which» در جملات مکانی (فعل بعد از جای خالی یا حرف اضافهٔ انتهایی)
 * و ۴ الگوی کاهش جمله‌وارهٔ موصولی (`V-ing` معلوم در برابر `P.P.` مجهول).
 */

import type { SpecialCaseModule } from "../module-types";

export const G12_2_1_SPECIAL_CASE_WHERE_REDUCED_CLAUSES: SpecialCaseModule = {
  id: "g12-2-1-sc-where-reduced",
  titleFa: "مورد ویژه ۲: مرز «where» و «which» در جملات مکانی و کاهش جمله‌واره (V-ing معلوم / P.P. مجهول)",
  sourceRefFa: "کتاب جامع Vision Three — درس ۲ (`grammar.ts` خطوط ۱۱۵۷–۱۱۸۱ و ۱۳۴۶–۱۳۷۷)",
  generalRuleFa:
    "برای ارجاع به مکان، اگر جملهٔ دوم به‌عنوان قید مکان کامل باشد (بدون حرف اضافهٔ اضافی و بدون آنکه مکان فاعل یا مفعول مستقیم فعل شود)، از «where (= in/at/on which)» استفاده می‌کنیم؛ و در حالت کاملِ جمله‌واره‌ها، ضمیر موصولی و فعل کمکی (who is / which were) به‌طور کامل نوشته می‌شوند.",
  specialConditionFa:
    "دو تلهٔ پرتکرار کنکور: (۱) هرگاه پس از اسم مکان بلافاصله «فعل» بیاید (the school which has...) یا در انتهای بند «حرف اضافهٔ مکان» باقی مانده باشد (the city which he was born in)، دیگر «where» مجاز نیست و باید «which / that» به کار رود؛ (۲) در کاهش جمله‌وارهٔ موصولی، اگر مرجع «کنندهٔ کار (معلوم)» باشد به «V-ing» (the person talking to Richard) و اگر «پذیرندهٔ کار (مجهول)» باشد به «P.P.» (students invited to the party) تبدیل می‌شود.",
  generalLabelFa: "where قیدی کامل و جمله‌وارهٔ موصولیِ کامل (بدون کاهش)",
  specialLabelFa: "which + فعل یا حرف اضافهٔ انتهایی | کاهش معلوم (V-ing) و مجهول (P.P.)",
  comparisons: [
    {
      generalEn: "Stratford is the town where Shakespeare was born.",
      specialEn: "This is the city which he was born in. | This is the school which has a big library.",
      noteFa: "خطوط ۱۱۶۴–۱۱۶۸ منبع: چون «where = in which» است، با وجود «in» در انتهای جمله یا آمدن فعل بلافاصله پس از جای خالی، باید «which» به کار رود.",
      origin: "textbook",
    },
    {
      generalEn: "The person who is talking to Richard is the new member.",
      specialEn: "The person talking to Richard is the new member.",
      noteFa: "خطوط ۱۳۵۳–۱۳۵۷ منبع (کاهش معلوم): «who + is» حذف شده و برای فاعلِ انجام‌دهنده، «V-ing» باقی می‌ماند.",
      origin: "textbook",
    },
    {
      generalEn: "Most of the students who were invited to the party did not come.",
      specialEn: "Most of the students invited to the party did not come.",
      noteFa: "خطوط ۱۳۵۹–۱۳۶۳ منبع (کاهش مجهول): «who + were» حذف شده و چون دانش‌آموزان «دعوت شده‌اند»، قسمت سوم فعل (P.P.) باقی می‌ماند.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g12-2-1-sc2-diag",
    format: "mcq",
    difficulty: "hard",
    origin: "textbook",
    promptFa: "ترکیب دو قاعدهٔ ویژه: (a) وجود حرف اضافهٔ «in» در پایان بند مکانی + (b) کاهش جمله‌وارهٔ مجهول (خط ۱۳۶۳ منبع):",
    promptEn: "(a) This is the city ___ he was born in. / (b) Most of the students ___ to the party did not come.",
    cueHighlight: "(a) حرف اضافهٔ «in» باقی مانده ← which | (b) دانش‌آموزان دعوت شده‌اند (مجهول) ← invited",
    options: [
      "which / invited",
      "where / inviting",
      "where / invited",
      "which / inviting",
    ],
    acceptedAnswers: ["which / invited"],
    optionErrorMap: {
      1: "g12-2-1-where-with-verb-or-prep",
      2: "g12-2-1-where-with-verb-or-prep",
      3: "g12-2-1-reduced-active-passive-swap",
    },
    correctReasonFa:
      "در جملهٔ (a) به‌دلیل باقی ماندن حرف اضافهٔ «in»، استفاده از where تکرار حرف اضافه است و باید «which» بیاید؛ در جملهٔ (b) دانش‌آموزان دعوت «شده‌اند» (مجهول)، پس شکل کاهش‌یافتهٔ «invited» (P.P.) صحیح است.",
    fullSentenceEn: "This is the city which he was born in. / Most of the students invited to the party did not come.",
  },
  focusedHintFa:
    "دو آزمون فوری: (۱) آیا در انتهای بند مکانی in/at/on مانده یا بلافاصله بعد از جای خالی فعل است؟ اگر بله ← which، وگرنه ← where؛ (۲) آیا مرجع انجام‌دهندهٔ کار است (← V-ing) یا کار روی آن انجام شده (← P.P.)؟",
  consolidationItems: [
    {
      id: "g12-2-1-sc2-c1",
      format: "fill-blank",
      difficulty: "medium",
      origin: "textbook",
      promptFa: "تثبیت ۱ (کاهش جمله‌وارهٔ مجهول از خط ۱۳۶۳ منبع — شکل صحیح فعل داخل پرانتز را بنویسید):",
      promptEn: "Most of the students ___ to the party did not come. (invite)",
      cueHighlight: "دانش‌آموزان دعوت «شدند» (مجهول: who were invited ← invited)",
      acceptedAnswers: ["invited"],
      itemErrorRules: [
        { errorCode: "g12-2-1-reduced-active-passive-swap", exactWrong: ["inviting", "invite", "invites"], pattern: /^(?:inviting|invite|invites)$/i },
      ],
      correctReasonFa:
        "جملهٔ کامل «who were invited» بوده که در کاهش مجهول به قسمت سوم فعل یعنی «invited» تبدیل می‌شود.",
      fullSentenceEn: "Most of the students invited to the party did not come.",
    },
    {
      id: "g12-2-1-sc2-c2",
      format: "fill-blank",
      difficulty: "medium",
      origin: "textbook",
      promptFa: "تثبیت ۲ (کاهش جمله‌وارهٔ معلوم از خط ۱۳۵۷ منبع — شکل صحیح فعل داخل پرانتز را بنویسید):",
      promptEn: "The person ___ to Richard is the new member. (talk)",
      cueHighlight: "آن شخص خودش «در حال صحبت کردن» است (معلوم: who is talking ← talking)",
      acceptedAnswers: ["talking"],
      itemErrorRules: [
        { errorCode: "g12-2-1-reduced-active-passive-swap", exactWrong: ["talked", "talk", "talks"], pattern: /^(?:talked|talk|talks)$/i },
      ],
      correctReasonFa:
        "چون مرجع (The person) فاعل و انجام‌دهندهٔ صحبت کردن است، کاهش معلوم «who is talking» برابر با «talking» است.",
      fullSentenceEn: "The person talking to Richard is the new member.",
    },
    {
      id: "g12-2-1-sc2-c3",
      format: "mcq",
      difficulty: "hard",
      origin: "textbook",
      promptFa: "تثبیت ۳ (تقابل مستقیم where و which در دو جملهٔ مکانی):",
      promptEn: "(a) This is the school ___ has a big library. / (b) Stratford is the town ___ Shakespeare was born.",
      cueHighlight: "(a) بلافاصله پس از جای خالی فعل «has» آمده ← which | (b) بند کامل بدون حرف اضافه ← where",
      options: ["which / where", "where / which", "where / where", "which / which"],
      acceptedAnswers: ["which / where"],
      optionErrorMap: {
        1: "g12-2-1-where-with-verb-or-prep",
        2: "g12-2-1-where-with-verb-or-prep",
        3: "g12-2-1-where-with-verb-or-prep",
      },
      correctReasonFa:
        "در جملهٔ (a) پس از جای خالی فعل «has» آمده و اسم مکان نقش فاعلی دارد پس «which» درست است؛ در جملهٔ (b) حرف اضافه‌ای باقی نمانده و نقش قید مکان است، پس «where» صحیح است.",
      fullSentenceEn: "This is the school which has a big library. / Stratford is the town where Shakespeare was born.",
    },
  ],
};

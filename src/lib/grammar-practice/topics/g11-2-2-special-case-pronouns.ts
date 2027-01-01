/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ ۲ برای مبحث [g11-2-2] (`grade-11:g11-2-2`):
 * ۳ فیلتر هم‌زمان کنکور: نوع ترکیب (جداشدنی/صفت+حرف‌اضافه)، مطابقت شمار ضمیر با مرجع، و ضمیر مفعولی در برابر فاعلی (خطوط ۷۳۳، ۷۵۳، ۷۹۱ و ۸۰۸ منبع).
 */

import type { SpecialCaseModule } from "../module-types";

export const G11_2_2_SPECIAL_CASE_PRONOUNS: SpecialCaseModule = {
  id: "g11-2-2-sc-agreement-and-adj-prep",
  titleFa: "مورد ویژه ۲: مطابقت شمار ضمیر، صفت + حرف اضافه و تمایز ضمیر مفعولی از فاعلی",
  sourceRefFa: "برگرفته از مثال‌های خطوط ۷۳۳–۷۳۴، جدول ص ۶۵ (خط ۷۵۳)، جدول ص ۶۶ (خط ۷۹۱) و تست جامع (خط ۱۰۶)",
  generalRuleFa:
    "در پاسخ به پرسش‌ها یا برای پرهیز از تکرار مفعول اسمی، می‌توان به‌جای اسمِ معرفی‌شده از ضمیر استفاده کرد.",
  specialConditionFa:
    "در تست‌های کنکوری باید ۳ فیلتر هم‌زمان رعایت شود: (۱) اگر ترکیب جداشدنی باشد ضمیر وسط می‌آید و اگر صفت + حرف اضافه (مثل afraid of / tired of / ashamed of) باشد ضمیر فقط بعد از حرف اضافه می‌آید؛ (۲) ضمیر باید هم‌شمار و هم‌جنس مرجع باشد (shoes / letters / leopards → them؛ radio / TV → it؛ brother → him)؛ (۳) فقط ضمیر مفعولی (me/you/him/her/it/us/them) مجاز است نه ضمیر فاعلی (he/she/they).",
  generalLabelFa: "تطابق با مرجع مفرد (it / him):",
  specialLabelFa: "تطابق با مرجع جمع و صفت + حرف اضافه (them):",
  comparisons: [
    {
      generalEn: "Please listen to the radio. -> OK, I'll listen to it.",
      specialEn: "Is the boy afraid of the leopards? -> Yes, he is afraid of them. (NOT: afraid them of / afraid of it)",
      noteFa: "مثال‌های رسمی خطوط ۷۳۳–۷۳۴ منبع: radio مفرد است (it) اما leopards جمع است (them) و هر دو پس از حرف اضافه می‌آیند.",
      origin: "textbook",
    },
    {
      generalEn: "Where are the letters? -> I picked them up. (NOT: picked it up / picked they up)",
      specialEn: "Your shoes are dirty; take them off. I'm tired of them.",
      noteFa: "تطابق شمار با اسم‌های جمع (letters / shoes → them) + ضمیر وسط در جداشدنی و بعد از حرف اضافه در صفتِ جدانشدنی.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g11-2-2-sc2-diag",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the correct sentence for plural 'shoes' and 'tired of':",
    promptFa: "تست تشخیص ۳ فیلتر هم‌زمان: جملهٔ درست برای مرجع جمع shoes و صفت با حرف اضافه tired of کدام است؟",
    cueHighlight: "shoes (جمع → them) + take off (جداشدنی → take them off) + tired of (جدانشدنی → tired of them)",
    options: [
      "Your shoes are dirty; take them off. I'm tired of them.",
      "Your shoes are dirty; take off them. I'm tired of them.",
      "Your shoes are dirty; take it off. I'm tired of them.",
      "Your shoes are dirty; take them off. I'm tired them of.",
    ],
    acceptedAnswers: ["Your shoes are dirty; take them off. I'm tired of them."],
    optionErrorMap: {
      1: "g11-2-2-pronoun-after-separable",
      2: "g11-2-2-pronoun-agreement",
      3: "g11-2-2-split-inseparable",
    },
    correctReasonFa:
      "مرجع shoes جمع است ← ضمیر them؛ فعل take off جداشدنی است ← take them off؛ صفت tired of جدانشدنی است ← tired of them.",
    fullSentenceEn: "Your shoes are dirty; take them off. I'm tired of them.",
  },
  focusedHintFa:
    "ابتدا شمار و جنس مرجع را مشخص کنید (shoes → them، brother → him)، سپس از جدول مفعولی (me/you/him/her/it/us/them) انتخاب کنید و جایگاه را طبق جداشدنی (وسط) یا صفت+حرف‌اضافه (بعد از حرف اضافه) بچینید.",
  consolidationItems: [
    {
      id: "g11-2-2-sc2-c1",
      difficulty: "medium",
      format: "mcq",
      origin: "textbook",
      promptEn: "I really felt ________ of the very impolite behavior that my friend had at the party.",
      promptFa: "تثبیت ۱ (تست واقعی آزمون جامع خط ۱۰۶ برای صفت + حرف اضافه جدول ص ۶۵): کدام صفت با حرف اضافهٔ of و معنای جمله هم‌نشین است؟",
      cueHighlight: "صفت + حرف اضافه جدانشدنی (جدول خط ۷۵۳): ashamed of (شرمنده از)",
      options: ["confused", "depressed", "worried", "ashamed"],
      acceptedAnswers: ["ashamed"],
      optionErrorMap: {
        0: "g11-2-2-split-inseparable",
        1: "g11-2-2-split-inseparable",
        2: "g11-2-2-split-inseparable",
      },
      correctReasonFa:
        "در جدول صفحهٔ ۶۵، ترکیب صفت + حرف اضافهٔ جدانشدنی «ashamed of» به معنی «شرمنده / خجالت‌زده از» آمده است (worry با about می‌آید).",
      fullSentenceEn: "I really felt ashamed of the very impolite behavior that my friend had at the party.",
    },
    {
      id: "g11-2-2-sc2-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "She woke up her little brother at 6 a.m. -> She woke ___ at 6 a.m.",
      promptFa: "تثبیت ۲ (تبدیل مفعول اسمی her little brother به ضمیر مفعولی با فعل جداشدنی wake up خط ۷۹۱):",
      cueHighlight: "her little brother (مفرد مذکر) + wake up (جداشدنی) → him up",
      acceptedAnswers: ["him up"],
      itemErrorRules: [
        {
          errorCode: "g11-2-2-pronoun-after-separable",
          exactWrong: ["up him"],
          pattern: /^up\s+him$/i,
        },
        {
          errorCode: "g11-2-2-subject-pronoun-used",
          exactWrong: ["he up", "up he"],
          pattern: /^(?:he\s+up|up\s+he)$/i,
        },
        {
          errorCode: "g11-2-2-pronoun-agreement",
          exactWrong: ["it up", "them up", "her up"],
          pattern: /^(?:it|them|her)\s+up$/i,
        },
      ],
      correctReasonFa:
        "مرجع her little brother مفرد مذکر است (ضمیر مفعولی him نه he و نه it) و چون wake up جداشدنی است، ضمیر دقیقاً میان دو جزء می‌آید: She woke him up.",
      fullSentenceEn: "She woke him up at 6 a.m.",
    },
  ],
};

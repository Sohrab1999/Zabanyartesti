/**
 * ۲ چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع برای مبحث [l3-g2] (`vision-one:l3-g2`):
 * ۱) ساختار `Let's` همیشه با `ourselves` (نکتهٔ ۲ خط ۲۷۸ و تست خط ۶۳)
 * ۲) ضمیر مفعولی بعد از حرف اضافهٔ مکان + تقابل `themselves` با `each other / one another` (نکته‌های ۵ و ۷ خط ۲۷۸)
 */

import type { SpecialCaseModule } from "../types";

const NONSTANDARD_RE = /\b(?:hisself|theirselves|ourself|meself|herselfs|himselfs|myselves|themself)\b/i;

export const V1_L3_G2_SPECIAL_CASES: readonly SpecialCaseModule[] = [
  {
    id: "v1-l3-g2-sc-lets-ourselves",
    titleFa: "مورد ویژهٔ ۱: ساختار Let's همیشه با ourselves می‌آید",
    sourceRefFa: "نکتهٔ ۲ کتاب درس ۳ (خط ۲۷۸) و تست خط ۶۳ کتاب Vision 1",
    generalRuleFa:
      "به‌طور معمول ضمیر انعکاسی یا تأکیدی بر اساس فاعل آشکار جمله انتخاب می‌شود (مثلاً I ← myself، she ← herself، they ← themselves).",
    specialConditionFa:
      "در جملات پیشنهادی که با Let's شروع می‌شوند فاعل پنهان «ما» است، زیرا Let's مخفف Let us است؛ بنابراین در این جملات همواره از ourselves (جمع) استفاده می‌کنیم و هرگز myself، yourselves یا صورت جعلی ourself نمی‌آوریم.",
    generalLabelFa: "جملهٔ امری خطاب به تو / شما:",
    specialLabelFa: "جملهٔ پیشنهادی با Let's (= Let us):",
    comparisons: [
      {
        generalEn: "Clean the room yourself!",
        specialEn: "Let's clean the room ourselves.",
        noteFa: "در جملهٔ امری خطاب به یک نفر از yourself و در پیشنهاد با Let's (= Let us) همیشه از ourselves استفاده می‌شود.",
        origin: "supplementary",
      },
      {
        generalEn: "Boys, please do the homework yourselves.",
        specialEn: "Let's clean all the building ourselves.",
        noteFa: "خطاب به چند نفر (Boys) با yourselves می‌آید، اما جملهٔ آغازشده با Let's همواره ourselves می‌گیرد.",
        origin: "textbook",
      },
    ],
    diagnosticItem: {
      id: "v1-l3-g2-sc1-diag",
      difficulty: "medium",
      format: "mcq",
      origin: "supplementary",
      promptEn: "Let's fix the bicycle ___.",
      promptFa: "ضمیر مناسب برای تکمیل این جملهٔ پیشنهادی با Let's را انتخاب کنید.",
      cueHighlight: "Let's (= Let us) → ourselves",
      options: ["ourselves", "ourself", "yourselves", "themselves"],
      acceptedAnswers: ["ourselves"],
      optionErrorMap: {
        1: "l3g2-nonstandard-form",
        2: "l3g2-singular-vs-plural-you",
        3: "l3g2-subject-pronoun-mismatch",
      },
      correctReasonFa: "چون Let's مخفف Let us (اول‌شخص جمع) است، ضمیر استاندارد و درست آن همیشه ourselves است.",
      fullSentenceEn: "Let's fix the bicycle ourselves.",
    },
    focusedHintFa:
      "Let's دقیقاً مخفف Let us (ما = اول‌شخص جمع) است؛ پس ضمیر متناظر آن همیشه ourselves با پسوند جمع -selves است (نه ourself و نه yourselves).",
    consolidationItems: [
      {
        id: "v1-l3-g2-sc1-c1",
        difficulty: "medium",
        format: "fill-blank",
        origin: "supplementary",
        promptEn: "Boys, enjoy ___ at the party!",
        promptFa: "مخاطب جمله چند نفر (Boys) است؛ ضمیر انعکاسی درست را بنویسید.",
        cueHighlight: "Boys (مخاطب جمع)",
        acceptedAnswers: ["yourselves"],
        itemErrorRules: [
          { errorCode: "l3g2-singular-vs-plural-you", exactWrong: ["yourself"] },
          { errorCode: "l3g2-nonstandard-form", pattern: NONSTANDARD_RE },
          { errorCode: "l3g2-subject-pronoun-mismatch", exactWrong: ["themselves", "ourselves", "himself", "myself"] },
        ],
        correctReasonFa: "در جملهٔ امری خطاب به بیش از یک نفر (Boys) از صورت جمع yourselves استفاده می‌کنیم.",
        fullSentenceEn: "Boys, enjoy yourselves at the party!",
      },
      {
        id: "v1-l3-g2-sc1-c2",
        difficulty: "medium",
        format: "fill-blank",
        origin: "supplementary",
        promptEn: "Let's enjoy ___ on this weekend trip!",
        promptFa: "با توجه به آغاز جمله با Let's، ضمیر انعکاسی استاندارد را بنویسید.",
        cueHighlight: "Let's (= Let us)",
        acceptedAnswers: ["ourselves"],
        itemErrorRules: [
          { errorCode: "l3g2-nonstandard-form", pattern: NONSTANDARD_RE },
          { errorCode: "l3g2-subject-pronoun-mismatch", exactWrong: ["myself", "yourselves", "themselves", "yourself"] },
        ],
        correctReasonFa: "همراه با Let's همیشه ضمیر جمع ourselves می‌آید: Let's enjoy ourselves.",
        fullSentenceEn: "Let's enjoy ourselves on this weekend trip!",
      },
    ],
  },
  {
    id: "v1-l3-g2-sc-place-and-each-other",
    titleFa: "مورد ویژهٔ ۲: حرف اضافهٔ مکان (ضمیر مفعولی) و عمل متقابل (each other)",
    sourceRefFa: "نکته‌های ۵ و ۷ کتاب درس ۳ (خط ۲۷۸ کتاب Vision 1)",
    generalRuleFa:
      "وقتی فاعل و مفعول یک نفر یا یک گروه باشند و عمل به خودشان برگردد، از ضمیر انعکاسی (myself ... themselves) استفاده می‌کنیم.",
    specialConditionFa:
      "دو استثنای کلیدی منبع: (۱) پس از حروف اضافهٔ مکان (among، behind، beside، near) به‌جای ضمیر انعکاسی از ضمیر مفعولی (him، her، them) استفاده می‌کنیم؛ (۲) وقتی دو یا چند نفر کاری را روی «همدیگر» انجام دهند (عمل متقابل)، به‌جای themselves از each other یا one another استفاده می‌کنیم.",
    generalLabelFa: "بازگشتی به خود (انعکاسی):",
    specialLabelFa: "حرف اضافهٔ مکان (مفعولی) / متقابل (همدیگر):",
    comparisons: [
      {
        generalEn: "I saw myself in the mirror.",
        specialEn: "They divided the money among them.",
        noteFa: "طبق نکتهٔ ۵ منبع، پس از حرف اضافهٔ مکان (among) از ضمیر مفعولی (them) استفاده می‌شود.",
        origin: "textbook",
      },
      {
        generalEn: "They blamed themselves.",
        specialEn: "They blamed each other.",
        noteFa: "themselves یعنی هرکس خودش را سرزنش کرد، اما each other یعنی همدیگر را سرزنش کردند (متقابل).",
        origin: "supplementary",
      },
      {
        generalEn: "He looked at himself in the mirror.",
        specialEn: "He saw a shadow behind him.",
        noteFa: "behind حرف اضافهٔ مکان است؛ پس ضمیر مفعولی him می‌آید نه himself.",
        origin: "supplementary",
      },
    ],
    diagnosticItem: {
      id: "v1-l3-g2-sc2-diag",
      difficulty: "medium",
      format: "mcq",
      origin: "supplementary",
      promptEn: "He saw a shadow behind ___.",
      promptFa: "با توجه به حرف اضافهٔ مکان behind، گزینهٔ درست را انتخاب کنید.",
      cueHighlight: "behind (حرف اضافهٔ مکان)",
      options: ["him", "himself", "hisself", "each other"],
      acceptedAnswers: ["him"],
      optionErrorMap: {
        1: "l3g2-reflexive-after-place-prep",
        2: "l3g2-nonstandard-form",
        3: "l3g2-reflexive-vs-each-other",
      },
      correctReasonFa: "پس از حرف اضافهٔ مکان behind طبق نکتهٔ ۵ منبع از ضمیر مفعولی (him) استفاده می‌کنیم.",
      fullSentenceEn: "He saw a shadow behind him.",
    },
    focusedHintFa:
      "به حرف اضافهٔ behind دقت کنید: behind نشان‌دهندهٔ مکان است، پس طبق نکتهٔ ۵ منبع پس از آن ضمیر مفعولی (him) می‌آید نه انعکاسی (himself).",
    consolidationItems: [
      {
        id: "v1-l3-g2-sc2-c1",
        difficulty: "hard",
        format: "fill-blank",
        origin: "supplementary",
        promptEn: "Sara and Mina looked at ___ (themselves / each other) and smiled.",
        promptFa: "سارا و مینا به «همدیگر» نگاه کردند و لبخند زدند؛ عبارت درست را بنویسید.",
        cueHighlight: "عمل متقابل (همدیگر)",
        acceptedAnswers: ["each other", "one another"],
        itemErrorRules: [
          { errorCode: "l3g2-reflexive-vs-each-other", exactWrong: ["themselves", "herself"] },
          { errorCode: "l3g2-nonstandard-form", pattern: NONSTANDARD_RE },
        ],
        correctReasonFa: "نگاه کردن و لبخند زدن به همدیگر یک عمل متقابل است؛ پس each other (یا one another) درست است.",
        fullSentenceEn: "Sara and Mina looked at each other and smiled.",
      },
      {
        id: "v1-l3-g2-sc2-c2",
        difficulty: "hard",
        format: "fill-blank",
        origin: "supplementary",
        promptEn: "She put the bag beside ___ (her / herself).",
        promptFa: "با توجه به حرف اضافهٔ مکان beside (در کنار)، ضمیر درست را بنویسید.",
        cueHighlight: "beside (حرف اضافهٔ مکان)",
        acceptedAnswers: ["her"],
        itemErrorRules: [
          { errorCode: "l3g2-reflexive-after-place-prep", exactWrong: ["herself"] },
          { errorCode: "l3g2-nonstandard-form", pattern: NONSTANDARD_RE },
          { errorCode: "l3g2-reflexive-vs-each-other", exactWrong: ["each other"] },
        ],
        correctReasonFa: "پس از حرف اضافهٔ مکان beside از ضمیر مفعولی her استفاده می‌شود: beside her.",
        fullSentenceEn: "She put the bag beside her.",
      },
    ],
  },
];

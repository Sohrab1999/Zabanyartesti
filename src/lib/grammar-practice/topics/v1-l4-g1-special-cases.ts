/**
 * ۲ چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع برای مبحث [l4-g1] (`vision-one:l4-g1`):
 * ۱) صرف، منفی و سؤالی کردن `have to / has to / had to` با `do/does/did` (نکتهٔ خط ۳۳۸)
 * ۲) حدس منطقی مثبت (`must`) در برابر منفی (`can't`, نه `mustn't`) + `be` ساده (نکتهٔ کنکوری خط ۳۴۳)
 */

import type { SpecialCaseModule } from "../types";

const HAVE_TO_AUX_RE = /\b(?:hasn't|haven't|hadn't)\s+to\b|\b(?:doesn't|didn't|does not|did not|don't|do not)\s+(?:has|had)\s+to\b/i;

export const V1_L4_G1_SPECIAL_CASES: readonly SpecialCaseModule[] = [
  {
    id: "v1-l4-g1-sc-have-to",
    titleFa: "مورد ویژهٔ ۱: منفی و سؤالی کردن have to / has to / had to با do/does/did",
    sourceRefFa: "نکتهٔ have to / has to / had to کتاب درس ۴ (خط ۳۳۸ کتاب Vision 1)",
    generalRuleFa:
      "افعال ناقص واقعی (can، should، must) خودشان با افزودن not منفی و با جابه‌جایی سؤالی می‌شوند (مانند mustn't و Can you...?).",
    specialConditionFa:
      "ساختار have to / has to / had to شبیه‌ناقص است؛ در حال ساده با do/does و در گذشته (had to) با did/didn't منفی و سؤالی می‌شود و پس از doesn't / didn't / Does / Did، هم has و هم had به شکل سادهٔ have to برمی‌گردند.",
    generalLabelFa: "فعل ناقص واقعی (must / can):",
    specialLabelFa: "شبیه‌ناقص have to (با do/does/did):",
    comparisons: [
      {
        generalEn: "She mustn't go.",
        specialEn: "She doesn't have to go.",
        noteFa: "mustn't یعنی «ممنوع است»، اما doesn't have to یعنی «مجبور نیست / اختیاری است» و با doesn't + have to ساخته می‌شود.",
        origin: "supplementary",
      },
      {
        generalEn: "He had to stay.",
        specialEn: "Did he have to stay? / He didn't have to stay.",
        noteFa: "در گذشته برای منفی و سؤالی از did/didn't استفاده می‌کنیم و had to به have to برمی‌گردد (نه didn't had to و نه Had he to).",
        origin: "supplementary",
      },
    ],
    diagnosticItem: {
      id: "v1-l4-g1-sc1-diag",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Yesterday, Reza ___ (not have to) stay at home, so he went out.",
      promptFa: "شکل منفی گذشتهٔ have to را با توجه به قید Yesterday بنویسید.",
      cueHighlight: "Yesterday → didn't have to",
      acceptedAnswers: ["didn't have to", "did not have to"],
      itemErrorRules: [
        { errorCode: "l4g1-have-to-auxiliary-error", exactWrong: ["didn't had to", "did not had to", "hadn't to", "had not to", "doesn't have to", "don't have to", "hasn't to", "haven't to"], pattern: HAVE_TO_AUX_RE },
        { errorCode: "l4g1-function-mismatch", exactWrong: ["mustn't", "must not", "can't", "couldn't"] },
      ],
      correctReasonFa: "نشانهٔ Yesterday زمان گذشته را نشان می‌دهد؛ پس با کمکی didn't و شکل سادهٔ have to منفی می‌شود: didn't have to.",
      fullSentenceEn: "Yesterday, Reza didn't have to stay at home, so he went out.",
    },
    focusedHintFa:
      "قید Yesterday نشان می‌دهد زمان جمله گذشته است؛ پس از کمکی didn't (یا did not) استفاده کنید و بلافاصله شکل سادهٔ have to را بیاورید (هرگز didn't had to یا hadn't to ننویسید).",
    consolidationItems: [
      {
        id: "v1-l4-g1-sc1-c1",
        difficulty: "medium",
        format: "fill-blank",
        origin: "supplementary",
        promptEn: "Does your sister ___ (have to) study tonight?",
        promptFa: "پس از فعل کمکی Does، صورت درست have to را در جای‌خالی بنویسید.",
        cueHighlight: "Does + ... + have to (ساده)",
        acceptedAnswers: ["have to"],
        itemErrorRules: [
          { errorCode: "l4g1-have-to-auxiliary-error", exactWrong: ["has to", "had to", "having to"] },
          { errorCode: "l4g1-to-or-inflection-after-modal", exactWrong: ["to have to", "have"] },
        ],
        correctReasonFa: "پس از Does (حتی برای فاعل مفرد your sister)، فعل همیشه به شکل سادهٔ have to برمی‌گردد.",
        fullSentenceEn: "Does your sister have to study tonight?",
      },
      {
        id: "v1-l4-g1-sc1-c2",
        difficulty: "hard",
        format: "fill-blank",
        origin: "supplementary",
        promptEn: "She ___ (not have to) wear a uniform on Fridays.",
        promptFa: "شکل منفی حال سادهٔ have to را برای فاعل She بنویسید.",
        cueHighlight: "She (حال ساده) → doesn't have to",
        acceptedAnswers: ["doesn't have to", "does not have to"],
        itemErrorRules: [
          { errorCode: "l4g1-have-to-auxiliary-error", exactWrong: ["hasn't to", "has not to", "doesn't has to", "does not has to", "don't have to", "didn't have to"], pattern: HAVE_TO_AUX_RE },
          { errorCode: "l4g1-function-mismatch", exactWrong: ["mustn't", "must not", "can't"] },
        ],
        correctReasonFa: "برای منفی کردن has to در زمان حال ساده از doesn't + have to استفاده می‌کنیم: She doesn't have to wear...",
        fullSentenceEn: "She doesn't have to wear a uniform on Fridays.",
      },
    ],
  },
  {
    id: "v1-l4-g1-sc-deduction-be",
    titleFa: "مورد ویژهٔ ۲: حدس منطقی منفی با can't (نه mustn't) و شکل سادهٔ be",
    sourceRefFa: "نکتهٔ کنکوری کتاب درس ۴ (خط ۳۴۳ کتاب Vision 1)",
    generalRuleFa:
      "در جملات معمولی منفی must برابر mustn't (ممنوعیت) است و برای فاعل مفرد he/she از is استفاده می‌شود.",
    specialConditionFa:
      "در «حدس منطقی»، متضاد must be برابر can't be است (هرگز mustn't be نیست!)؛ همچنین پس از همهٔ افعال ناقص (may، must، can't، should) برای فعل بودن فقط خودِ شکل سادهٔ be می‌آید نه am/is/are.",
    generalLabelFa: "حدس منطقی مثبت / ممنوعیت:",
    specialLabelFa: "حدس منطقی منفی و be ساده:",
    comparisons: [
      {
        generalEn: "They worked all day; they must be very tired.",
        specialEn: "You just ate two pizzas; you can't be hungry!",
        noteFa: "برگرفته از نکتهٔ خط ۳۴۳ منبع: حدس منطقی مثبت با must be و حدس منطقی منفی همیشه با can't be بیان می‌شود.",
        origin: "textbook",
      },
      {
        generalEn: "You mustn't park here.",
        specialEn: "He may be asleep now.",
        noteFa: "mustn't برای قانون/ممنوعیت است؛ و بعد از افعال ناقص مثل may فقط شکل سادهٔ be می‌آید نه may is.",
        origin: "supplementary",
      },
    ],
    diagnosticItem: {
      id: "v1-l4-g1-sc2-diag",
      difficulty: "medium",
      format: "mcq",
      origin: "supplementary",
      promptEn: "That man ___ be Ali; Ali is in Tabriz right now!",
      promptFa: "برای بیان «غیرممکن بودن از نظر منطقی» کدام گزینه درست است؟",
      cueHighlight: "حدس منطقی منفی → can't",
      options: ["can't", "mustn't", "doesn't have to", "can't is"],
      acceptedAnswers: ["can't"],
      optionErrorMap: { 1: "l4g1-mustnt-instead-of-cant-deduction", 2: "l4g1-function-mismatch", 3: "l4g1-to-or-inflection-after-modal" },
      correctReasonFa: "چون علی در تبریز است، غیرممکن است آن مرد علی باشد؛ حدس منطقی منفی همیشه با can't بیان می‌شود (نه mustn't).",
      fullSentenceEn: "That man can't be Ali; Ali is in Tabriz right now!",
    },
    focusedHintFa:
      "اینجا قانون یا ممنوعیت مطرح نیست، بلکه یک استنتاج منطقی منفی است («غیرممکن است علی باشد»)؛ پس طبق نکتهٔ کنکوری منبع از can't استفاده کنید و پس از آن فقط be ساده بیاورید.",
    consolidationItems: [
      {
        id: "v1-l4-g1-sc2-c1",
        difficulty: "medium",
        format: "mcq",
        origin: "supplementary",
        promptEn: "He isn't answering the phone. He ___ asleep.",
        promptFa: "شکل درست «فعل ناقص + فعل بودن» را انتخاب کنید.",
        cueHighlight: "modal + be (ساده)",
        options: ["may be", "may is", "may to be", "might is"],
        acceptedAnswers: ["may be"],
        optionErrorMap: { 1: "l4g1-to-or-inflection-after-modal", 2: "l4g1-to-or-inflection-after-modal", 3: "l4g1-to-or-inflection-after-modal" },
        correctReasonFa: "پس از فعل ناقص may فقط شکل سادهٔ be می‌آید (بدون to و بدون صرف به is).",
        fullSentenceEn: "He isn't answering the phone. He may be asleep.",
      },
      {
        id: "v1-l4-g1-sc2-c2",
        difficulty: "medium",
        format: "mcq",
        origin: "supplementary",
        promptEn: "Visitors ___ smoke inside the hospital; it is strictly forbidden.",
        promptFa: "برای بیان «ممنوعیت قانونی» کدام گزینه درست است؟",
        cueHighlight: "قانون و ممنوعیت شدید → mustn't",
        options: ["mustn't", "don't have to", "can't be", "must to not"],
        acceptedAnswers: ["mustn't"],
        optionErrorMap: { 1: "l4g1-function-mismatch", 2: "l4g1-function-mismatch", 3: "l4g1-to-or-inflection-after-modal" },
        correctReasonFa: "در قانون و ممنوعیت شدید (strictly forbidden) از mustn't استفاده می‌کنیم.",
        fullSentenceEn: "Visitors mustn't smoke inside the hospital; it is strictly forbidden.",
      },
      {
        id: "v1-l4-g1-sc2-c3",
        difficulty: "hard",
        format: "mcq",
        origin: "supplementary",
        promptEn: "Tomorrow is a holiday, so Mina ___ wake up at 6 a.m.",
        promptFa: "برای بیان «نبود اجبار / بی‌نیازی» کدام گزینه درست است؟",
        cueHighlight: "تعطیل است (مجبور نیست) → doesn't have to",
        options: ["doesn't have to", "mustn't", "can't", "hasn't to"],
        acceptedAnswers: ["doesn't have to"],
        optionErrorMap: { 1: "l4g1-function-mismatch", 2: "l4g1-function-mismatch", 3: "l4g1-have-to-auxiliary-error" },
        correctReasonFa: "چون فردا تعطیل است، مینا «مجبور نیست» ساعت ۶ بیدار شود (اختیاری است) ← doesn't have to.",
        fullSentenceEn: "Tomorrow is a holiday, so Mina doesn't have to wake up at 6 a.m.",
      },
    ],
  },
];

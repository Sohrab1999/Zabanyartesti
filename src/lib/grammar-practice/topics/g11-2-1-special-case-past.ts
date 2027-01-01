/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ ۲ برای مبحث [g11-2-1] (`grade-11:g11-2-1`):
 * مرز قید زمان دقیق گذشته/رویداد بی‌اثر در حال (گذشتهٔ ساده) در برابر کاربرد always/never در حال کامل (خطوط ۶۴۲–۷۱۲ منبع).
 */

import type { SpecialCaseModule } from "../module-types";

export const G11_2_1_SPECIAL_CASE_PAST: SpecialCaseModule = {
  id: "g11-2-1-sc-past-border-and-always",
  titleFa: "مورد ویژه ۲: مرز طلایی با گذشتهٔ ساده (قید دقیق/عمل بی‌اثر) و کاربرد always / never در حال کامل",
  sourceRefFa: "برگرفته از نکات صفحات ۶۱–۶۲ (خطوط ۶۴۲–۶۴۵، ۶۸۲ و ۶۹۹–۷۱۲) در src/data/grade-11/grammar.ts",
  generalRuleFa:
    "معمولاً واژه‌های تکرار (several times) با حال کامل و قیدهای تکرار (always / never) با زمان حال ساده همراه می‌شوند.",
  specialConditionFa:
    "دو نکتهٔ پرتلهٔ منبع: (۱) به‌محض آمدن قید زمان دقیقِ گذشته (last year / last week / yesterday / ago) یا بی‌اثر بودن عمل در حال (مانند مرگ فرد در گذشته)، حتی همراه با several times نیز باید از «گذشتهٔ ساده» استفاده کرد؛ (۲) قیدهای always و never برای تداوم/تجربه تا اکنون، پیش از P.P. در «حال کامل» نیز می‌آیند.",
  generalLabelFa: "تکرار تا اکنون در حال کامل:",
  specialLabelFa: "تغییر زمان با قید گذشته و کاربرد always/never:",
  comparisons: [
    {
      generalEn: "We have seen this movie several times.",
      specialEn: "We saw this movie several times last year. / Marlon Brando died many years ago.",
      noteFa: "مثال‌های رسمی خطوط ۶۸۱–۶۸۲ و ۷۰۱ منبع: حضور last year یا عمل تمام‌شده و بی‌اثر در حال، جمله را حتماً به گذشتهٔ ساده می‌برد.",
      origin: "textbook",
    },
    {
      generalEn: "We always play football on Fridays.",
      specialEn: "We've always been interested in football. / He has never traveled to Madrid.",
      noteFa: "مثال‌های رسمی خط ۷۱۱ منبع: always و never پیش از شکل سوم فعل (P.P.) برای تداوم و تجربه تا لحظهٔ حال به کار می‌روند.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g11-2-1-sc2-diag",
    difficulty: "hard",
    format: "mcq",
    origin: "textbook",
    promptEn: "Choose the sentence that respects BOTH the past-time rule and 'always' in Present Perfect:",
    promptFa: "تست تشخیص دو استثنای منبع (قید دقیق last year + قید always در حال کامل): کدام گزینه درست است؟",
    cueHighlight: "last year → گذشتهٔ ساده (saw) | تداوم تا حال با always → we've always liked",
    options: [
      "We saw this movie several times last year, and we've always liked it.",
      "We have seen this movie several times last year, and we've always liked it.",
      "We saw this movie several times last year, and we always has liked it.",
      "We have saw this movie several times last year, and we've always liked it.",
    ],
    acceptedAnswers: ["We saw this movie several times last year, and we've always liked it."],
    optionErrorMap: {
      1: "g11-2-1-past-adverb-with-perfect",
      2: "g11-2-1-subject-have-has-mismatch",
      3: "g11-2-1-v2-or-base-instead-of-pp",
    },
    correctReasonFa:
      "قید زمان دقیق last year جملهٔ اول را به گذشتهٔ ساده (saw) می‌برد و در جملهٔ دوم، قید always برای علاقهٔ مداوم تا امروز میان 've و liked قرار می‌گیرد.",
    fullSentenceEn: "We saw this movie several times last year, and we've always liked it.",
  },
  focusedHintFa:
    "قید last year زمانِ دقیق و بسته‌شده در گذشته است ← فقط گذشتهٔ ساده (saw)؛ اما برای بیان علاقه از گذشته تا امروز همراه با always، حال کامل (we've always liked) کاملاً درست است.",
  consolidationItems: [
    {
      id: "g11-2-1-sc2-c1",
      difficulty: "medium",
      format: "mcq",
      origin: "textbook",
      promptEn: "Has your old grandfather ________ this interesting book?  (write)",
      promptFa: "تست واقعی آزمون جامع کل کتاب (خط ۵۲): پس از Has در پرسشی حال کامل، کدام شکل فعل write درست است؟",
      cueHighlight: "Has + subject + P.P. (write → wrote → written)",
      options: ["written", "wrote", "writing", "write"],
      acceptedAnswers: ["written"],
      optionErrorMap: {
        1: "g11-2-1-v2-or-base-instead-of-pp",
        2: "g11-2-1-v2-or-base-instead-of-pp",
        3: "g11-2-1-v2-or-base-instead-of-pp",
      },
      correctReasonFa:
        "در جملهٔ پرسشی حال کامل پس از Has + فاعل حتماً شکل سوم فعل (Past Participle) می‌آید؛ شکل سوم write برابر با written است.",
      fullSentenceEn: "Has your old grandfather written this interesting book?",
    },
    {
      id: "g11-2-1-sc2-c2",
      difficulty: "medium",
      format: "mcq",
      origin: "textbook",
      promptEn: "Mr. Thomson has just received an offer for a job but he ________ what to do about it yet.",
      promptFa: "تست واقعی درس ۲ (خط ۶۴): با توجه به فاعل مفرد he و قید yet در انتهای جمله، کدام گزینه درست است؟",
      cueHighlight: "he (سوم‌شخص مفرد) + yet → hasn't decided",
      options: ["didn't decide", "hadn't decided", "hasn't decided", "won't decide"],
      acceptedAnswers: ["hasn't decided"],
      optionErrorMap: {
        0: "g11-2-1-past-adverb-with-perfect",
        1: "g11-2-1-past-adverb-with-perfect",
        3: "g11-2-1-yet-already-position-or-polarity",
      },
      correctReasonFa:
        "قید yet در انتهای جملهٔ منفی نشانهٔ زمان حال کامل است و با فاعل سوم‌شخص مفرد he به‌صورت hasn't decided به کار می‌رود.",
      fullSentenceEn: "Mr. Thomson has just received an offer for a job but he hasn't decided what to do about it yet.",
    },
  ],
};

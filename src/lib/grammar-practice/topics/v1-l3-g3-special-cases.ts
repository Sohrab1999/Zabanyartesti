/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ منبع برای مبحث [l3-g3] (`vision-one:l3-g3`):
 * افعال دومعنایی (`have, think, taste, smell, look, see, appear, feel, weigh` — نکتهٔ خطوط ۳۰۲–۳۱۰ منبع)
 * که در معنای حالتی فقط ساده می‌آیند و در معنای کنشی/حرکتی کاملاً استمراری می‌شوند.
 */

import type { SpecialCaseModule } from "../types";

const PURE_STATE_ING_RE =
  /\b(?:(?:am|is|are|was|were|'m|'s|'re)\s+)?(?:owning|needing|knowing|belonging|wanting|loving|liking|hating)\b/i;

export const V1_L3_G3_SPECIAL_CASES: readonly SpecialCaseModule[] = [
  {
    id: "v1-l3-g3-sc-dual-verbs",
    titleFa: "مورد ویژهٔ منبع: افعال دومعنایی (have, think, taste, smell, look, feel, weigh)",
    sourceRefFa: "نکتهٔ افعال دومعنایی کتاب درس ۳ (خطوط ۳۰۲–۳۱۰ کتاب Vision 1)",
    generalRuleFa:
      "به‌طور کلی افعال حالتیِ ۴ دستهٔ جدول منبع (افکار، مالکیت، ربطی/حسی، احساسات) بیانگر وضعیت هستند و هرگز در زمان‌های استمراری (-ing) نمی‌آیند.",
    specialConditionFa:
      "هرگاه افعال دومعنایی منبع (have، think، taste، smell، look، see، appear، feel، weigh) در معنای «کنشی و حرکتی» به کار روند — مثل have = خوردن/سپری کردن، think about = در حال فکر کردن، taste/smell = چشیدن/بوییدن، look at = نگاه کردن، weigh = وزن کردن — کاملاً می‌توانند استمراری (-ing) شوند.",
    generalLabelFa: "معنای حالتی (فقط زمان ساده):",
    specialLabelFa: "معنای کنشی (قابل استمراری‌شدن):",
    comparisons: [
      {
        generalEn: "She has a red car.",
        specialEn: "She is having lunch now.",
        noteFa: "have در معنای «داشتن/مالکیت» حالتی و ساده است، اما در معنای «خوردن غذا» کنشی است و استمراری می‌شود.",
        origin: "supplementary",
      },
      {
        generalEn: "This soup tastes great.",
        specialEn: "The chef is tasting the soup now.",
        noteFa: "taste به معنای «مزه دادن» ویژگیِ حالتی است (ساده)، اما به معنای «چشیدن» یک عمل فیزیکی است (استمراری).",
        origin: "supplementary",
      },
      {
        generalEn: "He looks tired.",
        specialEn: "He is looking at the board now.",
        noteFa: "look به معنای «به نظر رسیدن» حالتی است (ساده)، اما look at به معنای «نگاه کردن» کنشی و استمراری‌پذیر است.",
        origin: "supplementary",
      },
    ],
    diagnosticItem: {
      id: "v1-l3-g3-sc1-diag",
      difficulty: "medium",
      format: "mcq",
      origin: "supplementary",
      promptEn: "A: Where is Ali?   B: He ___ lunch in the kitchen right now.",
      promptFa: "با توجه به معنای کنشی have lunch («ناهار خوردن») و قید right now، گزینهٔ درست را انتخاب کنید.",
      cueHighlight: "have lunch (خوردن = کنشی) + right now",
      options: ["is having", "has", "had", "is owning"],
      acceptedAnswers: ["is having"],
      optionErrorMap: {
        1: "l3g3-dual-verb-meaning-missed",
        2: "l3g3-tense-time-mismatch",
        3: "l3g3-continuous-on-pure-state-verb",
      },
      correctReasonFa: "have lunch به معنای «ناهار خوردن» یک فعل کنشی است و در حضور قید right now باید به‌صورت حال استمراری (is having) بیاید.",
      fullSentenceEn: "A: Where is Ali? B: He is having lunch in the kitchen right now.",
    },
    focusedHintFa:
      "به ترکیب «have lunch» و قید «right now» توجه کنید: اینجا have یعنی «خوردن» (عمل فیزیکی) ← is having؛ اما در «have two bicycles» یعنی مالکیت (حالت) ← has.",
    consolidationItems: [
      {
        id: "v1-l3-g3-sc1-c1",
        difficulty: "medium",
        format: "fill-blank",
        origin: "supplementary",
        promptEn: "Ali ___ (have) two bicycles.",
        promptFa: "آیا have در این جمله مالکیت را نشان می‌دهد یا خوردن را؟ شکل درست فعل را بنویسید.",
        cueHighlight: "have + two bicycles (مالکیت = حالتی)",
        acceptedAnswers: ["has"],
        itemErrorRules: [
          { errorCode: "l3g3-dual-verb-meaning-missed", exactWrong: ["is having", "'s having", "was having", "having"] },
          { errorCode: "l3g3-continuous-on-pure-state-verb", pattern: PURE_STATE_ING_RE },
          { errorCode: "l3g3-tense-time-mismatch", exactWrong: ["have", "had"] },
        ],
        correctReasonFa: "have در معنای «مالکیت دو دوچرخه» حالتی است و استمراری نمی‌شود؛ برای سوم‌شخص مفرد (Ali) شکل حال ساده has درست است.",
        fullSentenceEn: "Ali has two bicycles.",
      },
      {
        id: "v1-l3-g3-sc1-c2",
        difficulty: "medium",
        format: "fill-blank",
        origin: "supplementary",
        promptEn: "I ___ (think) this lesson is easy.",
        promptFa: "think اینجا به معنای «عقیده داشتن / باور داشتن» است؛ شکل درست فعل را بنویسید.",
        cueHighlight: "think = عقیده داشتن (حالتی)",
        acceptedAnswers: ["think"],
        itemErrorRules: [
          { errorCode: "l3g3-dual-verb-meaning-missed", exactWrong: ["am thinking", "'m thinking", "was thinking", "thinking"] },
          { errorCode: "l3g3-tense-time-mismatch", exactWrong: ["thought", "thinks"] },
        ],
        correctReasonFa: "وقتی think به معنای «عقیده داشتن» باشد فعل حالتی است و در زمان ساده (think) به کار می‌رود.",
        fullSentenceEn: "I think this lesson is easy.",
      },
      {
        id: "v1-l3-g3-sc1-c3",
        difficulty: "hard",
        format: "fill-blank",
        origin: "supplementary",
        promptEn: "Be quiet! She ___ (think) about the math problem now.",
        promptFa: "think about به معنای «در حال اندیشیدن/فکر کردن» همراه با قید now است؛ شکل درست را بنویسید.",
        cueHighlight: "Be quiet! · think about (کنشی) + now",
        acceptedAnswers: ["is thinking", "'s thinking"],
        itemErrorRules: [
          { errorCode: "l3g3-dual-verb-meaning-missed", exactWrong: ["thinks", "think"] },
          { errorCode: "l3g3-tense-time-mismatch", exactWrong: ["was thinking", "thought"] },
        ],
        correctReasonFa: "think about یعنی «در حال فکر کردن دربارهٔ موضوعی» (کنشی) و با نشانه‌های Be quiet! و now به صورت حال استمراری (is thinking) می‌آید.",
        fullSentenceEn: "Be quiet! She is thinking about the math problem now.",
      },
    ],
  },
];

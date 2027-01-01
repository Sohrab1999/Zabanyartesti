/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۱ برای مبحث [g12-2-2] (`grade-12:g12-2-2`):
 * کاربرد «were» برای تمام فاعل‌ها در شرطی نوع دوم، حذف «if» با پیش‌آوردن «Were» و «Had»
 * (بدون علامت سؤال) و ممنوعیت اکید مخفف «Hadn't» در ابتدای جملهٔ وارونه.
 */

import type { SpecialCaseModule } from "../module-types";

export const G12_2_2_SPECIAL_CASE_WERE_HAD_INVERSION: SpecialCaseModule = {
  id: "g12-2-2-sc-were-had-inversion",
  titleFa: "مورد ویژه ۱: «were» برای تمام فاعل‌ها، حذف «if» با Were / Had و ممنوعیت «Hadn't»",
  sourceRefFa: "کتاب جامع Vision Three — درس ۲ (`grammar.ts` خطوط ۱۴۴۴–۱۴۹۸)",
  generalRuleFa:
    "در جملات شرطی معمولی، بند شرط با «if» آغاز می‌شود و در گذشتهٔ سادهٔ معمولی برای I/he/she/it از «was» استفاده می‌کنیم (مثلاً If I had money, I would travel.).",
  specialConditionFa:
    "سه قاعدهٔ طلایی آزمون نهایی و کنکور: (۱) در شرطی نوع دوم، برای فعل to be با تمام فاعل‌ها (I, he, she, it, my brother) معیار استاندارد «were» است (If I were you)؛ (۲) در شرطی نوع دومِ دارای were و شرطی نوع سومِ دارای had، می‌توان «if» را حذف و «Were» یا «Had» را به اول جمله آورد، بدون آنکه علامت سؤال بگذاریم؛ (۳) در حذف if شرطی نوع سومِ منفی، هرگز «Hadn't» به اول جمله نمی‌آید و باید «Had + Subject + not + P.P.» نوشت.",
  generalLabelFa: "ساختار شرطی معمولی همراه با If",
  specialLabelFa: "Were + S ... (بدون علامت سؤال) | Had + S + not + P.P. (بدون Hadn't)",
  comparisons: [
    {
      generalEn: "If I were rich, I might spend all my time traveling.",
      specialEn: "Were I rich, I might spend all my time traveling.",
      noteFa: "خطوط ۱۴۵۵ و ۱۴۶۸ منبع: «if» حذف شده و «Were» به ابتدای جمله آمده است؛ جمله خبری می‌ماند و علامت سؤال نمی‌گیرد.",
      origin: "textbook",
    },
    {
      generalEn: "If I had known you wanted to talk to me, I wouldn't have left the office.",
      specialEn: "Had I known you wanted to talk to me, I wouldn't have left the office.",
      noteFa: "خط ۱۴۹۵ منبع: در شرطی نوع سوم، با حذف «if» فعل کمکی «Had» پیش از فاعل قرار می‌گیرد.",
      origin: "textbook",
    },
    {
      generalEn: "If we hadn't missed the plane, we would all have been killed in the crash.",
      specialEn: "Had we not missed the plane, we would all have been killed in the crash.",
      noteFa: "خط ۱۴۹۶ منبع: در حالت منفیِ وارونه هرگز «Hadn't we missed...» نمی‌نویسیم؛ «not» پس از فاعل می‌آید.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g12-2-2-sc1-diag",
    format: "mcq",
    difficulty: "hard",
    origin: "supplementary",
    promptFa: "کدام یک از جملات شرطی زیر از نظر گرامر استاندارد و کنکوری «نادرست (INCORRECT)» است؟",
    promptEn: "Which sentence is grammatically INCORRECT?",
    cueHighlight: "به قانون جایگاه «not» در حذف if شرطی نوع سوم (ممنوعیت Hadn't در آغاز جمله) دقت کنید",
    options: [
      "Hadn't she studied hard, she would have failed.",
      "Were he here, he would help us.",
      "You won't succeed unless you work hard.",
      "If it rains, we will stay home, won't we?",
    ],
    acceptedAnswers: ["Hadn't she studied hard, she would have failed."],
    optionErrorMap: {
      1: "g12-2-2-hadnt-inversion",
      2: "g12-2-2-hadnt-inversion",
      3: "g12-2-2-hadnt-inversion",
    },
    correctReasonFa:
      "در گزینهٔ اول «Hadn't» به‌صورت مخفف در آغاز جملهٔ وارونه آمده که غلط است؛ شکل صحیح آن «Had she not studied hard, ...» است.",
    fullSentenceEn: "Had she not studied hard, she would have failed.",
  },
  focusedHintFa:
    "سه چک سریع: (۱) در شرطی نوع دوم معیار، همهٔ فاعل‌ها «were» می‌گیرند؛ (۲) در حذف if، با Were یا Had شروع کن و در پایان نقطه بگذار؛ (۳) در منفیِ نوع سوم فقط «Had + فاعل + not + P.P.» مجاز است (هرگز Hadn't).",
  consolidationItems: [
    {
      id: "g12-2-2-sc1-c1",
      format: "fill-blank",
      difficulty: "medium",
      origin: "textbook",
      promptFa: "تثبیت ۱ (خط ۱۴۶۷ منبع — حذف if در شرطی نوع دوم بدون علامت سؤال):",
      promptEn: "___ my brother you, he would never buy that car.",
      cueHighlight: "معادل If my brother were you (فعل to be شرطی نوع دوم در ابتدای جمله ← Were)",
      acceptedAnswers: ["Were"],
      itemErrorRules: [
        { errorCode: "g12-2-2-hadnt-inversion", exactWrong: ["Was", "If", "Had"], pattern: /^(?:was|if|had)$/i },
        { errorCode: "g12-2-2-would-in-if-clause", exactWrong: ["Would"], pattern: /^would$/i },
      ],
      correctReasonFa:
        "در حذف «if» شرطی نوع دوم، حتی برای فاعل مفرد (my brother) فقط «Were» به ابتدای جمله می‌آید (نه Was).",
      fullSentenceEn: "Were my brother you, he would never buy that car.",
    },
    {
      id: "g12-2-2-sc1-c2",
      format: "fill-blank",
      difficulty: "hard",
      origin: "textbook",
      promptFa: "تثبیت ۲ (خط ۱۴۹۶ منبع — حذف if در شرطی نوع سوم منفی با «not» پس از فاعل):",
      promptEn: "___ we not missed the plane, we would all have been killed in the crash.",
      cueHighlight: "وارونگی منفی نوع سوم: ___ + we + not + missed ← Had (بدون مخفف Hadn't)",
      acceptedAnswers: ["Had"],
      itemErrorRules: [
        { errorCode: "g12-2-2-hadnt-inversion", exactWrong: ["Hadn't", "Hadn’t", "Were", "If"], pattern: /^(?:hadn['’]t|were|if)$/i },
      ],
      correctReasonFa:
        "طبق نکتهٔ خط ۱۴۹۶ منبع، «not» پس از فاعل (we) قرار گرفته و در آغاز جمله فقط «Had» می‌آید.",
      fullSentenceEn: "Had we not missed the plane, we would all have been killed in the crash.",
    },
    {
      id: "g12-2-2-sc1-c3",
      format: "mcq",
      difficulty: "hard",
      origin: "textbook",
      promptFa: "تثبیت ۳ (بازنویسی دقیقِ خط ۱۴۶۸ منبع با حذف «if»):",
      promptEn: "Choose the accurate omitted-if rewrite for: 'If I were rich, I might spend all my time traveling.'",
      cueHighlight: "حذف if + پیش‌آوردن Were + نقطه در پایان جمله (بدون علامت سؤال)",
      options: [
        "Were I rich, I might spend all my time traveling.",
        "Was I rich, I might spend all my time traveling.",
        "Were I rich, I might spend all my time traveling?",
        "Would I be rich, I might spend all my time traveling.",
      ],
      acceptedAnswers: ["Were I rich, I might spend all my time traveling."],
      optionErrorMap: {
        1: "g12-2-2-hadnt-inversion",
        2: "g12-2-2-hadnt-inversion",
        3: "g12-2-2-would-in-if-clause",
      },
      correctReasonFa:
        "تنها گزینهٔ اول هم «Were» را به ابتدای جمله آورده و هم علامت پایانی جمله را خبری (نقطه) نگه داشته است.",
      fullSentenceEn: "Were I rich, I might spend all my time traveling.",
    },
  ],
};

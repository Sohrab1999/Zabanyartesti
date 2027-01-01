/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۲ برای مبحث [g11-2-3] (`grade-11:g11-2-3`):
 * بخش تخصصی زبان — تمایز معنایی شکل ساده (`V1` = کل عمل) در برابر اسم مصدر (`V-ing` = بخشی از عمل)
 * پس از ۹ فعل حسی جدول صفحهٔ ۶۸ + مرز افعال دوگانه (`like/love/hate`) و تست کنکوری `L66`.
 */

import type { SpecialCaseModule } from "../module-types";

export const G11_2_3_SPECIAL_CASE_SENSORY: SpecialCaseModule = {
  id: "g11-2-3-sc-sensory-and-dual-verbs",
  titleFa: "مورد ویژه ۲: افعال حسی (کل عمل V1 در برابر بخشی از عمل V-ing) و مرز افعال دوگانه",
  sourceRefFa: "کتاب جامع زبان یازدهم — درس ۲، صفحهٔ ۶۸ (`grammar.ts` خطوط ۹۲۹ و ۹۴۳–۹۶۵ + تست کنکوری L66)",
  generalRuleFa:
    "پس از ۲۱ فعل تک‌حالتهٔ جدول صفحهٔ ۶۸ (مانند enjoy، avoid، miss، imagine، finish، mind، postpone) و پس از همهٔ حروف اضافه، فعل دوم حتماً به صورت اسم مصدر (V-ing) می‌آید.",
  specialConditionFa:
    "شرط ویژهٔ ۱ (بخش تخصصی ۹ فعل حسی: see, hear, notice, listen, taste, feel, watch, smell, find): پس از فعل حسی + مفعول، هم «V1 (بدون to)» و هم «V-ing» درست‌اند اما معنا فرق دارد: V1 یعنی مشاهده یا شنیدن «کل عمل» از ابتدا تا انتها، اما V-ing یعنی «بخشی از عمل در حال وقوع» (و آوردن to + V1 غلط است). شرط ویژهٔ ۲ (خط ۹۲۹): افعال دوگانه مثل like/love/hate در درس ۳ (g11-3-3) هر دو شکل V-ing و to + V1 را می‌پذیرند.",
  generalLabelFa: "فعل حسی + مفعول + V1 (کل عمل)",
  specialLabelFa: "فعل حسی + مفعول + V-ing (بخشی از عمل)",
  comparisons: [
    {
      generalEn: "I saw my sister wash the dishes.",
      specialEn: "I saw my sister washing the dishes.",
      noteFa: "مثال رسمی خطوط ۹۵۰–۹۵۱ منبع: با wash کل شستن ظرف‌ها از ابتدا تا انتها دیده شد؛ با washing او در حین شستن دیده شد.",
      origin: "textbook",
    },
    {
      generalEn: "I heard him sing the song. (from start to finish)",
      specialEn: "I heard him singing the song. (while he was singing)",
      noteFa: "تفاوت معنایی افعال حسی: هر دو جمله از نظر دستوری درست‌اند اما گسترهٔ مشاهده/شنیدن متفاوت است.",
      origin: "supplementary",
    },
    {
      generalEn: "David imagined sitting in his favorite car. (strict Gerund verb)",
      specialEn: "I like swimming / I like to swim. (dual verb in g11-3-3)",
      noteFa: "فعل imagine فقط اسم مصدر (sitting) می‌پذیرد؛ اما like/love/hate در درس ۳ هر دو صورت را می‌پذیرند.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g11-2-3-sc2-diag",
    format: "mcq",
    difficulty: "hard",
    origin: "supplementary",
    promptFa: "تفاوت دقیق معنای دو جملهٔ «A) I heard him sing the song.» و «B) I heard him singing the song.» چیست؟",
    promptEn: "Compare: A) I heard him sing the song.  vs.  B) I heard him singing the song.",
    cueHighlight: "Sensory Verb + Obj + V1 (کل عمل) | V-ing (بخشی از عمل در حال جریان)",
    options: [
      "جملهٔ A یعنی کل آواز را از ابتدا تا انتها شنیدم؛ جملهٔ B یعنی بخشی از آواز را در حال خواندنش شنیدم.",
      "جملهٔ A یعنی بخشی از آواز را شنیدم؛ جملهٔ B یعنی کل آواز را از اول تا آخر شنیدم.",
      "هر دو جمله دقیقاً یک معنی دارند و هیچ تفاوتی میان sing و singing پس از heard نیست.",
      "فقط جملهٔ B درست است و پس از فعل حسی heard آوردن شکل سادهٔ sing غلط است.",
    ],
    acceptedAnswers: [
      "جملهٔ A یعنی کل آواز را از ابتدا تا انتها شنیدم؛ جملهٔ B یعنی بخشی از آواز را در حال خواندنش شنیدم.",
    ],
    optionErrorMap: {
      1: "g11-2-3-to-inf-after-gerund-verb",
      2: "g11-2-3-to-inf-after-gerund-verb",
      3: "g11-2-3-to-inf-after-gerund-verb",
    },
    correctReasonFa:
      "طبق بخش تخصصی صفحهٔ ۶۸، پس از ۹ فعل حسی، شکل ساده بدون to (sing) نشانهٔ مشاهده/شنیدن کل عمل و شکل V-ing (singing) نشانهٔ بخشی از عمل در حال جریان است.",
    fullSentenceEn: "I heard him sing the song. (whole action) vs. I heard him singing the song. (part of the action in progress).",
  },
  focusedHintFa:
    "قانون صفحهٔ ۶۸ برای ۹ فعل حسی: V1 بدون to = تمام عمل (از شروع تا پایان)؛ V-ing = بخشی از عمل در حین انجام شدن.",
  consolidationItems: [
    {
      id: "g11-2-3-sc2-c1",
      format: "mcq",
      difficulty: "hard",
      origin: "supplementary",
      promptFa: "تثبیت ۱ (فعل حسی + بافت «بخشی از عمل»): چون راوی نمانده تا کار تمام شود، کدام گزینه دقیق است؟",
      promptEn: "When I walked past the kitchen for a moment, I saw my sister ________ the dishes, so I didn't stay until she finished.",
      cueHighlight: "for a moment + didn't stay until she finished → بخشی از عمل (washing)",
      options: ["washing", "wash", "to wash", "washed"],
      acceptedAnswers: ["washing"],
      optionErrorMap: {
        1: "g11-2-3-to-inf-after-gerund-verb",
        2: "g11-2-3-to-inf-after-gerund-verb",
        3: "g11-2-3-to-inf-after-gerund-verb",
      },
      correctReasonFa:
        "عبارت «for a moment» و «didn't stay until she finished» نشان می‌دهد تنها بخشی از عمل در حال انجام دیده شده است ← washing (و to wash پس از فعل حسی مطلقاً غلط است).",
      fullSentenceEn: "When I walked past the kitchen for a moment, I saw my sister washing the dishes, so I didn't stay until she finished.",
    },
    {
      id: "g11-2-3-sc2-c2",
      format: "mcq",
      difficulty: "hard",
      origin: "textbook",
      promptFa: "تثبیت ۲ (تست کنکوری رسمی درس ۲ — خط ۶۶ منبع): فعل imagine از فهرست ۲۷ فعل اسم‌مصدرپذیر است و fast قید بی‌قاعده است:",
      promptEn: "David imagined ________ in his favorite car and driving very ________.",
      cueHighlight: "imagine + V-ing (sitting) + قید حالت بی‌قاعده (fast)",
      options: ["sitting / fast", "of sitting / fast", "sitting / fastly", "of sitting / fastly"],
      acceptedAnswers: ["sitting / fast"],
      optionErrorMap: {
        1: "g11-2-3-to-inf-after-gerund-verb",
        2: "g11-2-3-spelling-ing",
        3: "g11-2-3-to-inf-after-gerund-verb",
      },
      correctReasonFa:
        "فعل imagine مستقیماً (بدون حرف اضافه of) اسم مصدر می‌گیرد (imagined sitting با تکرار t) و قید حالت fast بدون ly به کار می‌رود.",
      fullSentenceEn: "David imagined sitting in his favorite car and driving very fast.",
    },
  ],
};

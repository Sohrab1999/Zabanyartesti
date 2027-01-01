/**
 * ماژول کامل تمرین تطبیقی مبحث [g12-2-1] — ضمایر موصولی (Relative Pronouns & Clauses)
 * پایه دوازدهم · `grade-12` (Vision Three — جزوهٔ جامع جمال احمدی و همکاران) · درس ۲ (`grammar.ts` خطوط ۱۰۵۷–۱۳۹۰)
 * نخستین مبحث درس ۲ پایه دوازدهم (`۱ / ۳` درس ۲؛ `۵ / ۹` پایه دوازدهم؛ بیست‌وپنجمین مبحث کل سیستم).
 */

import type { GrammarPracticeTopic } from "../types";
import { G12_2_1_REINFORCEMENT_ITEMS, G12_2_1_TRANSFER_ITEMS } from "./g12-2-1-extra-items";
import { G12_2_1_ADVANCED_ITEMS } from "./g12-2-1-items-advanced";
import { G12_2_1_CORE_ITEMS } from "./g12-2-1-items-core";
import { G12_2_1_ERROR_RULES, G12_2_1_REMEDIATION } from "./g12-2-1-rules";
import { G12_2_1_SPECIAL_CASE_PREP_COMMA_WHAT } from "./g12-2-1-special-case-prep-comma-what";
import { G12_2_1_SPECIAL_CASE_WHERE_REDUCED_CLAUSES } from "./g12-2-1-special-case-where-reduced-clauses";

export const G12_2_1_TOPIC: GrammarPracticeTopic = {
  bookId: "grade-12",
  lessonId: "g12-2-1",
  lessonNumber: 2,
  titleFa: "ضمایر موصولی (Relative Pronouns & Clauses)",
  titleEn: "Relative Pronouns & Clauses",
  prerequisites: [
    { id: "r1", labelFa: "تشخیص فاعل، مفعول و حرف اضافه در جملهٔ انگلیسی (پایه برای تفکیک who از whom و which)" },
    { id: "g12-1-1", labelFa: "شناخت جملات معلوم و مجهول و قسمت سوم فعل (P.P.) برای کاهش جمله‌وارهٔ موصولی" },
  ],
  diagnosticItems: [
    {
      id: "g12-2-1-diag-1",
      promptFa: "برای مرجع انسان که بلافاصله پس از جای خالی «فاعل + فعل» آمده (نقش مفعولی)، کدام ضمیر رسمی درست است؟",
      promptEn: "The woman ___ my sister met in the hospital is a nurse.",
      options: ["whom", "which"],
      correctIndex: 0,
      explanationFa: "مرجع انسان (The woman) مفعولِ فعل met است؛ بنابراین ضمیر مفعولی «whom» صحیح است.",
    },
    {
      id: "g12-2-1-diag-2",
      promptFa: "پس از حرف اضافهٔ «with» کدام ضمیر موصولی برای مرجع انسان مجاز است؟",
      promptEn: "An actor with ___ he had previously worked contacted him.",
      options: ["who", "whom"],
      correctIndex: 1,
      explanationFa: "بلافاصله پس از حرف اضافه، «who» و «that» ممنوع هستند و برای انسان فقط «whom» به کار می‌رود.",
    },
    {
      id: "g12-2-1-diag-3",
      promptFa: "وقتی در پایان بند مکانی حرف اضافهٔ «in» باقی مانده است، کدام ضمیر موصولی درست است؟",
      promptEn: "This is the city ___ he was born in.",
      options: ["which", "where"],
      correctIndex: 0,
      explanationFa: "چون «where = in which» است، با وجود «in» در انتهای جمله نباید where آورد و «which» درست است.",
    },
  ],
  examples: [
    {
      en: "The man who called me was very angry. | The woman whom my sister met in the hospital is a nurse.",
      fa: "ضمایر انسان: «who» برای نقش فاعلی (+ فعل مستقیم) و «whom» برای نقش مفعولی (+ فاعل و فعل).",
      origin: "textbook",
      noteFa: "خطوط ۱۰۶۸–۱۰۹۳ منبع و تست خرداد ۱۴۰۱: همیشه بدون ضمیر تکراری (نه who he و نه met her).",
    },
    {
      en: "Those are the boxes which were sent to us last month. | We bought some books which the teacher suggested.",
      fa: "ضمیر «which» برای مرجع غیرانسان (شیء و حیوان) در هر دو نقش فاعلی و مفعولی.",
      origin: "textbook",
      noteFa: "برگرفته از تست‌های خطوط ۴۸ و ۴۹ درس ۲ پایه دوازدهم.",
    },
    {
      en: "The man whose house is very big is my uncle. | The student whose parents are both teachers won the prize.",
      fa: "ضمیر مالکیت «whose»: میان اسم مالک و اسمِ متعلق به آن (برای انسان و غیرانسان).",
      origin: "textbook",
      noteFa: "خط ۱۱۹۵ منبع و تست خط ۴۵ درس ۲ (با نقطه‌گذاری پاک‌شده و استاندارد).",
    },
    {
      en: "An actor with whom Asghar Farhadi had previously worked contacted him. | The music to which I listened was great.",
      fa: "دیوار ممنوعهٔ ۱ برای «that»: پس از حرف اضافه فقط «whom» (انسان) یا «which» (غیرانسان) مجاز است.",
      origin: "textbook",
      noteFa: "تست خط ۴۶ درس ۲ و خط ۱۲۷۷ منبع؛ شامل ساختارهای «two of whom / one of which» (خط ۱۳۲۲).",
    },
    {
      en: "My uncle, who was born in Hong Kong, lived overseas. | He was usually late, which always annoyed his father.",
      fa: "دیوار ممنوعهٔ ۲ برای «that»: پس از کاما (،) هرگز «that» نمی‌آید و «, which» می‌تواند به کل جملهٔ قبلی ارجاع دهد.",
      origin: "textbook",
      noteFa: "خطوط ۱۲۶۴ و ۱۳۸۴ منبع.",
    },
    {
      en: "I can't tell you what he wanted me to do. | He was the tallest man that I had ever seen.",
      fa: "کاربرد «what» در نبود مرجع (= آنچه) و ترجیح «that» پس از صفات عالی، the only و all.",
      origin: "textbook",
      noteFa: "نکات ۷ و ۸ کتاب (خطوط ۱۲۹۲ تا ۱۳۱۰ منبع).",
    },
    {
      en: "Stratford is the town where Shakespeare was born. | The person talking to Richard is new. | Most of the students invited to the party did not come.",
      fa: "مرز «where/which» و کاهش جمله‌واره: معلوم ← V-ing و مجهول ← P.P.",
      origin: "textbook",
      noteFa: "خطوط ۱۱۶۴، ۱۳۵۷ و ۱۳۶۳ منبع (جملهٔ دارای اشکال چاپیِ خط ۱۱۶۲ با فعل متعدی visit عمداً از تمرین‌ها کنار گذاشته شده است).",
    },
  ],
  ambiguousFallbackFa:
    "سه راهنمای مهم آزمون‌های نهایی و کنکور برای ضمایر موصولی: (۱) در آزمون‌های چهارگزینه‌ایِ کتاب و امتحان نهایی (خرداد و شهریور ۱۴۰۱)، برای مفعول انسان معمولاً «whom» کلید رسمی است، اما در جای‌خالی باز بدون حرف اضافه و کاما هر سه پاسخ «whom / who / that» درست پذیرفته می‌شوند؛ (۲) در جملات مکانی بدون حرف اضافهٔ انتهایی، هم «where» و هم «in which» صحیح‌اند، ولی با وجود in/at/on یا فعل مستقیم فقط «which» مجاز است؛ (۳) با فعل متعدی «visit» (مانند the country which I want to visit) از which استفاده می‌شود، نه where.",
  errorTaxonomy: G12_2_1_ERROR_RULES,
  specialCases: [G12_2_1_SPECIAL_CASE_PREP_COMMA_WHAT, G12_2_1_SPECIAL_CASE_WHERE_REDUCED_CLAUSES],
  remediation: G12_2_1_REMEDIATION,
  items: [...G12_2_1_CORE_ITEMS, ...G12_2_1_ADVANCED_ITEMS],
  transferItems: G12_2_1_TRANSFER_ITEMS,
  reinforcementItems: G12_2_1_REINFORCEMENT_ITEMS,
  retrievalPrompt: {
    titleFa: "تمرین بازیابی ۳بخشی ضمایر موصولی: پایه و مالکیت، حرف اضافه/کاما/what و مکان/کاهش جمله‌واره",
    instructionsFa:
      "سه جملهٔ کامل و استاندارد انگلیسی بدون نگاه به درسنامه بنویسید: (۱) جملهٔ موصولی پایه با who / whom / which / that یا مالکیت «whose» بدون ضمیر تکراری؛ (۲) جملهٔ کنکوری با «حرف اضافه + whom/which» (مانند to which / two of whom)، یا «کاما + who/which» بدون that، یا «what» بدون مرجع؛ (۳) جمله با «where/when»، یا «which ... in»، یا کاهش جمله‌وارهٔ معلوم (V-ing) / مجهول (P.P.).",
    prompts: [
      { id: "g12-2-1-ret-core", labelFa: "۱. جملهٔ موصولی پایه (who / whom / which / whose) بدون ضمیر تکراری:", placeholderEn: "The man whose house is very big is my uncle.", requiredCues: [], targetTense: "g12-2-1-core-possession" },
      { id: "g12-2-1-ret-pcw", labelFa: "۲. جملهٔ کنکوری (prep + whom/which، کاما + who/which، یا what بدون مرجع):", placeholderEn: "She has three brothers, two of whom are in the army.", requiredCues: [], targetTense: "g12-2-1-prep-comma-what" },
      { id: "g12-2-1-ret-wr", labelFa: "۳. جمله با where/when، یا which...in، یا کاهش جمله‌واره (V-ing / P.P.):", placeholderEn: "Most of the students invited to the party did not come.", requiredCues: [], targetTense: "g12-2-1-where-reduced" },
    ],
  },
  completionRule: { minCorrect: 8, minDistinctFormats: 3, requireSpecialCase: true },
};

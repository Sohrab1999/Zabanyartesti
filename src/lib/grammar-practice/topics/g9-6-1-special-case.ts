/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [g9-6-1] (صفحه ۹۴ کتاب پایه نهم):
 * قواعد ترتیب ادب با and (اول you، آخر I/we) + کاربرد ضمیر مفعولی در Me too. و پس از حرف اضافه.
 */

import type { SpecialCaseModule } from "../types";

export const G9_6_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "g9-6-1-sc-politeness-and-me-too",
  titleFa: "مورد ویژه: ترتیب ادب با and، عبارت Me too. و نقش دوگانهٔ her",
  sourceRefFa: "کتاب پایه نهم (Prospect 3 — درس ۶، صفحه ۹۴: نکات کاربرد ب و ج و مثال پنجم)",
  generalRuleFa:
    "در قاعدهٔ عمومی، ضمیر مفعولی پس از فعل اصلی به جای مفعول می‌آید (Give me a ring. / tell him).",
  specialConditionFa:
    "شرط ویژهٔ کتاب: (۱) پس از حروف اضافه (with us) و در عبارت کوتاه Me too. نیز ضمیر مفعولی به کار می‌رود؛ (۲) در ترکیب با and ترتیب مؤدبانه «اول you ← دیگران ← آخر I / we» است (توجه: ترکیب you and her فقط در جایگاه مفعولی مثل I saw you and her. می‌آید).",
  generalLabelFa: "کاربرد پایه (فاعل در برابر مفعول ساده):",
  specialLabelFa: "کاربرد ویژه (ترتیب ادب با and و پاسخ کوتاه Me too.):",
  comparisons: [
    {
      generalEn: "He phoned.",
      specialEn: "Please tell him I phoned.",
      noteFa: "پیش از فعل ضمیر فاعلی (he)؛ پس از فعل tell ضمیر مفعولی (him).",
      origin: "textbook",
    },
    {
      generalEn: "I and you went to the park.",
      specialEn: "You and I went to the park. / I saw you and her.",
      noteFa: "ضمیر you همیشه اول می‌آید و I آخر؛ ترکیب you and her در جایگاه مفعولی می‌نشیند.",
      origin: "textbook",
    },
    {
      generalEn: "Her book is on the desk.",
      specialEn: "Please talk to her. / Me too.",
      noteFa: "پیش از اسم صفت ملکی (her book) است؛ بعد از حرف اضافه ضمیر مفعولی (to her).",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g9-6-1-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Choose the polite order AND the correct short reply to \"I'm tired.\":",
    promptFa: "کدام گزینه هم ترتیب مؤدبانه با and و هم پاسخ کوتاه صحیح به I'm tired. را نشان می‌دهد؟",
    cueHighlight: "I آخر می‌آید | در پاسخ کوتاه Me too. می‌آید",
    options: [
      "My father and I went to the park. / Me too.",
      "I and my father went to the park. / Me too.",
      "My father and I went to the park. / I too.",
      "I and my father went to the park. / I too.",
    ],
    acceptedAnswers: ["My father and I went to the park. / Me too."],
    optionErrorMap: {
      1: "g9-6-1-wrong-politeness-order-with-and",
      2: "g9-6-1-me-too-vs-i-too",
      3: "g9-6-1-wrong-politeness-order-with-and",
    },
    correctReasonFa: "I آخر می‌آید (My father and I) و در پاسخ کوتاه هم‌عقیدگی Me too. درست است.",
    fullSentenceEn: "My father and I went to the park. Me too.",
  },
  focusedHintFa:
    "نکتهٔ کلیدی: اول you، آخر I/we | پس از حرف اضافه (talk to / angry with / wait for) همیشه ضمیر مفعولی می‌آید.",
  consolidationItems: [
    {
      id: "g9-6-1-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Ali and Sara are here. Please talk to ___ (they / them).",
      promptFa: "تثبیت ۱: ضمیر درست پس از حرف اضافهٔ to را بنویسید:",
      cueHighlight: "پس از حرف اضافه → ضمیر مفعولی",
      acceptedAnswers: ["them"],
      itemErrorRules: [
        { errorCode: "g9-6-1-subject-pronoun-after-verb-or-prep", exactWrong: ["they"], pattern: /^they$/i },
      ],
      correctReasonFa: "بعد از حرف اضافهٔ to ضمیر مفعولی them به کار می‌رود: Please talk to them.",
      fullSentenceEn: "Please talk to them.",
    },
    {
      id: "g9-6-1-sc1-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Please give ___ (I / me) the keys.",
      promptFa: "تثبیت ۲: ضمیر درست پس از فعل give را بنویسید:",
      cueHighlight: "پس از فعل اصلی → ضمیر مفعولی",
      acceptedAnswers: ["me"],
      itemErrorRules: [
        { errorCode: "g9-6-1-subject-pronoun-after-verb-or-prep", exactWrong: ["I", "i"], pattern: /^i$/i },
      ],
      correctReasonFa: "بعد از فعل give ضمیر مفعولی me می‌آید: Please give me the keys.",
      fullSentenceEn: "Please give me the keys.",
    },
  ],
};

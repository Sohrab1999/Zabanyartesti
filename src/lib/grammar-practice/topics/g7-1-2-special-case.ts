/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث `[g7-1-2]` — فعل `to be` (پایه هفتم، درس ۱، صفحه ۴۹).
 * محور کاربردی: جمع‌بودن `You` با `are` حتی برای یک نفر و نگارش دقیق `It's` با آپاستروف (اصلاح چاپ جزوه در برابر `Its`).
 */

import type { SpecialCaseModule } from "../types";

export const G7_1_2_SPECIAL_CASE: SpecialCaseModule = {
  id: "g7-1-2-sc-you-are-and-its-apostrophe",
  titleFa: "مورد ویژه: فعل are برای You (حتی یک نفر) و آپاستروف دقیق It's در برابر Its",
  sourceRefFa: "کتاب پایه هفتم (Prospect 1 — درس ۱، صفحه ۴۹: جدول صرف to be و نکتهٔ اصلاح چاپ Its)",
  generalRuleFa:
    "در زمان حال، فاعل‌های مفرد سوم‌شخص (He / She / It) با فعل is می‌آیند و مخفف فعل to be با حذف حرف اول فعل و گذاشتن آپاستروف ساخته می‌شود.",
  specialConditionFa:
    "ضمیر You حتی وقتی خطاب به یک نفر («تو») است همیشه با are می‌آید (You are / You're)؛ همچنین مخفف It is الزاماً دارای آپاستروف است (It's) و نوشتن Its بدون آپاستروف (که در کتاب چاپی سهواً آمده) به معنی «آن هست» غلط است.",
  generalLabelFa: "الگوی عادی مفرد (He / It):",
  specialLabelFa: "شرط ویژه (You مفرد با are و آپاستروف It's):",
  comparisons: [
    {
      generalEn: "He is my friend. -> He's my friend.",
      specialEn: "You are my friend. -> You're my friend.",
      noteFa: "حتی وقتی با یک دوست (مفرد) صحبت می‌کنیم، ضمیر You همیشه فعل are (و مخفف You're) می‌گیرد نه is.",
      origin: "textbook",
    },
    {
      generalEn: "It is a pen. -> It's a pen.",
      specialEn: "It's my book. (NOT Its my book.)",
      noteFa: "طبق تذکر صریح صفحه ۴۹ کتاب، مخفف It is حتماً با آپاستروف به صورت It's نوشته می‌شود نه Its.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g7-1-2-sc1-diag",
    difficulty: "easy",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Which pair of sentences is completely accurate for both «You» and «It's»?",
    promptFa: "کدام جفت جمله هر دو از نظر فعل You و آپاستروف It's کاملاً درست هستند؟",
    cueHighlight: "You (حتی یک نفر) ← are | مخفف It is ← It's با آپاستروف (نه Its)",
    options: [
      "You is my friend. / Its a pen.",
      "You are my friend. / Its a pen.",
      "You is my friend. / It's a pen.",
      "You are my friend. / It's a pen.",
    ],
    acceptedAnswers: ["You are my friend. / It's a pen."],
    optionErrorMap: {
      0: "g7-1-2-be-agreement",
      1: "g7-1-2-its-vs-it-is",
      2: "g7-1-2-be-agreement",
    },
    correctReasonFa: "در گزینهٔ چهارم هم ضمیر You به‌درستی با are آمده و هم مخفف It is با آپاستروف دقیق به صورت It's نوشته شده است.",
    fullSentenceEn: "You are my friend. / It's a pen.",
  },
  focusedHintFa:
    "یادت باشد ضمیر You حتی برای یک نفر همیشه are می‌گیرد (You are) و مخفف It is حتماً باید آپاستروف داشته باشد (It's نه Its).",
  consolidationItems: [
    {
      id: "g7-1-2-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "___ a good student, Ali.",
      promptFa: "جای‌خالی را با ضمیر «تو» و فعل درست to be (شکل کامل یا مخفف) پر کنید:",
      cueHighlight: "خطاب به یک نفر (Ali) همچنان You are یا You're می‌گیرد (نه You is)",
      acceptedAnswers: ["you are", "you're"],
      itemErrorRules: [
        {
          errorCode: "g7-1-2-be-agreement",
          exactWrong: ["you is", "you am", "your", "you"],
          pattern: /^(?:you\s+(?:is|am)|your|you)$/i,
        },
      ],
      correctReasonFa: "با وجود اینکه علی یک نفر است، ضمیر You همیشه با are می‌آید؛ بنابراین هر دو شکل You are و You're درست هستند.",
      fullSentenceEn: "You are a good student, Ali.",
    },
    {
      id: "g7-1-2-sc1-c2",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "___ my book.",
      promptFa: "جای‌خالی را با «آن هست» (شکل کامل یا مخفف دقیق با آپاستروف) کامل کنید:",
      cueHighlight: "هر دو پاسخ It is و It's پذیرفته می‌شوند؛ مراقب نبود آپاستروف در Its باش",
      acceptedAnswers: ["it is", "it's"],
      itemErrorRules: [
        {
          errorCode: "g7-1-2-its-vs-it-is",
          exactWrong: ["its", "its'"],
          pattern: /^its'?$/i,
        },
        {
          errorCode: "g7-1-2-be-agreement",
          exactWrong: ["it are", "it am", "it"],
          pattern: /^(?:it\s+(?:are|am)|it)$/i,
        },
      ],
      correctReasonFa: "مخفف It is الزاماً با آپاستروف به شکل It's نوشته می‌شود و هر دو شکل It is و It's کاملاً صحیح‌اند.",
      fullSentenceEn: "It's my book.",
    },
  ],
};

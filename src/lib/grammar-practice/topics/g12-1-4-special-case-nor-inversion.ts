/**
 * چرخهٔ ۶مرحله‌ای مورد ویژه ۱ برای مبحث [g12-1-4] (`grade-12:g12-1-4`):
 * وارونگی اجباری پس از `, nor` (شرط منفی بودن بند اول + ترتیب `nor + Aux + Subject + Verb`)
 * و تقابل جهت علت و معلول در `, so` (پیش از نتیجه) در برابر `, for` (پیش از دلیل).
 */

import type { SpecialCaseModule } from "../module-types";

export const G12_1_4_SPECIAL_CASE_NOR_INVERSION: SpecialCaseModule = {
  id: "g12-1-4-sc-nor-inversion",
  titleFa: "مورد ویژه ۱: وارونگی پس از «, nor» و تقابل جهت علت/معلول در «so» و «for»",
  sourceRefFa: "کتاب جامع Vision Three — درس ۱ (`grammar.ts` خطوط ۹۵۶–۱۰۱۷)",
  generalRuleFa:
    "در حالت کلی، پس از اغلب حروف ربط همپایه‌سازِ FANBOYS (مانند and، but، or، yet، so، for) بند دوم با ترتیب خبری معمولیِ «فاعل + فعل» می‌آید و یک کاما پیش از حرف ربط دو جملهٔ مستقل را جدا می‌کند.",
  specialConditionFa:
    "دو نکتهٔ طلاییِ نگارش و آزمون: (۱) «nor» تنها حرف ربط FANBOYS است که هم شرطِ منفی بودن جملهٔ اول را دارد و هم ترتیب جملهٔ دوم را وارونه (پرسشی) می‌کند: «بند منفی + , nor + فعل کمکی (do/does/did/is/are/can/...) + فاعل + فعل»؛ (۲) «so» همیشه پیش از «نتیجه (معلول)» می‌آید (علت + , so + نتیجه)، اما «for» هم‌معنای because بوده و همیشه پیش از «دلیل (علت)» می‌آید (نتیجه + , for + دلیل).",
  generalLabelFa: "بندهای خبری عادی با FANBOYS (Subject + Verb)",
  specialLabelFa: "بند منفی + , nor + Aux + Subject + Verb | جهت معکوس , so و , for",
  comparisons: [
    {
      generalEn: "He doesn't eat cake, and he doesn't eat biscuits.",
      specialEn: "He doesn't eat cake, nor does he eat biscuits.",
      noteFa: "برگرفته از خط ۹۹۷ منبع: با آمدن «nor»، نفی دوم در خود «nor» نهفته است و فعل کمکی «does» پیش از فاعل «he» قرار می‌گیرد.",
      origin: "textbook",
    },
    {
      generalEn: "Switzerland isn't in the EU, and it isn't in NATO.",
      specialEn: "Switzerland isn't in the European Union, nor is it a member of NATO.",
      noteFa: "خط ۱۰۰۲ منبع: با افعال to be، خودِ «is/are/was/were» پیش از فاعل می‌آید (nor is it ...).",
      origin: "textbook",
    },
    {
      generalEn: "Saeed studied a lot, so he passed the exam. (cause -> , so -> result)",
      specialEn: "My brother was upset, for he had lost all his money. (result -> , for -> cause)",
      noteFa: "خطوط ۹۷۹ و ۹۸۸ منبع: «so» نتیجه را معرفی می‌کند و «for» دلیلِ وقوع جملهٔ اول را بیان می‌کند.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g12-1-4-sc1-diag",
    format: "mcq",
    difficulty: "hard",
    origin: "supplementary",
    promptFa: "کدام جمله هم شرطِ منفی بودن بند نخست و هم وارونگی اجباری پس از «, nor» را دقیق رعایت کرده است؟",
    promptEn: "Choose the sentence that uses ', nor' with accurate negative first clause and inversion:",
    cueHighlight: "بند اول منفی + , nor + فعل کمکی (did) + فاعل (she) + فعل ساده (watch)",
    options: [
      "She didn't read the book, nor did she watch the movie.",
      "She didn't read the book, nor she watched the movie.",
      "She read the book, nor did she watch the movie.",
      "She didn't read the book, nor didn't she watch the movie.",
    ],
    acceptedAnswers: ["She didn't read the book, nor did she watch the movie."],
    optionErrorMap: {
      1: "g12-1-4-nor-no-inversion",
      2: "g12-1-4-nor-no-inversion",
      3: "g12-1-4-nor-no-inversion",
    },
    correctReasonFa:
      "تنها گزینهٔ اول هم بند نخست منفی (didn't read) دارد و هم ساختار وارونهٔ مثبت «nor did she watch» را به‌درستی رعایت کرده است.",
    fullSentenceEn: "She didn't read the book, nor did she watch the movie.",
  },
  focusedHintFa:
    "سه چک سریع: (۱) پیش از «, nor» حتماً بند منفی داریم؛ (۲) بلافاصله پس از «nor» فعل کمکیِ مثبت پیش از فاعل می‌آید (nor did she watch)؛ (۳) «so» پیش از نتیجه و «for» پیش از دلیل است.",
  consolidationItems: [
    {
      id: "g12-1-4-sc1-c1",
      format: "fill-blank",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۱ (جهت علت ← نتیجه با حرف ربط مناسب از FANBOYS):",
      promptEn: "He was sick, ___ he stayed home.",
      cueHighlight: "علت (was sick) ← نتیجه (stayed home) ← حرف ربط نتیجه",
      acceptedAnswers: ["so"],
      itemErrorRules: [
        { errorCode: "g12-1-4-so-for-direction-swap", exactWrong: ["for", "because"], pattern: /^(?:for|because)$/i },
        { errorCode: "g12-1-4-comma-after-fanboys", exactWrong: ["so,"], pattern: /^so,$/i },
      ],
      correctReasonFa:
        "در اینجا بیماری علت و در خانه ماندن نتیجه است؛ بنابراین پیش از نتیجه «so» می‌آید.",
      fullSentenceEn: "He was sick, so he stayed home.",
    },
    {
      id: "g12-1-4-sc1-c2",
      format: "fill-blank",
      difficulty: "medium",
      origin: "supplementary",
      promptFa: "تثبیت ۲ (جهت نتیجه ← دلیل با حرف ربط همپایه‌ساز هم‌معنای because):",
      promptEn: "He stayed home, ___ he was sick.",
      cueHighlight: "نتیجه (stayed home) ← دلیل (was sick) ← حرف ربط دلیل در FANBOYS",
      acceptedAnswers: ["for"],
      itemErrorRules: [
        { errorCode: "g12-1-4-so-for-direction-swap", exactWrong: ["so", "yet", "but"], pattern: /^(?:so|yet|but)$/i },
        { errorCode: "g12-1-4-comma-after-fanboys", exactWrong: ["for,"], pattern: /^for,$/i },
      ],
      correctReasonFa:
        "بند دوم دلیلِ در خانه ماندن را توضیح می‌دهد؛ در FANBOYS برای بیان دلیل از «for» استفاده می‌کنیم.",
      fullSentenceEn: "He stayed home, for he was sick.",
    },
    {
      id: "g12-1-4-sc1-c3",
      format: "fill-blank",
      difficulty: "medium",
      origin: "textbook",
      promptFa: "تثبیت ۳ (کامل کردن جفت منفی «neither ... nor» از خط ۱۰۴۳ منبع):",
      promptEn: "I want neither the cheesecake ___ the hot chocolate.",
      cueHighlight: "جفت استاندارد خط ۱۰۳۴ و ۱۰۴۳ منبع: neither ... nor",
      acceptedAnswers: ["nor"],
      itemErrorRules: [
        { errorCode: "g12-1-4-correlative-mismatch", exactWrong: ["or", "and", "but"], pattern: /^(?:or|and|but)$/i },
      ],
      correctReasonFa:
        "در حروف ربط جفتی، همراهِ «neither» همیشه «nor» است (نه or یا and).",
      fullSentenceEn: "I want neither the cheesecake nor the hot chocolate.",
    },
  ],
};

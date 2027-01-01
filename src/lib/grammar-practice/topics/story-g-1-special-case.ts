/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [story-g-1]:
 * استثنای افعال حالتی (know, realize, want, believe, own) در پس‌زمینهٔ داستان
 * و ترکیب آن‌ها با فلاش‌بک (Past Perfect). (استنباط آموزشی تکمیلی هم‌راستا با l3-g3).
 */

import type { SpecialCaseModule } from "../types";

export const STORY_G_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "story-g-1-sc-stative-in-background",
  titleFa: "مورد ویژه: افعال حالتی در پس‌زمینهٔ داستان (همراه فلاش‌بک)",
  sourceRefFa: "بستهٔ سنتزشدهٔ داستان‌ها (توضیح تکمیلی هم‌راستا با مبحث افعال حالتی پایه دهم)",
  generalRuleFa:
    "در قاعدهٔ عمومی روایت، عملِ پس‌زمینه با گذشتهٔ استمراری (was/were + V-ing) و رویداد قطع‌کننده با گذشتهٔ ساده (V2) می‌آید.",
  specialConditionFa:
    "شرط استثنا (تکمیلی): افعال حالتی (know, realize, want, believe, own, have در معنای مالکیت) حتی اگر بیانگر یک حالت در پس‌زمینه باشند، شکل استمراری نمی‌گیرند و با گذشتهٔ ساده می‌آیند. اگر این درک آنی به اتفاقی مربوط باشد که پیش‌تر افتاده، آن اتفاق قبلی با had + P.P. بیان می‌شود.",
  generalLabelFa: "فعل حرکتی / داستانی (مجاز در استمراری):",
  specialLabelFa: "فعل حالتی / آنی (گذشتهٔ ساده + فلاش‌بک):",
  comparisons: [
    {
      generalEn: "He was walking through the park when he saw a key.",
      specialEn: "He knew the answer right away.",
      noteFa: "فعل walk حرکتی است (was walking)؛ فعل know حالتی است و استمراری نمی‌شود (NOT was knowing).",
      origin: "supplementary",
    },
    {
      generalEn: "While she was walking home, she was listening to music.",
      specialEn: "While she was walking home, she realized she had lost her bag.",
      noteFa: "realize درک آنی است (realized) و گم کردن کیف پیش از آن رخ داده است (had lost).",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "story-g-1-sc1-diag",
    difficulty: "hard",
    format: "mcq",
    origin: "supplementary",
    promptEn: "Choose the correct narrative sentence:",
    promptFa: "کدام جمله از نظر زمان روایت و کاربرد فعل حالتی درست است؟",
    cueHighlight: "realize حالتی است | گم کردن کیف اتفاق قبلی است",
    options: [
      "While she was walking home, she realized she had lost her bag.",
      "While she was walking home, she was realizing she lost her bag.",
      "While she walked home, she realized she lost her bag.",
      "While she was walking home, she realized she had lose her bag.",
    ],
    acceptedAnswers: ["While she was walking home, she realized she had lost her bag."],
    optionErrorMap: {
      1: "story-g-1-stative-in-past-continuous",
      2: "story-g-1-simple-past-for-background-while",
      3: "story-g-1-v2-after-had",
    },
    correctReasonFa: "قدم زدن پس‌زمینه است (was walking)، متوجه شدن فعل آنی/حالتی است (realized) و گم کردن کیف فلاش‌بک است (had lost).",
    fullSentenceEn: "While she was walking home, she realized she had lost her bag.",
  },
  focusedHintFa:
    "بررسی دوپله‌ای: (۱) آیا فعل حالتی/آنی (know, realize, want) اشتباهی ing نگرفته؟ (۲) آیا عملِ قبل از لحظهٔ کشف، شکل had + P.P. دارد؟",
  consolidationItems: [
    {
      id: "story-g-1-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "The detective ___ (know) that someone had opened the box before him.",
      promptFa: "تثبیت ۱: شکل درست فعل حالتی know در روایت گذشته را بنویسید:",
      cueHighlight: "know حالتی است → شکل استمراری نمی‌گیرد",
      acceptedAnswers: ["knew"],
      itemErrorRules: [
        { errorCode: "story-g-1-stative-in-past-continuous", exactWrong: ["was knowing"], pattern: /\bwas\s+knowing\b/i },
      ],
      correctReasonFa: "فعل know حالتی است و در گذشتهٔ روایت به‌شکل knew می‌آید، نه was knowing.",
      fullSentenceEn: "The detective knew that someone had opened the box before him.",
    },
    {
      id: "story-g-1-sc1-c2",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "Suddenly, Mina noticed that she ___ (leave) her umbrella at home.",
      promptFa: "تثبیت ۲: شکل درست فعل leave را برای رویداد پیش از noticed بنویسید:",
      cueHighlight: "عملِ پیش از noticed → had + P.P.",
      acceptedAnswers: ["had left", "'d left"],
      itemErrorRules: [
        { errorCode: "story-g-1-continuous-or-simple-for-flashback", exactWrong: ["left", "was leaving"], pattern: /^(?:left|was leaving)$/i },
      ],
      correctReasonFa: "جا گذاشتن چتر پیش از متوجه شدن (noticed) اتفاق افتاده بود؛ بنابراین had left درست است.",
      fullSentenceEn: "Suddenly, Mina noticed that she had left her umbrella at home.",
    },
  ],
};

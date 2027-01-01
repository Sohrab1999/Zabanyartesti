/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [g8-6-1] (صفحات ۵۷ تا ۵۹ کتاب):
 * دو برابر شدن حرف بی‌صدا در sunny / foggy + مالکیت people's + تقابل آوایی th = /ð/ (درس ۶) با /θ/ (درس ۵).
 */

import type { SpecialCaseModule } from "../types";

export const G8_6_1_SPECIAL_CASE: SpecialCaseModule = {
  id: "g8-6-1-sc-doubling-peoples-and-voiced-th",
  titleFa: "مورد ویژه: دو برابر شدن حرف در sunny/foggy، مالکیت people's و تلفظ /ð/",
  sourceRefFa: "کتاب پایه هشتم (Prospect 2 — درس ۶، صفحات ۵۷ تا ۵۹: جدول آب‌وهوا، توصیف روستا و تلفظ th)",
  generalRuleFa:
    "بیشتر صفت‌های هوا با افزودن -y بدون تغییر املا ساخته می‌شوند (rain -> rainy, snow -> snowy)؛ و ترکیب th در واژگانی مانند north و three صدای بی‌واک /θ/ («ث») دارد.",
  specialConditionFa:
    "شرط ویژهٔ درس ۶: (۱) در واژه‌های کوتاه sun و fog پیش از -y حرف پایانی دو برابر می‌شود (sunny, foggy)؛ (۲) جمع بی‌قاعده people چون به -s ختم نمی‌شود با 's مالکیت می‌گیرد (the people's job)؛ (۳) در واژگان mother, father, brother, with, this, they, there, that, the, weather حروف th صدای واک‌دار /ð/ («ذ») دارند.",
  generalLabelFa: "قاعدهٔ عمومی (افزودن سادهٔ -y و صدای /θ/):",
  specialLabelFa: "موارد ویژهٔ درس ۶ (تشدید sunny/foggy، مالکیت people's و صدای /ð/):",
  comparisons: [
    {
      generalEn: "rain -> rainy / snow -> snowy",
      specialEn: "sun -> sunny / fog -> foggy | the people's job",
      noteFa: "در جدول صفحهٔ ۵۷ کتاب، واژه‌های sunny و foggy با nn و gg آمده‌اند و در توصیف روستا مالکیت people به‌صورت people's نوشته شده است.",
      origin: "textbook",
    },
    {
      generalEn: "north / south / three (th = /θ/)",
      specialEn: "mother / weather / this / they (th = /ð/)",
      noteFa: "برخلاف درس ۵ که th صدای /θ/ داشت، در فهرست درس ۶ (mother, father, brother, with, this, they, there, that, the, weather) صدای واک‌دار /ð/ («ذ») می‌شنویم.",
      origin: "textbook",
    },
  ],
  diagnosticItem: {
    id: "g8-6-1-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "textbook",
    promptEn: "Choose the correct spelling of the two weather adjectives from sun and fog:",
    promptFa: "شکل صفت درست از دو واژهٔ sun و fog مطابق جدول صفحهٔ ۵۷ کتاب کدام است؟",
    cueHighlight: "در ساخت صفت از کلمات تک‌هجایی مثل sun و fog به حرف بی‌صدای پایانی دقت کنید",
    options: [
      "sunny and foggy",
      "suny and fogy",
      "sun and fog",
      "sunny and fog",
    ],
    acceptedAnswers: ["sunny and foggy"],
    optionErrorMap: {
      1: "g8-6-1-noun-instead-of-weather-adj",
      2: "g8-6-1-noun-instead-of-weather-adj",
      3: "g8-6-1-noun-instead-of-weather-adj",
    },
    correctReasonFa: "در sun -> sunny و fog -> foggy حرف بی‌صدای پایانی دو برابر می‌شود.",
    fullSentenceEn: "It is sunny and foggy.",
  },
  focusedHintFa:
    "یادآوری: sunny (دو n) و foggy (دو g) است؛ همچنین پیش از هر چهار فصل از in استفاده می‌کنیم و در weather صدای th مثل «ذ» (/ð/) است.",
  consolidationItems: [
    {
      id: "g8-6-1-sc1-c1",
      difficulty: "medium",
      format: "mcq",
      origin: "textbook",
      promptEn: "Which word has the voiced /ð/ sound for 'th' (as in 'mother')?",
      promptFa: "تثبیت ۱ (تفکیک /ð/ از /θ/): در کدام واژه ترکیب th صدای واک‌دار «ذ» (/ð/) می‌دهد؟",
      cueHighlight: "سه واژه از فهرست درس ۵ (/θ/) و یک واژه از فهرست درس ۶ (/ð/) در گزینه‌ها هست",
      options: ["weather", "north", "three", "south"],
      acceptedAnswers: ["weather"],
      optionErrorMap: {
        1: "g8-6-1-th-voiced-voiceless-mixup",
        2: "g8-6-1-th-voiced-voiceless-mixup",
        3: "g8-6-1-th-voiced-voiceless-mixup",
      },
      correctReasonFa: "واژهٔ weather (هم‌گروه با mother و this) صدای /ð/ دارد، اما north، three و south صدای /θ/ دارند.",
      fullSentenceEn: "In weather, th sounds like /ð/.",
    },
    {
      id: "g8-6-1-sc1-c2",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "What's the weather like in Tabriz ___ winter? — It's snowy.",
      promptFa: "تثبیت ۲ (بافت تازه): جای‌خالی پیش از فصل winter را با حرف اضافهٔ دقیق کامل کنید:",
      cueHighlight: "پیش از نام چهار فصل سال چه حرف اضافه‌ای می‌آید؟",
      acceptedAnswers: ["in"],
      itemErrorRules: [
        { errorCode: "g8-6-1-wrong-preposition-before-season", exactWrong: ["on", "at", "of", "for"], pattern: /^(?:on|at|of|for|to)$/i },
      ],
      correctReasonFa: "پیش از نام همهٔ فصل‌ها از جمله winter همیشه حرف اضافهٔ in می‌آید: in winter.",
      fullSentenceEn: "What's the weather like in Tabriz in winter? — It's snowy.",
    },
  ],
};

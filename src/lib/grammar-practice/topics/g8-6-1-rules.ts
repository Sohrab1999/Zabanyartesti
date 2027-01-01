/**
 * قوانین ۴گانهٔ تشخیص خطا (با نردبان ۳پله‌ای) و بستهٔ بازآموزی مبحث [g8-6-1] (صفحات ۵۷ تا ۵۹ کتاب).
 * خلوص کامل LTR در فرمول‌های انگلیسی و صفر بک‌تیک خام در متن‌های فارسی.
 */

import type { GrammarErrorRule, RemediationPack } from "../types";

export const G8_6_1_ERROR_RULES: readonly GrammarErrorRule[] = [
  {
    code: "g8-6-1-missing-it-or-using-there-for-weather",
    titleFa: "استفاده از There is یا حذف فاعل It در جمله‌های آب‌وهوا",
    signalFa: "نوشتن There is rainy / Is snowy یا پاسخ کوتاه There isn't برای وضعیت هوا.",
    pattern:
      /\bthere(?:'s|\s+is|\s+are|\s+isn't)\s+(?:cloudy|sunny|foggy|snowy|windy|rainy|wet|cold|hot)\b|\bis\s+there\s+(?:cloudy|sunny|foggy|snowy|windy|rainy)\b|^(?:there\s+is|there's|there\s+isn't|it\s+doesn't|is\s+rainy|is\s+snowy)$/i,
    hints: {
      hint1Fa: "در انگلیسی برای بیان وضعیت هوا جمله را با چه ضمیری شروع می‌کنیم؟ آیا اجازهٔ استفاده از There is داریم؟",
      hint2Fa: "به جای There is یا حذف فاعل، همیشه جمله را با It's / It is آغاز کنید (و در پاسخ کوتاه Yes, it is. بگویید).",
      finalAnswerFa: "نمونهٔ درست: It's rainy and wet in spring. / Is it snowy in winter? — Yes, it is.",
      ruleSummaryFa: "در جمله‌های آب‌وهوا همیشه ضمیر فاعلی It به کار می‌رود (It's + صفت هوا)، نه There is.",
    },
  },
  {
    code: "g8-6-1-noun-instead-of-weather-adj",
    titleFa: "آوردن اسم (rain / snow / sun) به جای صفت هوا (-y) یا اشتباه املایی suny / fogy",
    signalFa: "نوشتن It's rain / Is it snow یا حذف دو حرف بی‌صدا در sunny و foggy.",
    pattern: /\b(?:it(?:'s|\s+is)|is\s+it)\s+(?:rain|snow|sun|wind|cloud|fog|suny|fogy)\b|^(?:rain|snow|sun|wind|cloud|fog|suny|fogy)$/i,
    hints: {
      hint1Fa: "پس از It's یا Is it برای توصیف هوا به اسم نیاز داریم یا صفت (-y-دار)؟",
      hint2Fa: "پسوند -y را به اسم اضافه کنید؛ در sunny و foggy حروف بی‌صدای پایانی دو برابر می‌شوند (nn و gg).",
      finalAnswerFa: "نمونهٔ درست: It's rainy / snowy / sunny / foggy.",
      ruleSummaryFa: "ساخت ۶ صفت هوا: rain->rainy، snow->snowy، wind->windy، cloud->cloudy و با تشدید: sun->sunny، fog->foggy.",
    },
  },
  {
    code: "g8-6-1-wrong-preposition-before-season",
    titleFa: "آوردن حرف اضافهٔ نادرست (on / at / of) پیش از نام فصل‌ها",
    signalFa: "نوشتن on winter / at spring به جای in winter / in spring.",
    pattern: /\b(?:on|at|for|of|to|from|by|about)\s+(?:spring|summer|autumn|fall|winter)\b|^(?:on|at|for|of|to|from|by)$/i,
    hints: {
      hint1Fa: "پیش از نام چهار فصل سال (spring, summer, autumn, winter) چه حرف اضافه‌ای به کار می‌رود؟",
      hint2Fa: "حرف اضافهٔ on یا at را بردارید و پیش از نام فصل‌ها همیشه in بنویسید.",
      finalAnswerFa: "نمونهٔ درست: in spring / in summer / in autumn / in winter.",
      ruleSummaryFa: "برای هر چهار فصل سال همیشه حرف اضافهٔ in می‌آید: It's snowy in winter.",
    },
  },
  {
    code: "g8-6-1-th-voiced-voiceless-mixup",
    titleFa: "اشتباه گرفتن صدای واک‌دار th (/ð/) با صدای بی‌واک /θ/",
    signalFa: "انتخاب کلمات بی‌واک درس ۵ (north, south, three, math) در گروه صدای «ذ» (/ð/) درس ۶.",
    pattern: /^(?:north|south|three|thanks|thank|bathroom|toothache|thursday|math)$/i,
    hints: {
      hint1Fa: "کلمه‌های mother و weather را با north و three مقایسه کنید؛ در کدام گروه صدای «ذ» (/ð/) و لرزش حنجره حس می‌شود؟",
      hint2Fa: "گروه واک‌دار درس ۶ (/ð/): mother, father, brother, with, this, they, there, that, the, weather.",
      finalAnswerFa: "نمونهٔ درست: th = /ð/ -> weather, mother, this, they | th = /θ/ -> north, south, three, math",
      ruleSummaryFa: "تفاوت دو درس: north/south/three/math صدای /θ/ («ث») و mother/weather/this/they صدای /ð/ («ذ») دارند.",
    },
  },
];

export const G8_6_1_REMEDIATION: RemediationPack = {
  titleFa: "بازآموزی سریع: ساختار آب‌وهوا (It's + صفت + in + فصل)، توصیف روستا و تلفظ th",
  triggerAfterConsecutive: 2,
  decisionBranches: [
    {
      conditionFa: "۱. الگوی پرسش و پاسخ آب‌وهوا با ضمیر It و حرف اضافهٔ in",
      choiceEn: "What's the weather like in [place]? -> It's [adj-y] in [season]. | Is it [adj-y] in [season]? -> Yes, it is.",
      cuesFa: "آب‌وهوا همیشه با It شروع می‌شود (نه There is) و پیش از ۴ فصل همیشه in می‌آید",
      exampleEn: "What's the weather like in Rasht? — It's rainy and wet in spring and summer.",
    },
    {
      conditionFa: "۲. جدول ۶ صفت هوا (تشدید sunny/foggy)، ۴ فصل و توصیف روستا",
      choiceEn: "sunny / foggy / rainy / snowy / windy / cloudy | winter / spring / autumn / summer | the people's job",
      cuesFa: "در sun->sunny و fog->foggy حرف آخر دو برابر می‌شود؛ جمع بی‌قاعده people مالکیت 's می‌گیرد",
      exampleEn: "What's Amir Abad like? — It's a mountain village with many farms and a river.",
    },
    {
      conditionFa: "۳. جلوگیری از تکرار با How/What about و صدای واک‌دار th (/ð/)",
      choiceEn: "How about winter? / What about Rasht? | th = /ð/: mother, father, weather, this, they",
      cuesFa: "به‌جای تکرار کامل سؤال از How about / What about استفاده می‌کنیم؛ در weather صدای th مثل «ذ» است",
      exampleEn: "What's the weather like in spring? — How about winter?",
    },
  ],
  comparisonRows: [
    {
      leftTitleFa: "شروع جملهٔ آب‌وهوا با It's",
      leftFormulaEn: "It's rainy in Rasht.",
      rightTitleFa: "استفاده از There is یا حذف It",
      rightFormulaEn: "NOT There is rainy. / NOT Is rainy.",
      noteFa: "برای وضعیت هوا همیشه از It's و در پاسخ کوتاه از Yes, it is. / No, it isn't. استفاده کنید.",
    },
    {
      leftTitleFa: "صفت هوا (-y-دار) و تشدید sunny/foggy",
      leftFormulaEn: "It's sunny and snowy.",
      rightTitleFa: "آوردن اسم یا غلط املایی suny",
      rightFormulaEn: "NOT It's sun and snow. / NOT suny.",
      noteFa: "پس از It's شکل صفت می‌آید؛ واژه‌های sunny و foggy به‌ترتیب nn و gg دارند.",
    },
    {
      leftTitleFa: "حرف اضافهٔ فصل‌ها (in)",
      leftFormulaEn: "Is it snowy in winter?",
      rightTitleFa: "آوردن on یا at قبل از فصل",
      rightFormulaEn: "NOT on winter / NOT at spring.",
      noteFa: "پیش از نام هر چهار فصل (winter, spring, autumn, summer) فقط حرف اضافهٔ in درست است.",
    },
  ],
  reinforcementItemIds: ["g8-6-1-ref-1", "g8-6-1-ref-2"],
};

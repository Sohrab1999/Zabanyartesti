import { cleanHeadword } from "../word-clean";
import type { CollocationItem, UniversalDictEntry } from "./types";

/**
 * بانک هم‌آیندهای کلیدی (Collocations) برای واژگان پرتکرار ۳ تا ۵ کتاب و امتحان نهایی.
 * فرمت فشرده: هر مدخل آرایه‌ای از "phrase|meaningFa" است.
 */
export const CORE_COLLOCATIONS_BANK: Readonly<Record<string, readonly string[]>> = {
  action: ["take action|اقدام کردن", "in action|در حال اجرا"],
  answer: ["give an answer|پاسخ دادن", "a clear answer|پاسخ روشن"],
  attention: ["pay attention|توجه کردن", "catch someone's attention|جلب توجه کردن"],
  big: ["a big mistake|اشتباه بزرگ", "a big difference|تفاوت بزرگ"],
  break: ["take a break|استراحت کوتاه کردن", "break a record|رکورد شکستن", "break a promise|زیر قول زدن"],
  call: ["make a phone call|تماس تلفنی گرفتن", "call for help|کمک خواستن"],
  care: ["take care of|مراقبت کردن از", "health care|مراقبت‌های بهداشتی"],
  catch: ["catch a cold|سرما خوردن", "catch a bus|به اتوبوس رسیدن", "catch fire|آتش گرفتن"],
  chance: ["take a chance|شانس خود را امتحان کردن", "a good chance|شانس خوب"],
  clean: ["keep clean|تمیز نگه داشتن", "clean energy|انرژی پاک"],
  cold: ["catch a cold|سرما خوردن", "a cold drink|نوشیدنی خنک", "cold weather|هوای سرد"],
  complete: ["complete a form|فرمی را پر کردن", "complete silence|سکوت کامل"],
  culture: ["rich culture|فرهنگ غنی", "cultural heritage|میراث فرهنگی"],
  dark: ["get dark|تاریک شدن", "dark clouds|ابرهای تیره"],
  decision: ["make a decision|تصمیم گرفتن", "a tough decision|تصمیم سخت"],
  distance: ["long distance|مسافت طولانی", "keep a distance|فاصله گرفتن"],
  earn: ["earn money|پول درآوردن", "earn a living|کسب درآمد کردن"],
  effort: ["make an effort|تلاش کردن", "a great effort|تلاش زیاد"],
  energy: ["solar energy|انرژی خورشیدی", "save energy|صرفه‌جویی در انرژی"],
  exam: ["take an exam|امتحان دادن", "pass an exam|در امتحان قبول شدن", "fail an exam|در امتحان رد شدن"],
  experience: ["gain experience|تجربه کسب کردن", "personal experience|تجربهٔ شخصی"],
  fast: ["fast food|فست‌فود", "a fast runner|دوندهٔ سریع", "fall fast asleep|عمیقاً به خواب رفتن"],
  fine: ["pay a fine|جریمه پرداخت کردن", "feel fine|حال خوبی داشتن"],
  first: ["first aid|کمک‌های اولیه", "at first sight|در نگاه اول"],
  food: ["fast food|غذای آماده", "healthy food|غذای سالم", "fresh food|غذای تازه"],
  free: ["free time|اوقات فراغت", "feel free|راحت بودن (تعارف نکردن)"],
  friend: ["make friends|دوست پیدا کردن", "a close friend|دوست صمیمی"],
  fruit: ["fresh fruit|میوهٔ تازه", "dried fruit|میوهٔ خشک"],
  furniture: ["a piece of furniture|یک تکه مبلمان", "modern furniture|مبلمان مدرن"],
  get: ["get married|ازدواج کردن", "get ready|آماده شدن", "get lost|گم شدن"],
  give: ["give advice|نصیحت کردن", "give a lecture|سخنرانی کردن", "give up|تسلیم شدن"],
  good: ["good luck|موفق باشید", "a good idea|ایدهٔ خوب", "do someone good|برای کسی مفید بودن"],
  habit: ["a bad habit|عادت بد", "break a habit|ترک عادت کردن"],
  hard: ["hard work|کار سخت", "work hard|سخت کار کردن", "try hard|تلاش فراوان کردن"],
  heart: ["learn by heart|از بر یاد گرفتن", "heart attack|حملهٔ قلبی"],
  heavy: ["heavy rain|باران شدید", "heavy traffic|ترافیک سنگین"],
  holiday: ["go on holiday|به تعطیلات رفتن", "public holiday|تعطیل رسمی"],
  homework: ["do homework|تکلیف انجام دادن", "hand in homework|تکلیف تحویل دادن"],
  house: ["do housework|کار خانه انجام دادن", "move house|اسباب‌کشی کردن"],
  idea: ["main idea|ایدهٔ اصلی", "have no idea|هیچ ایده‌ای نداشتن"],
  job: ["apply for a job|درخواست شغل دادن", "full-time job|شغل تمام‌وقت", "lose a job|شغل از دست دادن"],
  keep: ["keep a promise|به قول عمل کردن", "keep in touch|در تماس ماندن", "keep quiet|ساکت ماندن"],
  language: ["foreign language|زبان خارجی", "body language|زبان بدن", "native language|زبان مادری"],
  last: ["at last|سرانجام", "last minute|لحظهٔ آخر"],
  lecture: ["give a lecture|سخنرانی کردن", "attend a lecture|در سخنرانی شرکت کردن"],
  letter: ["write a letter|نامه نوشتن", "capital letter|حرف بزرگ انگلیسی"],
  life: ["save a life|جان کسی را نجات دادن", "daily life|زندگی روزمره", "way of life|سبک زندگی"],
  look: ["have a look|نگاهی انداختن", "look forward to|مشتاقانه منتظر بودن"],
  lost: ["get lost|گم شدن", "lost and found|اشیای گمشده"],
  main: ["main idea|ایدهٔ اصلی", "main road|جادهٔ اصلی"],
  make: ["make a mistake|اشتباه کردن", "make progress|پیشرفت کردن", "make money|پول درآوردن"],
  married: ["get married|ازدواج کردن", "happily married|دارای ازدواج موفق"],
  message: ["leave a message|پیام گذاشتن", "send a message|پیام فرستادن"],
  miss: ["miss a bus|از اتوبوس جا ماندن", "miss an opportunity|فرصت را از دست دادن"],
  mistake: ["make a mistake|اشتباه کردن", "by mistake|به‌اشتباه"],
  money: ["save money|پس‌انداز کردن", "spend money|پول خرج کردن", "waste money|پول هدر دادن"],
  morning: ["early morning|صبح زود", "tomorrow morning|فردا صبح"],
  new: ["new year|سال نو", "brand new|کاملاً نو"],
  newspaper: ["read a newspaper|روزنامه خواندن", "daily newspaper|روزنامهٔ کثیرالانتشار"],
  number: ["phone number|شماره تلفن", "a large number of|تعداد زیادی از"],
  office: ["post office|ادارهٔ پست", "ticket office|باجهٔ بلیت‌فروشی"],
  old: ["an old friend|دوست قدیمی", "old-fashioned|قدیمی و ازمدافتاده"],
  order: ["in order to|به‌منظورِ", "out of order|خراب، از کار افتاده", "place an order|سفارش ثبت کردن"],
  part: ["take part in|شرکت کردن در", "play a part|نقش داشتن"],
  peace: ["peace of mind|آرامش خاطر", "world peace|صلح جهانی"],
  phone: ["answer the phone|تلفن را جواب دادن", "make a phone call|تماس گرفتن"],
  picture: ["take a picture|عکس گرفتن", "draw a picture|نقاشی کشیدن"],
  plant: ["water a plant|به گیاه آب دادن", "plant a tree|درخت کاشتن"],
  price: ["high price|قیمت بالا", "half price|نیم‌بها"],
  quiet: ["keep quiet|ساکت ماندن", "a quiet place|جای آرام"],
  relationship: ["close relationship|رابطهٔ نزدیک", "build a relationship|رابطه ساختن"],
  rich: ["rich in|سرشار از", "rich culture|فرهنگ غنی"],
  save: ["save money|پس‌انداز کردن", "save time|صرفه‌جویی در وقت", "save energy|صرفه‌جویی در انرژی"],
  school: ["high school|دبیرستان", "go to school|به مدرسه رفتن"],
  shopping: ["go shopping|به خرید رفتن", "do the shopping|خرید روزمره کردن"],
  short: ["short story|داستان کوتاه", "in short|به‌طور خلاصه"],
  sign: ["traffic sign|تابلوی راهنمایی", "sign language|زبان اشاره"],
  sleep: ["deep sleep|خواب عمیق", "fall asleep|به خواب رفتن"],
  sound: ["sound asleep|در خواب عمیق", "make a sound|صدا درآوردن"],
  special: ["special occasion|مناسبت ویژه", "special offer|پیشنهاد ویژه"],
  start: ["make a fresh start|شروع تازه کردن", "from start to finish|از آغاز تا پایان"],
  station: ["train station|ایستگاه قطار", "bus station|ایستگاه اتوبوس", "gas station|پمپ بنزین"],
  store: ["department store|فروشگاه بزرگ", "grocery store|بقالی و خواربارفروشی"],
  strong: ["strong wind|باد شدید", "strong coffee|قهوهٔ غلیظ"],
  take: ["take a photo|عکس گرفتن", "take a rest|استراحت کردن", "take place|اتفاق افتادن"],
  taste: ["good taste|سلیقهٔ خوب", "sweet taste|طعم شیرین"],
  time: ["save time|صرفه‌جویی در وقت", "waste time|وقت تلف کردن", "on time|به‌موقع"],
  traffic: ["heavy traffic|ترافیک سنگین", "traffic jam|راه‌بندان"],
  tree: ["plant a tree|درخت کاشتن", "family tree|شجره‌نامه"],
  value: ["great value|ارزش فراوان", "cultural values|ارزش‌های فرهنگی"],
  wash: ["wash the dishes|ظرف شستن", "wash your hands|دست شستن"],
  waste: ["waste time|وقت تلف کردن", "waste money|پول هدر دادن", "waste of time|اتلاف وقت"],
  watch: ["keep watch|نگهبانی دادن", "watch TV|تلویزیون تماشا کردن"],
  water: ["clean water|آب آشامیدنی پاک", "drinking water|آب آشامیدنی"],
  weight: ["lose weight|وزن کم کردن", "gain weight|وزن اضافه کردن"],
  white: ["white lie|دروغ مصلحتی", "black and white|سیاه و سفید"],
  wish: ["make a wish|آرزو کردن", "best wishes|با بهترین آرزوها"],
  word: ["keep your word|به قول خود وفا کردن", "in other words|به‌عبارت دیگر"],
  work: ["hard work|کار سخت", "out of work|بیکار", "teamwork|کار گروهی"],
};

export const CORE_COLLOCATIONS_WORD_COUNT = Object.keys(CORE_COLLOCATIONS_BANK).length;

/** افزودن هم‌آیندهای کلیدی فارسی‌زبانان به مدخل بدون تکرار موارد موجود */
export function applyCoreCollocations(entry: UniversalDictEntry): void {
  const key = (cleanHeadword(entry.headword) || entry.headword).toLowerCase();
  const list = CORE_COLLOCATIONS_BANK[key];
  if (!list) return;

  const existing = new Set(entry.collocations.map((c) => c.phrase.toLowerCase()));
  for (const raw of list) {
    const [phrase, meaningFa] = raw.split("|");
    if (!phrase || existing.has(phrase.toLowerCase())) continue;
    existing.add(phrase.toLowerCase());
    const item: CollocationItem = { phrase, meaningFa };
    entry.collocations.push(item);
    if (entry.collocations.length >= 6) break;
  }
}

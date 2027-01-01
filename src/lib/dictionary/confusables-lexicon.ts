import { cleanHeadword } from "../word-clean";

export interface ConfusableItem {
  word: string;
  glossFa: string;
  tipFa: string;
  exampleEn: string;
  exampleFa: string;
}

export interface ConfusableGroup {
  id: string;
  titleFa: string;
  items: ConfusableItem[];
}

const g = (id: string, titleFa: string, items: ConfusableItem[]): ConfusableGroup => ({ id, titleFa, items });
const it = (word: string, glossFa: string, tipFa: string, exampleEn: string, exampleFa: string): ConfusableItem => ({
  word, glossFa, tipFa, exampleEn, exampleFa,
});

/** بانک آفلاین ۳۵ گروه واژگان گمراه‌کنندهٔ فارسی‌زبانان با مثال متضاد دوزبانه */
export const CONFUSABLE_GROUPS: readonly ConfusableGroup[] = [
  g("say-tell-speak-talk", "تفاوت say، tell، speak و talk", [
    it("say", "گفتن (تمرکز روی حرف)", "معمولاً بدون مفعول شخص می‌آید؛ با شخص: say to sb.", "She said she was tired.", "او گفت خسته است."),
    it("tell", "گفتن به کسی / تعریف کردن", "همیشه مفعول شخص می‌گیرد: tell me (نه tell to me).", "Tell me the truth.", "حقیقت را به من بگو."),
    it("speak", "صحبت کردن / زبان دانستن", "برای زبان‌ها و موقعیت‌های رسمی‌تر به کار می‌رود.", "He speaks English well.", "او انگلیسی را خوب صحبت می‌کند."),
    it("talk", "گپ زدن / گفت‌وگو کردن", "صمیمی‌تر از speak و برای مکالمهٔ دوطرفه است.", "Let's talk about your plan.", "بیا دربارهٔ برنامه‌ات صحبت کنیم."),
  ]),
  g("borrow-lend", "تفاوت borrow و lend", [
    it("borrow", "قرض گرفتن (از دیگری)", "جهت گرفتن به سمت خودتان: borrow sth from sb.", "Can I borrow your pen?", "می‌توانم خودکارت را قرض بگیرم؟"),
    it("lend", "قرض دادن (به دیگری)", "جهت دادن به دیگری: lend sb sth.", "I can lend you my book.", "می‌توانم کتابم را به تو قرض بدهم."),
  ]),
  g("make-do", "تفاوت make و do", [
    it("make", "ساختن / ایجاد نتیجه", "برای تولید، غذا، تصمیم و اشتباه: make a mistake / tea.", "Don't make the same mistake.", "همان اشتباه را تکرار نکن."),
    it("do", "انجام دادن کار و وظیفه", "برای تکلیف، ورزش و کار روزمره: do homework / sports.", "I always do my homework.", "من همیشه تکالیفم را انجام می‌دهم."),
  ]),
  g("fun-funny", "تفاوت fun و funny", [
    it("fun", "لذت‌بخش / خوش‌گذرانی", "چیزی که شاد و سرگرم‌کننده است (لزوماً خنده‌دار نیست).", "We had great fun at the park.", "در پارک خیلی به ما خوش گذشت."),
    it("funny", "خنده‌دار / بامزه", "چیزی که باعث خنده می‌شود (مثل جوک یا کمدی).", "He told a very funny joke.", "او یک جوک خیلی خنده‌دار تعریف کرد."),
  ]),
  g("arrive-reach", "تفاوت arrive و reach", [
    it("arrive", "رسیدن (با in / at)", "با شهر/کشور in و با مکان at می‌گیرد؛ هرگز to نمی‌گیرد.", "We arrived in Shiraz at noon.", "ظهر به شیراز رسیدیم."),
    it("reach", "رسیدن (بدون حرف اضافه)", "مستقیماً مفعول مکان می‌گیرد و کمی رسمی‌تر است.", "They reached the station early.", "آن‌ها زود به ایستگاه رسیدند."),
  ]),
  g("listen-hear", "تفاوت listen و hear", [
    it("listen", "گوش دادن ارادی", "با دقت گوش دادن؛ قبل از مفعول حتماً to می‌گیرد.", "Listen to the teacher carefully.", "با دقت به معلم گوش بده."),
    it("hear", "شنیدن غیرارادی", "صدایی که خودبه‌خود به گوش می‌رسد؛ بدون to.", "Did you hear that noise?", "آن صدا را شنیدی؟"),
  ]),
  g("remember-remind", "تفاوت remember و remind", [
    it("remember", "خودت به یاد آوردن", "حافظهٔ خود شخص بدون نیاز به یادآور بیرونی.", "I remember his name.", "اسمش را به یاد می‌آورم."),
    it("remind", "به دیگری یادآوری کردن", "معمولاً مفعول شخص دارد: remind sb to V / of sth.", "Remind me to call Ali.", "به من یادآوری کن به علی زنگ بزنم."),
  ]),
  g("bring-take", "تفاوت bring و take", [
    it("bring", "آوردن (به سمت اینجا)", "حرکت به سوی گوینده یا مخاطب.", "Please bring your notebook here.", "لطفاً دفترت را بیاور اینجا."),
    it("take", "بردن (به جایی دیگر)", "حرکت دور شدن از مکان فعلی به مقصد دیگر.", "Take an umbrella with you.", "یک چتر همراه خودت ببر."),
  ]),
  g("look-watch-see", "تفاوت look، watch و see", [
    it("look", "نگاه کردن ارادی (با at)", "تمرکز چشم روی یک نقطه یا عکس ثابت.", "Look at the board, please.", "لطفاً به تخته نگاه کن."),
    it("watch", "تماشا کردن (با حرکت)", "برای فیلم، مسابقه یا چیز در حال تغییر.", "We watched a football match.", "یک مسابقهٔ فوتبال تماشا کردیم."),
    it("see", "دیدن غیرارادی / ملاقات", "آنچه در میدان دید قرار می‌گیرد یا دیدار کردن.", "I saw Mina at the library.", "مینا را در کتابخانه دیدم."),
  ]),
  g("job-work", "تفاوت job و work", [
    it("job", "شغل مشخص (قابل‌شمارش)", "جمع بسته می‌شود و با a می‌آید: a good job.", "She found a great job.", "او یک شغل عالی پیدا کرد."),
    it("work", "کار / فعالیت (غیرقابل‌شمارش)", "به معنی کارِ روزمره جمع نمی‌شود: a lot of work.", "I have a lot of work today.", "امروز کار زیادی دارم."),
  ]),
  g("sensible-sensitive", "تفاوت sensible و sensitive", [
    it("sensible", "عاقلانه / منطقی", "تصمیم یا رفتار سنجیده و معقول.", "Wearing warm clothes is sensible.", "پوشیدن لباس گرم کار عاقلانه‌ای است."),
    it("sensitive", "حساس / زودرنج", "از نظر عاطفی یا جسمی حساس (با to).", "He is very sensitive to noise.", "او نسبت به سروصدا خیلی حساس است."),
  ]),
  g("affect-effect", "تفاوت affect و effect", [
    it("affect", "تأثیر گذاشتن (فعل)", "تقریباً همیشه فعل است و مستقیم مفعول می‌گیرد.", "Lack of sleep affects memory.", "کم‌خوابی روی حافظه تأثیر می‌گذارد."),
    it("effect", "تأثیر / اثر (اسم)", "اسم است و معمولاً با have an effect on می‌آید.", "Music has a calming effect on me.", "موسیقی اثر آرامش‌بخشی روی من دارد."),
  ]),
  g("accept-except", "تفاوت accept و except", [
    it("accept", "پذیرفتن (فعل)", "قبول کردن دعوت، هدیه یا پیشنهاد.", "He accepted my apology.", "او عذرخواهی مرا پذیرفت."),
    it("except", "به‌جز (حرف اضافه)", "برای استثنا کردن یک مورد از جمع.", "Everyone came except Reza.", "همه به‌جز رضا آمدند."),
  ]),
  g("lose-loose", "تفاوت lose و loose", [
    it("lose", "گم کردن / باختن (فعل)", "تلفظ /luːz/ با یک o و صدای z.", "Don't lose your keys again.", "دوباره کلیدهایت را گم نکن."),
    it("loose", "گشاد / شل (صفت)", "تلفظ /luːs/ با دو o و صدای s.", "This shirt is too loose.", "این پیراهن خیلی گشاد است."),
  ]),
  g("quiet-quite", "تفاوت quiet و quite", [
    it("quiet", "آرام / ساکت (صفت)", "بی‌سروصدا؛ به جایگاه e قبل از t دقت کنید.", "The library is very quiet.", "کتابخانه خیلی ساکت است."),
    it("quite", "نسبتاً / کاملاً (قید)", "قبل از صفت می‌آید؛ t قبل از e قرار دارد.", "The exam was quite easy.", "امتحان نسبتاً آسان بود."),
  ]),
  g("rise-raise", "تفاوت rise و raise", [
    it("rise", "بالا رفتن (بدون مفعول)", "فعل لازم و بی‌قاعده (rose / risen).", "The sun rises in the east.", "خورشید از شرق طلوع می‌کند."),
    it("raise", "بالا بردن (با مفعول)", "فعل متعدی و باقاعده؛ حتماً مفعول می‌گیرد.", "Please raise your hand.", "لطفاً دستت را بالا ببر."),
  ]),
  g("lie-lay", "تفاوت lie و lay", [
    it("lie", "دراز کشیدن (بدون مفعول)", "گذشتهٔ آن lay است (lie / lay / lain).", "I want to lie down for an hour.", "می‌خواهم یک ساعت دراز بکشم."),
    it("lay", "گذاشتن / چیدن (با مفعول)", "حتماً مفعول می‌گیرد (lay / laid / laid).", "Please lay the book on the table.", "لطفاً کتاب را روی میز بگذار."),
  ]),
  g("trip-travel-journey", "تفاوت trip، travel و journey", [
    it("trip", "سفر کوتاه رفت‌وبرگشت", "قابل‌شمارش؛ برای سفر تفریحی یا کاری کوتاه.", "We had a wonderful trip to Kish.", "سفر فوق‌العاده‌ای به کیش داشتیم."),
    it("travel", "سفر کردن (کلی/فعل)", "در نقش اسم معمولاً غیرقابل‌شمارش است.", "Air travel is much faster now.", "سفر هوایی الان خیلی سریع‌تر است."),
    it("journey", "مسیر سفر از مبدأ تا مقصد", "تمرکز روی خودِ طی مسیر (اغلب طولانی).", "It was a five-hour train journey.", "یک مسیر پنج‌ساعته با قطار بود."),
  ]),
  g("win-earn-beat", "تفاوت win، earn و beat", [
    it("win", "برنده شدن (مسابقه/جایزه)", "مفعول آن مسابقه، بازی یا مدال است (نه حریف).", "Our team won the championship.", "تیم ما قهرمانی را برد."),
    it("beat", "شکست دادن (حریف/تیم)", "مفعول آن شخص یا تیم مقابل است.", "We beat the other team 3-1.", "تیم مقابل را ۳ بر ۱ شکست دادیم."),
    it("earn", "درآمد کسب کردن", "پول یا احترامی که با کار و زحمت به دست می‌آید.", "She earns a good salary.", "او حقوق خوبی درمی‌آورد."),
  ]),
  g("rob-steal", "تفاوت rob و steal", [
    it("rob", "سرقت از شخص یا مکان", "مفعول آن بانک، مغازه یا شخص است.", "Thieves robbed the bank last night.", "دزدها دیشب از بانک سرقت کردند."),
    it("steal", "دزدیدن یک شیء", "مفعول آن پول، گوشی یا ماشین است.", "Someone stole my bicycle.", "یک نفر دوچرخه‌ام را دزدید."),
  ]),
  g("alone-lonely", "تفاوت alone و lonely", [
    it("alone", "تنها (از نظر فیزیکی)", "فقط یعنی کسی کنارت نیست؛ لزوماً غمگین نیست.", "I like reading alone in my room.", "دوست دارم در اتاقم تنها کتاب بخوانم."),
    it("lonely", "احساس تنهایی و دلتنگی", "بار عاطفی منفی دارد (حتی در جمع).", "He felt lonely in the new city.", "او در شهر جدید احساس تنهایی می‌کرد."),
  ]),
  g("economic-economical", "تفاوت economic و economical", [
    it("economic", "اقتصادی (مربوط به اقتصاد)", "مربوط به تجارت، بازار و اقتصاد کشور.", "The country faces economic challenges.", "کشور با چالش‌های اقتصادی روبه‌روست."),
    it("economical", "به‌صرفه / کم‌مصرف", "چیزی که در پول یا سوخت صرفه‌جویی می‌کند.", "Small cars are more economical.", "خودروهای کوچک به‌صرفه‌تر هستند."),
  ]),
  g("historic-historical", "تفاوت historic و historical", [
    it("historic", "تاریخی و سرنوشت‌ساز", "رویداد یا مکانی که در تاریخ بسیار مهم است.", "That was a historic victory.", "آن یک پیروزی تاریخی بود."),
    it("historical", "مربوط به تاریخ / گذشته", "کتاب، فیلم یا سند دربارهٔ تاریخ.", "She enjoys historical novels.", "او از رمان‌های تاریخی لذت می‌برد."),
  ]),
  g("interested-interesting", "تفاوت صفات ed و ing (interested / interesting)", [
    it("interested", "علاقه‌مند (حس شخص)", "احساس خودِ انسان است؛ با حرف اضافهٔ in.", "I am interested in science.", "من به علم علاقه‌مندم."),
    it("interesting", "جالب (ویژگی چیز/شخص)", "چیز یا موضوعی که علاقه ایجاد می‌کند.", "This documentary is very interesting.", "این مستند خیلی جالب است."),
  ]),
  g("bored-boring", "تفاوت bored و boring", [
    it("bored", "حوصله‌سررفته (حس شخص)", "احساس خود شخص؛ با with می‌آید.", "The students looked bored.", "دانش‌آموزان حوصله‌شان سر رفته بود."),
    it("boring", "کسل‌کننده (ویژگی موضوع)", "چیزی که باعث سر رفتن حوصله می‌شود.", "The speech was long and boring.", "سخنرانی طولانی و کسل‌کننده بود."),
  ]),
  g("hard-hardly", "تفاوت hard و hardly", [
    it("hard", "سخت / پرتلاش", "هم صفت است هم قید: work hard.", "She works very hard every day.", "او هر روز خیلی سخت کار می‌کند."),
    it("hardly", "به‌سختی / تقریباً هیچ", "معنی منفی دارد و ربطی به «سخت کار کردن» ندارد!", "I could hardly hear him.", "به‌زور می‌توانستم صدایش را بشنوم."),
  ]),
  g("late-lately", "تفاوت late و lately", [
    it("late", "دیر / با تأخیر", "هم صفت و هم قید: arrive late.", "Sorry, I arrived late today.", "ببخشید، امروز دیر رسیدم."),
    it("lately", "اخیراً / این اواخر", "مترادف recently؛ اغلب با حال کامل می‌آید.", "Have you seen Sara lately?", "این اواخر سارا را دیده‌ای؟"),
  ]),
  g("beside-besides", "تفاوت beside و besides", [
    it("beside", "کنارِ (مکان)", "هم‌معنی next to برای موقعیت مکانی.", "Come and sit beside me.", "بیا و کنار من بنشین."),
    it("besides", "علاوه بر این / به‌جز", "برای افزودن نکته یا استثنا در جمله.", "Besides English, she knows French.", "علاوه بر انگلیسی، فرانسوی هم بلد است."),
  ]),
  g("weather-whether", "تفاوت weather و whether", [
    it("weather", "آب‌وهوا (اسم)", "غیرقابل‌شمارش؛ وضعیت جوی.", "The weather is sunny today.", "امروز هوا آفتابی است."),
    it("whether", "آیا / چه ... چه (حرف ربط)", "برای تردید یا دو انتخاب (whether ... or).", "I don't know whether he will come.", "نمی‌دانم آیا او خواهد آمد یا نه."),
  ]),
  g("advice-advise", "تفاوت advice و advise", [
    it("advice", "نصیحت / توصیه (اسم)", "غیرقابل‌شمارش با حرف c و صدای s.", "Thank you for your good advice.", "ممنون بابت توصیهٔ خوبت."),
    it("advise", "توصیه کردن (فعل)", "فعل است با حرف s و صدای z.", "Doctors advise eating more fruit.", "پزشکان توصیه می‌کنند میوهٔ بیشتر بخورید."),
  ]),
  g("desert-dessert", "تفاوت desert و dessert", [
    it("desert", "بیابان / کویر", "با یک s و تکیه روی بخش اول (/ˈdezət/).", "Camels can live in the desert.", "شترها می‌توانند در بیابان زندگی کنند."),
    it("dessert", "دسر (بعد از غذا)", "با دو s و تکیه روی بخش دوم (/dɪˈzɜːt/).", "We had ice cream for dessert.", "برای دسر بستنی خوردیم."),
  ]),
  g("wait-expect-hope", "تفاوت wait، expect و hope", [
    it("wait", "منتظر ماندن (زمانی)", "صبر کردن تا اتفاقی بیفتد؛ با for می‌آید.", "I am waiting for the bus.", "منتظر اتوبوس هستم."),
    it("expect", "انتظار داشتن / پیش‌بینی", "باور داشتن به اینکه چیزی احتمالاً رخ می‌دهد.", "We expect rain tonight.", "انتظار داریم امشب باران ببارد."),
    it("hope", "امیدوار بودن", "آرزو و میل قلبی به رخ دادن اتفاقی خوب.", "I hope you pass the exam.", "امیدوارم در امتحان قبول شوی."),
  ]),
  g("miss-lose-delay", "تفاوت miss و lose", [
    it("miss", "از دست دادن (اتوبوس/فرصت) / دلتنگ شدن", "وقتی دیر می‌رسی یا دل‌تنگ کسی می‌شوی.", "Hurry up or we will miss the bus!", "عجله کن وگرنه اتوبوس را از دست می‌دهیم!"),
    it("lose", "گم کردن شیء / باختن در بازی", "وقتی وسیله‌ای گم می‌شود یا در مسابقه می‌بازی.", "He lost his wallet on the train.", "کیف پولش را در قطار گم کرد."),
  ]),
  g("principal-principle", "تفاوت principal و principle", [
    it("principal", "مدیر مدرسه / اصلی", "پایان با pal (مثل دوست/شخص مدیر).", "The school principal welcomed us.", "مدیر مدرسه به ما خوشامد گفت."),
    it("principle", "اصل / قانون اخلاقی یا علمی", "پایان با ple (مثل rule به معنی قانون).", "Honesty is an important principle.", "صداقت یک اصل مهم است."),
  ]),
  g("big-large-great", "تفاوت big، large و great", [
    it("big", "بزرگ (محاوره‌ای و عمومی)", "در گفتار روزمره برای اندازه و اهمیت طبیعی‌تر است.", "They live in a big house.", "آن‌ها در یک خانهٔ بزرگ زندگی می‌کنند."),
    it("large", "بزرگ / وسیع (رسمی‌تر)", "برای جمعیت، مقدار، سایز و متون رسمی.", "Tehran has a large population.", "تهران جمعیت زیادی دارد."),
    it("great", "عالی / بزرگ (ارزشی)", "برای کیفیت، شخصیت مهم یا تحسین به کار می‌رود.", "Hafez was a great poet.", "حافظ شاعر بزرگی بود."),
  ]),
];

const WORD_TO_GROUP = new Map<string, ConfusableGroup>();
for (const group of CONFUSABLE_GROUPS) {
  for (const item of group.items) {
    const key = (cleanHeadword(item.word) || item.word).toLowerCase();
    if (key && !WORD_TO_GROUP.has(key)) WORD_TO_GROUP.set(key, group);
  }
}

/** بازیابی دوطرفهٔ گروه واژگان گمراه‌کننده برای هر یک از اعضای گروه */
export function getConfusableGroup(word: string): ConfusableGroup | null {
  const key = (cleanHeadword(word) || word).trim().toLowerCase();
  return key ? (WORD_TO_GROUP.get(key) ?? null) : null;
}

export function getConfusableGroupCount(): number {
  return CONFUSABLE_GROUPS.length;
}

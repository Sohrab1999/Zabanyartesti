import type { BookId } from "@/data/books/types";
import type { ChapterMeta, GrammarLesson, IrregularVerb } from "@/data/types";

/** بانک استاندارد افعال بی‌قاعدهٔ پرکاربرد انگلیسی برای کتاب‌های فاقد جدول افعال استاتیک */
export const STANDARD_IRREGULAR_VERBS: IrregularVerb[] = [
  { base: "be", past: "was / were", participle: "been", meaning: "بودن" },
  { base: "become", past: "became", participle: "become", meaning: "شدن" },
  { base: "begin", past: "began", participle: "begun", meaning: "شروع کردن" },
  { base: "break", past: "broke", participle: "broken", meaning: "شکستن" },
  { base: "bring", past: "brought", participle: "brought", meaning: "آوردن" },
  { base: "build", past: "built", participle: "built", meaning: "ساختن" },
  { base: "buy", past: "bought", participle: "bought", meaning: "خریدن" },
  { base: "catch", past: "caught", participle: "caught", meaning: "گرفتن" },
  { base: "choose", past: "chose", participle: "chosen", meaning: "انتخاب کردن" },
  { base: "come", past: "came", participle: "come", meaning: "آمدن" },
  { base: "do", past: "did", participle: "done", meaning: "انجام دادن" },
  { base: "drink", past: "drank", participle: "drunk", meaning: "نوشیدن" },
  { base: "drive", past: "drove", participle: "driven", meaning: "رانندگی کردن" },
  { base: "eat", past: "ate", participle: "eaten", meaning: "خوردن" },
  { base: "fall", past: "fell", participle: "fallen", meaning: "افتادن" },
  { base: "feel", past: "felt", participle: "felt", meaning: "احساس کردن" },
  { base: "find", past: "found", participle: "found", meaning: "پیدا کردن" },
  { base: "fly", past: "flew", participle: "flown", meaning: "پرواز کردن" },
  { base: "forget", past: "forgot", participle: "forgotten", meaning: "فراموش کردن" },
  { base: "get", past: "got", participle: "got / gotten", meaning: "گرفتن / رسیدن" },
  { base: "give", past: "gave", participle: "given", meaning: "دادن" },
  { base: "go", past: "went", participle: "gone", meaning: "رفتن" },
  { base: "grow", past: "grew", participle: "grown", meaning: "رشد کردن" },
  { base: "have", past: "had", participle: "had", meaning: "داشتن" },
  { base: "hear", past: "heard", participle: "heard", meaning: "شنیدن" },
  { base: "keep", past: "kept", participle: "kept", meaning: "نگه داشتن" },
  { base: "know", past: "knew", participle: "known", meaning: "دانستن / شناختن" },
  { base: "leave", past: "left", participle: "left", meaning: "ترک کردن" },
  { base: "lose", past: "lost", participle: "lost", meaning: "گم کردن / باختن" },
  { base: "make", past: "made", participle: "made", meaning: "ساختن / درست کردن" },
  { base: "meet", past: "met", participle: "met", meaning: "ملاقات کردن" },
  { base: "pay", past: "paid", participle: "paid", meaning: "پرداختن" },
  { base: "put", past: "put", participle: "put", meaning: "گذاشتن" },
  { base: "read", past: "read", participle: "read", meaning: "خواندن" },
  { base: "run", past: "ran", participle: "run", meaning: "دویدن" },
  { base: "say", past: "said", participle: "said", meaning: "گفتن" },
  { base: "see", past: "saw", participle: "seen", meaning: "دیدن" },
  { base: "send", past: "sent", participle: "sent", meaning: "فرستادن" },
  { base: "speak", past: "spoke", participle: "spoken", meaning: "صحبت کردن" },
  { base: "spend", past: "spent", participle: "spent", meaning: "صرف کردن / گذراندن" },
  { base: "take", past: "took", participle: "taken", meaning: "بردن / گرفتن" },
  { base: "tell", past: "told", participle: "told", meaning: "گفتن (به کسی)" },
  { base: "think", past: "thought", participle: "thought", meaning: "فکر کردن" },
  { base: "understand", past: "understood", participle: "understood", meaning: "فهمیدن" },
  { base: "write", past: "wrote", participle: "written", meaning: "نوشتن" },
];

const COLLOCATION_GRAMMAR_LESSONS: GrammarLesson[] = [
  {
    id: "colloc-g-1", lesson: 1,
    title: "Delexicalized Verbs: Make, Do, Take & Have",
    titleFa: "افعال پایه‌ای در کالوکیشن‌ها (Make, Do, Take, Have)",
    summary: "در انگلیسی طبیعی، انتخاب فعلِ هم‌نشین به ماهیت اسم وابسته است؛ Make برای ساختن/نتیجه، Do برای فعالیت/وظیفه، Take برای اقدام و Have برای تجربه به کار می‌رود.",
    blocks: [
      { kind: "formula", title: "الگوی طلایی انتخاب فعل", text: "Make + نتیجه/تصمیم | Do + کار/تکلیف | Take + عمل/فرصت | Have + تجربه/گفت‌وگو" },
      {
        kind: "table", title: "مقایسهٔ هم‌نشین‌های پرتکرار", headers: ["فعل پایه", "کالوکیشن استاندارد", "معنی فارسی"],
        rows: [
          ["make", "make a decision / make progress", "تصمیم گرفتن / پیشرفت کردن"],
          ["do", "do homework / do someone a favor", "تکلیف انجام دادن / لطف کردن"],
          ["take", "take a break / take responsibility", "استراحت کردن / مسئولیت پذیرفتن"],
          ["have", "have a chat / have an impact", "گپ زدن / تأثیر داشتن"],
        ],
      },
      {
        kind: "examples", title: "مثال‌های کاربردی در جمله",
        items: [
          { en: "She made significant progress in speaking fluent English.", fa: "او پیشرفت چشمگیری در صحبت کردنِ روان انگلیسی کرد." },
          { en: "Could you do me a favor and check this report?", fa: "می‌شود لطفی در حقم بکنی و این گزارش را بررسی کنی؟" },
        ],
      },
    ],
  },
  {
    id: "colloc-g-2", lesson: 2,
    title: "Adjective + Noun & Adverb + Adjective Collocations",
    titleFa: "ساختارهای صفت + اسم و قید + صفت در بیان طبیعی",
    summary: "برای توصیف شدت یا کیفیت در انگلیسی از جفت‌های تثبیت‌شده مثل heavy rain (نه strong rain) یا deeply concerned استفاده می‌شود.",
    blocks: [
      { kind: "formula", title: "فرمول هم‌نشینی توصیفی", text: "Intensifying Adverb (deeply / highly / strictly) + Adjective | Strong Adjective (heavy / bitter) + Noun" },
      {
        kind: "examples", title: "نمونه‌های کلیدی کتاب",
        items: [
          { en: "We were caught in heavy traffic on our way to the airport.", fa: "در راه فرودگاه در ترافیک سنگین گیر افتادیم." },
          { en: "It is highly unlikely that the flight will be canceled.", fa: "بسیار بعید است که پرواز لغو شود." },
        ],
      },
      { kind: "note", title: "نکتهٔ امتحانی", text: "هرگز صفت و قید را کلمه‌به‌کلمه از فارسی ترجمه نکنید؛ همیشه کل ترکیب (Chunk) را یکجا به خاطر بسپارید." },
    ],
  },
  {
    id: "colloc-g-3", lesson: 3,
    title: "Prepositional Collocations (Noun/Adj/Verb + Preposition)",
    titleFa: "حروف اضافهٔ وابسته در کالوکیشن‌های کاربردی",
    summary: "بسیاری از فعل‌ها و صفت‌ها حرف اضافهٔ ثابتی دارند که تغییر آن کل ساختار جمله را نادرست می‌کند.",
    blocks: [
      { kind: "formula", title: "ساختار حرف اضافه‌ای", text: "Verb/Adjective + Fixed Preposition + Noun / Gerund (-ing)" },
      {
        kind: "table", title: "حروف اضافهٔ کلیدی", headers: ["ساختار", "مثال", "معنی"],
        rows: [
          ["depend on", "Success depends on daily practice.", "موفقیت به تمرین روزانه بستگی دارد."],
          ["proud of", "Her parents are very proud of her.", "والدینش بسیار به او افتخار می‌کنند."],
          ["interested in", "He is interested in learning new idioms.", "او به یادگیری اصطلاحات جدید علاقه‌مند است."],
        ],
      },
    ],
  },
];

const STORY_GRAMMAR_LESSONS: GrammarLesson[] = [
  {
    id: "story-g-1", lesson: 1,
    title: "Narrative Tenses: Past Simple, Continuous & Perfect",
    titleFa: "زمان‌های روایت داستان (گذشتهٔ ساده، استمراری و ماضی بعید)",
    summary: "در داستان‌های انگلیسی، گذشتهٔ ساده رویدادهای اصلی را پیش می‌برد، گذشتهٔ استمراری صحنه را توصیف می‌کند و ماضی بعید (had + p.p) به اتفاقی پیش از داستان اشاره دارد.",
    blocks: [
      { kind: "formula", title: "فرمول ترکیب زمان‌ها در داستان", text: "While + Past Continuous (was/were + v-ing), Past Simple | Past Simple + after + Past Perfect (had + p.p)" },
      {
        kind: "table", title: "نقش هر زمان در روایت", headers: ["زمان گرامری", "ساختار", "کاربرد در داستان"],
        rows: [
          ["Past Simple", "Subject + V2 (went, saw)", "پیشبرد خط اصلی وقایع داستان"],
          ["Past Continuous", "was / were + V-ing", "توصیف فضای پس‌زمینه هنگام رخ دادن اتفاقی دیگر"],
          ["Past Perfect", "had + Past Participle", "اشاره به عملی که قبل از رویداد دیگر تمام شده است"],
        ],
      },
      {
        kind: "examples", title: "مثال از بافت داستانی",
        items: [
          { en: "While the old man was walking through the park, he found a small key.", fa: "وقتی پیرمرد داشت در پارک قدم می‌زد، کلید کوچکی پیدا کرد." },
          { en: "When they arrived at the station, the train had already left.", fa: "وقتی آن‌ها به ایستگاه رسیدند، قطار قبلاً حرکت کرده بود." },
        ],
      },
    ],
  },
  {
    id: "story-g-2", lesson: 2,
    title: "Direct & Indirect (Reported) Speech in Stories",
    titleFa: "نقل‌قول مستقیم و غیرمستقیم در دیالوگ‌های داستانی",
    summary: "برای بازگویی سخن شخصیت‌های داستان در نقل‌قول غیرمستقیم، زمان فعل یک پله به عقب (گذشته) می‌رود و ضمایر متناسب با گوینده تغییر می‌کنند.",
    blocks: [
      { kind: "formula", title: "قاعدهٔ تغییر زمان (Backshift)", text: "Present Simple → Past Simple | Will → Would | Can → Could | Past Simple → Past Perfect" },
      {
        kind: "examples", title: "تبدیل دیالوگ به گزارش داستانی",
        items: [
          { en: "He said, 'I am looking for my hat.' → He said that he was looking for his hat.", fa: "او گفت: «دنبال کلاهم می‌گردم.» ← او گفت که دنبال کلاهش می‌گردد." },
          { en: "She asked him where he had bought the ticket.", fa: "از او پرسید که بلیت را از کجا خریده است." },
        ],
      },
    ],
  },
  {
    id: "story-g-3", lesson: 3,
    title: "Relative Clauses & Story Connectors",
    titleFa: "جمله‌واره‌های موصولی (who, which, that) و ربط‌دهنده‌های داستان",
    summary: "نویسندگان برای معرفی شخصیت‌ها و اشیاء بدون تکرار جملات کوتاه، از ضمایر موصولی و قیدهای ترتیب زمانی استفاده می‌کنند.",
    blocks: [
      { kind: "formula", title: "الگوی ضمایر موصولی", text: "Person + who/that + Verb | Thing/Place + which/that/where + Clause" },
      {
        kind: "examples", title: "نمونه‌های کاربردی",
        items: [
          { en: "The shopkeeper who sold him the coat smiled politely.", fa: "مغازه‌داری که کت را به او فروخت با ادب لبخند زد." },
          { en: "Suddenly, the door opened and a stranger stepped inside.", fa: "ناگهان در باز شد و غریبه‌ای به داخل قدم گذاشت." },
        ],
      },
    ],
  },
];

export function synthesizeGrammarLessonsForBook(bookId?: BookId | string | null, _chapters?: ChapterMeta[]): GrammarLesson[] {
  return bookId === "collocations" ? COLLOCATION_GRAMMAR_LESSONS : STORY_GRAMMAR_LESSONS;
}

export function resolveBookGrammar(bookId: BookId | string | null | undefined, lessons: GrammarLesson[], chapters?: ChapterMeta[]): { lessons: GrammarLesson[]; isSynthesized: boolean } {
  if (lessons && lessons.length > 0) return { lessons, isSynthesized: false };
  return { lessons: synthesizeGrammarLessonsForBook(bookId, chapters), isSynthesized: true };
}

export function filterGrammarLessons(lessons: GrammarLesson[], lessonFilter?: number, bookId?: BookId | string | null, chapters?: ChapterMeta[]): GrammarLesson[] {
  const resolved = resolveBookGrammar(bookId, lessons, chapters).lessons;
  if (lessonFilter === undefined) return resolved;
  const exact = resolved.filter((g) => g.lesson === lessonFilter);
  if (exact.length > 0) return exact;
  if (resolved.length === 0) return [];
  const picked = resolved[(Math.max(1, lessonFilter) - 1) % resolved.length];
  return [{ ...picked, lesson: lessonFilter }];
}

export function resolveBookVerbs(verbs: IrregularVerb[]): { verbs: IrregularVerb[]; isSynthesized: boolean } {
  if (verbs && verbs.length > 0) return { verbs, isSynthesized: false };
  return { verbs: STANDARD_IRREGULAR_VERBS, isSynthesized: true };
}

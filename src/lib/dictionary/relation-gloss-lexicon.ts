import { cleanHeadword } from "../word-clean";
import { lemmatizeCandidates } from "../word-atlas/resolver";
import type { UniversalDictEntry } from "./types";

/** معادل‌های فارسی کوتاه و دقیق برای مترادف‌ها و متضادهای لایهٔ هسته و WordAtlas */
export const RELATION_GLOSS_FA: Record<string, string> = {
  able: "توانا", accomplish: "به انجام رساندن", accountable: "پاسخ‌گو", accurate: "دقیق",
  adjust: "تنظیم کردن", adolescence: "نوجوانی", aim: "هدف", anticipate: "پیش‌بینی کردن",
  antique: "عتیقه", approve: "تأیید کردن", artificial: "مصنوعی", artificiality: "مصنوعی بودن",
  assess: "ارزیابی کردن", asset: "دارایی ارزشمند", assist: "کمک کردن", "at risk": "در معرض خطر",
  attain: "دست یافتن", autonomous: "خودمختار", ban: "ممنوع کردن", beneficial: "سودمند",
  block: "مسدود کردن", boundary: "مرز", capacity: "ظرفیت", characteristic: "ویژگی",
  charitable: "خیرخواه", clarify: "شفاف‌سازی کردن", comparable: "قابل مقایسه", competent: "شایسته",
  comprehend: "درک کردن", concentrate: "تمرکز کردن", concentration: "تمرکز", concept: "مفهوم",
  concise: "مختصر و مفید", conduct: "انجام دادن", conscious: "آگاه", consequently: "در نتیجه",
  constructive: "سازنده", contemporary: "معاصر", copied: "کپی‌شده", courageous: "شجاع",
  courteous: "مؤدب", cowardly: "بزدل", crucial: "حیاتی", current: "کنونی",
  damaging: "آسیب‌زا", data: "داده", debate: "مناظره", decode: "رمزگشایی کردن",
  delayed: "با تأخیر", dependable: "قابل اعتماد", dependent: "وابسته", detailed: "مفصل",
  detect: "تشخیص دادن", determine: "تعیین کردن", difficulty: "دشواری", direction: "جهت‌گیری",
  disadvantage: "عیب، نقطه ضعف", discourage: "دلسرد کردن", dishonest: "نادرستکار", dispute: "اختلاف نظر",
  distinctive: "متمایز", distrust: "بی‌اعتمادی", diverse: "متنوع", drawback: "نقص، ایراد",
  duty: "وظیفه", "eco-friendly": "دوستدار محیط‌زیست", edition: "ویرایش، نسخه", efficient: "کارآمد",
  effort: "تلاش", emerge: "پدیدار شدن", endanger: "به خطر انداختن", enhance: "ارتقا دادن",
  "even though": "اگرچه", evaluate: "ارزیابی کردن", evident: "آشکار", exclude: "حذف کردن",
  execute: "اجرا کردن", exertion: "کوشش فراوان", extensive: "گسترده", fabric: "پارچه",
  fail: "شکست خوردن", faith: "ایمان، اعتماد", favor: "لطف، جانبداری", fit: "تندرست، مناسب",
  foolishness: "حماقت", forecast: "پیش‌بینی کردن", fortune: "ثروت، بخت", framework: "چارچوب",
  gauge: "سنجیدن", grasp: "درک کردن", guidance: "راهنمایی", harmony: "هماهنگی",
  heed: "توجه کردن", hidden: "پنهان", historic: "تاریخی", hypothesis: "فرضیه",
  impatient: "بی‌حوصله", impolite: "بی‌ادب", impractical: "غیرعملی", improvement: "بهبود",
  inability: "ناتوانی", inactive: "غیرفعال", inattention: "بی‌توجهی", incapable: "ناتوان",
  indecision: "تردید", industry: "صنعت", ineffective: "ناکارآمد", infrequent: "نادر، کم‌تکرار",
  informed: "مطلع", inquisitive: "کنجکاو", insight: "بینش", insignificant: "ناچیز",
  instant: "فوری", insufficient: "ناکافی", investigation: "تحقیق", irresponsible: "بی‌مسئولیت",
  judgment: "قضاوت", jungle: "جنگل انبوه", known: "شناخته‌شده", lasting: "ماندگار",
  latest: "جدیدترین", launch: "راه‌اندازی کردن", lengthy: "طولانی", limited: "محدود",
  lively: "پرجنب‌وجوش", manufacture: "تولید کردن", metropolitan: "کلان‌شهری", mindset: "طرز فکر",
  misunderstand: "بد متوجه شدن", model: "الگو", modernize: "نوسازی کردن", modify: "اصلاح کردن",
  "natural world": "جهان طبیعت", neglect: "غفلت کردن", notable: "قابل توجه", noticeable: "محسوس",
  notify: "اطلاع دادن", objective: "هدف", opening: "فرصت، گشایش", oppose: "مخالفت کردن",
  optimistic: "خوش‌بین", optional: "اختیاری", outcome: "نتیجه", outlook: "چشم‌انداز",
  overlook: "نادیده گرفتن", overseas: "خارج از کشور", permanent: "دائمی", permit: "اجازه دادن",
  portray: "به تصویر کشیدن", poverty: "فقر", precise: "دقیق", precious: "گران‌بها",
  preserve: "حفظ کردن", pressing: "فوری، حیاتی", presume: "فرض کردن", primary: "اصلی",
  procedure: "روند، رویه", proof: "مدرک، اثبات", proper: "مناسب", prospect: "چشم‌انداز",
  protected: "محافظت‌شده", realistic: "واقع‌بینانه", recall: "به یاد آوردن", recognizable: "قابل تشخیص",
  recollection: "خاطره، یادآوری", "refer to": "اشاره کردن به", refresh: "تازه کردن", region: "منطقه",
  regional: "منطقه‌ای", reject: "رد کردن", relaxed: "آرام، بی‌دغدغه", reluctant: "بی‌میل",
  rely: "تکیه کردن", remedy: "درمان، چاره", repeated: "مکرر", required: "ضروری",
  reshape: "بازآفرینی کردن", restrict: "محدود کردن", riches: "ثروت‌ها", rural: "روستایی",
  safeguard: "حفاظت کردن", scarce: "کمیاب", secure: "امن", "self-assured": "بااعتمادبه‌نفس",
  "self-reliant": "متکی به خود", shield: "محافظت کردن", "short-term": "کوتاه‌مدت", sincere: "صادق",
  sort: "نوع، دسته‌بندی", stability: "ثبات", standard: "معیار، استاندارد", steady: "پایدار",
  stingy: "خسیس", succeed: "موفق شدن", sudden: "ناگهانی", sufficient: "کافی",
  surroundings: "محیط پیرامون", sustain: "تداوم بخشیدن", tactic: "راهکار", "take part": "شرکت کردن",
  "take place": "رخ دادن", test: "آزمون", thankful: "سپاسگزار", theme: "مضمون، موضوع",
  theoretical: "نظری", though: "اگرچه", threatened: "در معرض تهدید", tolerant: "بردبار",
  trait: "ویژگی اخلاقی", truthful: "راستگو", unavailable: "دور از دسترس", unaware: "ناآگاه",
  unclear: "نامشخص", uncommon: "غیرمعمول", uncover: "کشف کردن", ungrateful: "ناسپاس",
  unhealthy: "ناسالم", unnecessary: "غیرضروری", unreliable: "غیرقابل اعتماد", unsustainable: "ناپایدار",
  unusual: "غیرعادی", unwilling: "بی‌میل", upgrade: "ارتقا دادن", useless: "بی‌فایده",
  usual: "معمولی", vague: "مبهم", vanish: "ناپدید شدن", variant: "گونه، نسخهٔ دیگر",
  view: "دیدگاه", visualize: "تجسم کردن", vulnerable: "آسیب‌پذیر", waver: "متزلزل شدن",
  wholesome: "سالم و مفید", woodland: "جنگلزار", woods: "جنگل", worldwide: "جهانی",
  worried: "نگران", worsen: "بدتر شدن", worthless: "بی‌ارزش", yearly: "سالانه",
  "young people": "جوانان",
};

function shortGlossOfEntry(entry: UniversalDictEntry | undefined): string {
  const raw = entry?.senses.find((s) => s.meaningFa)?.meaningFa ?? "";
  if (!raw) return "";
  const first = raw.split(/[،,;\/]/)[0]?.trim() ?? raw.trim();
  return first.length > 26 ? `${first.slice(0, 24).trim()}…` : first;
}

/** یافتن معادل فارسی کوتاه برای یک مترادف یا متضاد (از بانک ۱۱ کتاب، واژه‌نامهٔ روابط و ریشه‌یابی) */
export function resolveRelationGloss(word: string, entries?: Map<string, UniversalDictEntry>): string {
  const raw = word.trim().toLowerCase();
  if (!raw) return "";
  const clean = cleanHeadword(raw) || raw;

  const fromBooks = shortGlossOfEntry(entries?.get(clean) ?? entries?.get(raw));
  if (fromBooks) return fromBooks;
  if (RELATION_GLOSS_FA[raw]) return RELATION_GLOSS_FA[raw]!;
  if (RELATION_GLOSS_FA[clean]) return RELATION_GLOSS_FA[clean]!;

  for (const lemma of lemmatizeCandidates(clean)) {
    const lemmaHit = shortGlossOfEntry(entries?.get(lemma)) || RELATION_GLOSS_FA[lemma];
    if (lemmaHit) return lemmaHit;
  }

  const negMatch = /^(?:un|in|im|non|dis)([a-z]{4,})$/.exec(clean);
  if (negMatch) {
    const base = negMatch[1]!;
    const baseGloss = shortGlossOfEntry(entries?.get(base)) || RELATION_GLOSS_FA[base];
    if (baseGloss && !baseGloss.includes(" ") && !baseGloss.startsWith("غیر") && !baseGloss.startsWith("نا")) {
      return `غیر${baseGloss}`;
    }
  }
  return "";
}

function dedupeWords(words: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of words) {
    const trimmed = raw.trim();
    const key = trimmed.toLowerCase();
    if (!trimmed || seen.has(key)) continue;
    seen.add(key);
    out.push(trimmed);
  }
  return out;
}

/** یکتا‌سازی و تکمیل معادل‌های فارسی کوتاه برای مترادف‌ها و متضادهای یک مدخل */
export function populateEntryRelationGlosses(
  entry: UniversalDictEntry,
  entries?: Map<string, UniversalDictEntry>,
): void {
  entry.synonyms = dedupeWords(entry.synonyms);
  entry.antonyms = dedupeWords(entry.antonyms);

  const buildMap = (words: string[], existing?: Record<string, string>) => {
    const map: Record<string, string> = { ...(existing ?? {}) };
    for (const w of words) {
      if (map[w]?.trim()) continue;
      const gloss = resolveRelationGloss(w, entries);
      if (gloss) map[w] = gloss;
    }
    return Object.keys(map).length > 0 ? map : undefined;
  };

  if (entry.synonyms.length > 0) entry.synonymGlosses = buildMap(entry.synonyms, entry.synonymGlosses);
  if (entry.antonyms.length > 0) entry.antonymGlosses = buildMap(entry.antonyms, entry.antonymGlosses);
}

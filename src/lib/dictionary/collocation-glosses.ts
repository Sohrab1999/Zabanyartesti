import { cleanHeadword } from "../word-clean";
import { normalizeFaDisplay } from "./local-aggregator-suggest";
import { resolveRelationGloss } from "./relation-gloss-lexicon";
import type { CollocationItem, UniversalDictEntry } from "./types";

/** معادل‌های فارسی روان برای هم‌آیندهای پرتکرار WordAtlas و کتاب‌های درسی */
export const COLLOCATION_GLOSS_FA: Record<string, string> = {
  "comb your hair": "شانه زدن مو", "a fine-toothed comb": "شانهٔ دندانه‌ریز (بررسی بسیار دقیق)", "comb through": "با دقت زیر و رو کردن",
  "enough time": "وقت کافی", "good enough": "به‌اندازهٔ کافی خوب", "enough to eat": "به‌اندازهٔ کافی برای خوردن",
  "alarm clock": "ساعت زنگ‌دار", "around the clock": "شبانه‌روزی، ۲۴ ساعته", "clock in": "ثبت ساعت ورود به کار", "watch the clock": "مدام به ساعت نگاه کردن",
  "office chair": "صندلی اداری", "committee chair": "رئیس کمیته", "chair a meeting": "اداره کردن جلسه",
  "a brave decision": "تصمیمی شجاعانه", "brave decision": "تصمیم شجاعانه", "brave enough to": "به‌اندازهٔ کافی شجاع برای…", "brave the cold": "در برابر سرما ایستادگی کردن",
  "make a decision": "تصمیم گرفتن", "reach a decision": "به تصمیم رسیدن", "informed decision": "تصمیم آگاهانه", "final decision": "تصمیم نهایی",
  "make an effort": "تلاش کردن", "put effort into": "برای کاری تلاش گذاشتن", "a joint effort": "تلاش مشترک", "joint effort": "تلاش مشترک", "considerable effort": "تلاش چشمگیر",
  "make a mistake": "اشتباه کردن", "by mistake": "به‌اشتباه، سهواً", "learn from mistakes": "از اشتباهات درس گرفتن", "mistake a for b": "چیزی را با چیز دیگری اشتباه گرفتن",
  "pay attention to": "توجه کردن به", "pay attention": "توجه کردن", "attract attention": "جلب توجه کردن", "medical attention": "مراقبت پزشکی", "attention span": "بازهٔ تمرکز",
  "protect the environment": "حفاظت از محیط‌زیست", "protect against disease": "محافظت در برابر بیماری", "protect from harm": "محافظت در برابر آسیب", "protect privacy": "حفظ حریم خصوصی",
  "take a break": "استراحت کوتاه کردن", "take care of": "مراقبت کردن از", "take part in": "شرکت کردن در", "take place": "رخ دادن",
  "take advantage of": "بهره بردن از", "take responsibility": "مسئولیت پذیرفتن", "make progress": "پیشرفت کردن", "make sense": "منطقی و معنی‌دار بودن",
  "make a difference": "تفاوت ایجاد کردن", "make sure": "مطمئن شدن", "make friends": "دوست پیدا کردن", "make money": "پول درآوردن",
  "do homework": "تکلیف انجام دادن", "do research": "تحقیق کردن", "do business": "تجارت کردن", "do your best": "نهایت تلاش خود را کردن",
  "have a look": "نگاهی انداختن", "have a rest": "استراحت کردن", "have fun": "خوش گذراندن", "have an impact": "تأثیر گذاشتن",
  "give advice": "نصیحت کردن", "give a speech": "سخنرانی کردن", "give permission": "اجازه دادن", "keep in touch": "در ارتباط ماندن",
  "keep a promise": "به قول خود عمل کردن", "keep calm": "آرامش خود را حفظ کردن", "keep quiet": "سکوت کردن",
  "save time": "صرفه‌جویی در وقت", "save money": "پس‌انداز کردن", "save energy": "صرفه‌جویی در انرژی", "waste time": "وقت تلف کردن", "spend time": "وقت گذراندن",
  "heavy rain": "باران شدید", "strong wind": "باد شدید", "deep sleep": "خواب عمیق", "fast food": "غذای آماده", "fresh air": "هوای تازه",
  "public transport": "حمل‌ونقل عمومی", "natural resources": "منابع طبیعی", "renewable energy": "انرژی تجدیدپذیر", "climate change": "تغییر اقلیم", "global warming": "گرمایش جهانی",
  "daily routine": "برنامهٔ روزمره", "free time": "اوقات فراغت", "hard work": "کار سخت", "high quality": "کیفیت بالا", "common sense": "عقل سلیم",
  "first aid": "کمک‌های اولیه", "heart attack": "سکتهٔ قلبی", "traffic jam": "ترافیک سنگین", "close friend": "دوست صمیمی", "best friend": "بهترین دوست",
  "good luck": "موفق باشی، خوش‌شانسی", "bad habit": "عادت بد", "healthy diet": "رژیم غذایی سالم", "balanced diet": "رژیم غذایی متعادل", "mental health": "سلامت روان",
  "physical exercise": "ورزش بدنی", "social media": "رسانه‌های اجتماعی", "personal information": "اطلاعات شخصی", "solve a problem": "حل کردن مشکل", "face a challenge": "رویارویی با چالش",
  "achieve a goal": "رسیدن به هدف", "set a goal": "هدف‌گذاری کردن", "gain experience": "کسب تجربه کردن", "ask a question": "سؤال پرسیدن", "answer a question": "پاسخ به سؤال",
  "tell the truth": "راست گفتن", "tell a lie": "دروغ گفتن", "break the law": "قانون‌شکنی کردن", "follow the rules": "پیروی از قوانین", "catch a cold": "سرما خوردن",
  "get ready": "آماده شدن", "get lost": "گم شدن", "get married": "ازدواج کردن", "go abroad": "به خارج سفر کردن", "play a role": "نقش ایفا کردن",
  "raise awareness": "افزایش آگاهی", "express feelings": "ابراز احساسات", "improve skills": "بهبود مهارت‌ها", "foreign language": "زبان خارجی", "mother tongue": "زبان مادری", "native speaker": "گویش‌ور بومی",
};

const PREP_GLOSS: Record<string, string> = {
  in: "در", on: "روی", at: "در", by: "با", for: "برای", from: "از",
  of: "ِ", to: "به", with: "با", without: "بدون", under: "تحت", into: "درون",
};

const LEAD_ARTICLES_RE = /^(?:a|an|the)\s+/i;

function normPhrase(phrase: string): string {
  return phrase.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ").trim();
}

function composeSafeCollocationFa(norm: string, entries?: Map<string, UniversalDictEntry>): string {
  const stripped = norm.replace(LEAD_ARTICLES_RE, "");
  const parts = stripped.split(" ").filter(Boolean);
  if (parts.length < 2 || parts.length > 3) return "";

  if (parts.length === 2) {
    const [w1, w2] = parts as [string, string];
    if (w1 === "enough") {
      const g2 = resolveRelationGloss(w2, entries);
      return g2 ? `${g2} کافی` : "";
    }
    if (w2 === "enough") {
      const g1 = resolveRelationGloss(w1, entries);
      return g1 ? `به‌اندازهٔ کافی ${g1}` : "";
    }
    if (PREP_GLOSS[w1]) {
      const g2 = resolveRelationGloss(w2, entries);
      return g2 ? `${PREP_GLOSS[w1]} ${g2}` : "";
    }
    const g1 = resolveRelationGloss(w1, entries);
    const g2 = resolveRelationGloss(w2, entries);
    if (g1 && g2) return `${g2} (${g1})`;
  }

  if (parts.length === 3) {
    const [w1, w2, w3] = parts as [string, string, string];
    if (w2 === "of" || w2 === "for" || w2 === "in" || w2 === "to" || w2 === "with" || w2 === "from") {
      const g1 = resolveRelationGloss(w1, entries);
      const g3 = resolveRelationGloss(w3, entries);
      if (g1 && g3) return w2 === "of" ? `${g1}ِ ${g3}` : `${g1} ${PREP_GLOSS[w2]} ${g3}`;
    }
    if (w2 === "your" || w2 === "my" || w2 === "his" || w2 === "her" || w2 === "their" || w2 === "the" || w2 === "a" || w2 === "an") {
      const g1 = resolveRelationGloss(w1, entries);
      const g3 = resolveRelationGloss(w3, entries);
      if (g1 && g3) return `${g3} — ${g1}`;
    }
  }
  return "";
}

/** یافتن یا ساخت معادل فارسی برای هم‌آیندهای WordAtlas و کتاب‌ها */
export function resolveCollocationMeaningFa(phrase: string, entries?: Map<string, UniversalDictEntry>): string {
  const norm = normPhrase(phrase);
  if (!norm) return "";
  const noArt = norm.replace(LEAD_ARTICLES_RE, "");

  if (COLLOCATION_GLOSS_FA[norm]) return normalizeFaDisplay(COLLOCATION_GLOSS_FA[norm]!);
  if (COLLOCATION_GLOSS_FA[noArt]) return normalizeFaDisplay(COLLOCATION_GLOSS_FA[noArt]!);

  const hit = entries?.get(cleanHeadword(norm) || norm) ?? entries?.get(cleanHeadword(noArt) || noArt);
  const bookFa = hit?.senses.find((s) => s.meaningFa)?.meaningFa;
  if (bookFa) return normalizeFaDisplay(bookFa);

  const composed = composeSafeCollocationFa(norm, entries);
  return composed ? normalizeFaDisplay(composed) : "";
}

/** یکتاسازی و دوزبانه‌سازی هم‌آیندهای یک مدخل (از جمله هم‌آیندهای دریافتی از WordAtlas) */
export function enrichEntryCollocations(
  entry: UniversalDictEntry,
  entries?: Map<string, UniversalDictEntry>,
): void {
  if (!entry.collocations.length) return;
  const seen = new Set<string>();
  const out: CollocationItem[] = [];
  for (const col of entry.collocations) {
    const phrase = col.phrase.trim();
    const key = normPhrase(phrase);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const meaningFa = col.meaningFa?.trim()
      ? normalizeFaDisplay(col.meaningFa)
      : resolveCollocationMeaningFa(phrase, entries) || undefined;
    out.push(meaningFa ? { phrase, meaningFa } : { phrase });
  }
  entry.collocations = out;
}

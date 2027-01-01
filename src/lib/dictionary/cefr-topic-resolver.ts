import { resolveWordAtlasMedia } from "../word-atlas/resolver";
import { cleanHeadword } from "../word-clean";
import type { CefrLevel, UniversalDictEntry } from "./types";

const CEFR_RANK: Record<CefrLevel, number> = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };

/** نگاشت استاندارد سطح CEFR هر کتاب برای مدخل‌هایی که در WordAtlas سطح ثبت‌شده ندارند */
export const BOOK_DEFAULT_CEFR: Record<string, CefrLevel> = {
  "grade-7": "A1",
  "grade-8": "A1",
  "hill-intro": "A1",
  "grade-9": "A2",
  "vision-one": "A2",
  "hill-elem": "A2",
  "grade-11": "B1",
  "grade-12": "B1",
  "hill-inter": "B1",
  collocations: "B1",
  "hill-adv": "B2",
};

const BOOK_DEFAULT_TOPIC_FA: Record<string, string> = {
  "grade-7": "مکالمه و زندگی روزمره",
  "grade-8": "زندگی روزمره و مدرسه",
  "grade-9": "جامعه و مهارت‌های روزمره",
  "vision-one": "واژگان پایهٔ دهم",
  "grade-11": "واژگان پایهٔ یازدهم",
  "grade-12": "واژگان پایهٔ دوازدهم",
  collocations: "هم‌آیندها و مکالمهٔ طبیعی",
  "hill-intro": "داستان و مطالعهٔ آزاد",
  "hill-elem": "داستان و مطالعهٔ آزاد",
  "hill-inter": "داستان و مطالعهٔ آزاد",
  "hill-adv": "داستان و مطالعهٔ پیشرفته",
};

const LESSON_TOPICS_FA: Record<string, Record<string, string>> = {
  "vision-one": {
    "درس ۱": "طبیعت و محیط‌زیست",
    "درس ۲": "علوم و شگفتی‌های آفرینش",
    "درس ۳": "ارزش علم و دانش",
    "درس ۴": "سفر و گردشگری",
  },
  "grade-11": {
    "درس ۱": "زبان و ارتباطات",
    "درس ۲": "سبک زندگی سالم",
    "درس ۳": "هنر و فرهنگ",
  },
  "grade-12": {
    "درس ۱": "ارزش‌ها و احترام",
    "درس ۲": "آموزش و یادگیری",
    "درس ۳": "انرژی و فناوری",
  },
  "grade-7": {
    "درس ۱": "معرفی و احوال‌پرسی",
    "درس ۲": "کلاس و مدرسه",
    "درس ۳": "سن و تاریخ",
    "درس ۴": "خانواده",
    "درس ۵": "ظاهر و پوشاک",
    "درس ۶": "خانه و اتاق‌ها",
    "درس ۷": "نشانی و مکان‌ها",
    "درس ۸": "غذا و نوشیدنی",
  },
  "grade-8": {
    "درس ۱": "ملیت و کشورها",
    "درس ۲": "برنامهٔ هفتگی",
    "درس ۳": "توانایی‌ها",
    "درس ۴": "سلامت و پزشکی",
    "درس ۵": "شهر و مکان‌ها",
    "درس ۶": "روستا و طبیعت",
    "درس ۷": "سرگرمی‌ها",
  },
  "grade-9": {
    "درس ۱": "شخصیت و اخلاق",
    "درس ۲": "سفر و گردشگری",
    "درس ۳": "جشن‌ها و آیین‌ها",
    "درس ۴": "خدمات و مشاغل",
    "درس ۵": "رسانه و ارتباطات",
    "درس ۶": "سلامت و حوادث",
  },
};

/** تعیین سطح CEFR یک واژه در کتاب فعال (ابتدا WordAtlas، سپس سطح استاندارد کتاب) */
export function resolveWordCefr(rawWord: string, bookId?: string): CefrLevel | undefined {
  const key = (cleanHeadword(rawWord) || rawWord).toLowerCase();
  const atlasCefr = key ? resolveWordAtlasMedia(key, { allowKeywordFallback: false })?.cefr : undefined;
  if (atlasCefr) return atlasCefr;
  return bookId ? BOOK_DEFAULT_CEFR[bookId] : undefined;
}

/** استنتاج سطح CEFR برای یک مدخل جامع بر اساس زودترین کتابی که واژه در آن معرفی شده است */
export function inferEntryCefr(entry: UniversalDictEntry): CefrLevel {
  if (entry.cefr) return entry.cefr;
  let best: CefrLevel | undefined;
  for (const occ of entry.bookOccurrences) {
    const lvl = BOOK_DEFAULT_CEFR[occ.bookId];
    if (!lvl) continue;
    if (!best || CEFR_RANK[lvl] < CEFR_RANK[best]) best = lvl;
  }
  return best ?? "B1";
}

/** استنتاج موضوع فارسی برای یک مدخل جامع از عنوان درس یا کتاب */
export function inferEntryTopicFa(entry: UniversalDictEntry): string | undefined {
  if (entry.topic?.trim()) return entry.topic.trim();
  for (const occ of entry.bookOccurrences) {
    const byLesson = LESSON_TOPICS_FA[occ.bookId]?.[occ.lessonLabel];
    if (byLesson) return byLesson;
  }
  for (const occ of entry.bookOccurrences) {
    const byBook = BOOK_DEFAULT_TOPIC_FA[occ.bookId];
    if (byBook) return byBook;
  }
  return "واژگان عمومی";
}

/** تکمیل خودکار سطح CEFR و موضوع برای مدخل‌هایی که از اطلس دریافت نکرده‌اند */
export function applyCefrAndTopicFallback(entry: UniversalDictEntry): void {
  if (!entry.cefr) entry.cefr = inferEntryCefr(entry);
  if (!entry.topic) entry.topic = inferEntryTopicFa(entry);
}

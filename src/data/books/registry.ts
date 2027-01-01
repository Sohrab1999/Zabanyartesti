// رجیستری مرکزی کتابخانه — فهرست همه جزوه‌ها + بارگذاری تنبل (dynamic import) کتاب فعال.
import type { BookId, BookData, BookMeta } from "./types";

export const BOOKS: BookMeta[] = [
  { id: "vision-one", title: "ویژن وان", gradeLabel: "پایه دهم", author: "", tagline: "کتاب جامع — واژگان، گرامر، ۵۳۰ تست، ریدینگ و مکالمه", color: "emerald", emoji: "📗", available: true },
  {
    id: "grade-7",
    title: "زبان انگلیسی هفتم",
    gradeLabel: "پایه هفتم",
    author: "",
    tagline: "کتاب کامل Prospect 1 — ۸ درس، واژگان، درسنامه، مکالمه و تست امتحانی",
    color: "amber",
    emoji: "📙",
    available: true,
  },
  {
    id: "grade-8",
    title: "زبان انگلیسی هشتم",
    gradeLabel: "پایه هشتم",
    author: "",
    tagline: "کتاب کامل Prospect 2 — ۷ درس، واژگان، درسنامه، مکالمه و تست امتحانی",
    color: "teal",
    emoji: "📘",
    available: true,
  },
  {
    id: "grade-9",
    title: "زبان انگلیسی نهم",
    gradeLabel: "پایه نهم",
    author: "",
    tagline: "کتاب کامل — ۶ درس، واژگان، درسنامه، تست امتحانی و مرور جامع",
    color: "violet",
    emoji: "📕",
    available: true,
  },
  {
    id: "grade-11",
    title: "زبان انگلیسی یازدهم",
    gradeLabel: "پایه یازدهم",
    author: "",
    tagline: "کتاب جامع Vision Two — ۳ درس، واژگان، درسنامه، مکالمه و بانک تست",
    color: "orange",
    emoji: "📒",
    available: true,
  },
  {
    id: "grade-12",
    title: "زبان انگلیسی دوازدهم",
    gradeLabel: "پایه دوازدهم",
    author: "",
    tagline: "کتاب جامع Vision Three — ۳ درس، واژگان، درسنامه، تست امتحان نهایی و ضمیمه",
    color: "rose",
    emoji: "📓",
    available: true,
  },
  {
    id: "collocations",
    title: "۱۰۰۰ کالوکیشن کاربردی",
    gradeLabel: "Collocations — مکالمه طبیعی",
    author: "",
    tagline: "۵۰ درس کالوکیشن با متن دو زبانه، روخوانی و ۳۳۶ تست چهارگزینه‌ای از خود کتاب",
    color: "teal",
    emoji: "💬",
    available: true,
  },
  {
    id: "hill-intro",
    title: "Introductory Steps",
    gradeLabel: "مقدماتی — ۷۵۰ واژه",
    author: "",
    tagline: "۲۷ داستان کوتاه طنز با متن دو زبانه، واژگان هر داستان و آزمون درست/غلط از خود کتاب",
    color: "amber",
    emoji: "🐣",
    available: true,
  },
  {
    id: "hill-elem",
    title: "Elementary Steps",
    gradeLabel: "مبتدی — ۱۰۰۰ واژه",
    author: "",
    tagline: "۲۷ داستان کوتاه با متن دو زبانه، واژگان هر داستان و آزمون درست/غلط از خود کتاب",
    color: "teal",
    emoji: "🐥",
    available: true,
  },
  {
    id: "hill-inter",
    title: "Intermediate Steps",
    gradeLabel: "متوسط — ۱۵۰۰ واژه",
    author: "",
    tagline: "۳۰ داستان بلندتر با متن دو زبانه، واژگان هر داستان و آزمون درست/غلط از خود کتاب",
    color: "violet",
    emoji: "🐦",
    available: true,
  },
  {
    id: "hill-adv",
    title: "Advanced Steps",
    gradeLabel: "پیشرفته — ۲۰۷۵ واژه",
    author: "",
    tagline: "۳۰ داستان سطح بالا با متن دو زبانه، واژگان هر داستان و آزمون درست/غلط از خود کتاب",
    color: "rose",
    emoji: "🦅",
    available: true,
  },
];

// ─── بارگذارهای تنبل هر جزوه — هر جزوه یک chunk مستقل ───

const LOADERS: Record<BookId, () => Promise<BookData | null>> = {
  "vision-one": () => import("../vision-one").then((m) => m.VISION_ONE_BOOK),
  "grade-7": () => import("../grade-7").then((m) => m.GRADE_SEVEN_BOOK),
  "grade-8": () => import("../grade-8").then((m) => m.GRADE_EIGHT_BOOK),
  "grade-9": () => import("../grade-9").then((m) => m.GRADE_NINE_BOOK),
  "grade-11": () => import("../grade-11").then((m) => m.GRADE_ELEVEN_BOOK),
  "grade-12": () => import("../grade-12").then((m) => m.GRADE_TWELVE_BOOK),
  collocations: () => import("../collocations").then((m) => m.COLLOCATIONS_BOOK),
  // کتاب‌های داستانی Steps to Understanding — نسخهٔ متنی استخراج‌شده از اسکن PDF
  "hill-intro": () => import("../hill-intro").then((m) => m.HILL_INTRO_BOOK),
  "hill-elem": () => import("../hill-elem").then((m) => m.HILL_ELEMENTARY_BOOK),
  "hill-inter": () => import("../hill-inter").then((m) => m.HILL_INTERMEDIATE_BOOK),
  "hill-adv": () => import("../hill-adv").then((m) => m.HILL_ADVANCED_BOOK),
};

import { enrichBookData } from "@/lib/vocab-enricher";
import { ensureWordAtlasIndex } from "@/lib/word-atlas/resolver";

const rawBookCache = new Map<BookId, BookData>();
const enrichedCache = new Map<BookId, BookData>();
const ATLAS_WAIT_MS = 1500;

export function resetBookEnrichedCache(): void {
  enrichedCache.clear();
  rawBookCache.clear();
}

export function getBookMeta(id: BookId): BookMeta | undefined {
  return BOOKS.find((b) => b.id === id);
}

/** بارگذاری سریع دادهٔ خام کتاب بدون غنی‌سازی سنگین (مناسب ایندکس سبک دیکشنری و پیشنهاددهندهٔ سریع) */
export async function loadRawBookData(id: BookId): Promise<BookData | null> {
  const hit = rawBookCache.get(id);
  if (hit) return hit;
  try {
    const raw = await LOADERS[id]();
    if (raw) rawBookCache.set(id, raw);
    return raw;
  } catch {
    return null;
  }
}

/** همه واژه‌های همه جزوه‌ها — همراه با غنی‌سازی خودکار آوانگاری، مثال، گرامر و افعال بی‌قاعده */
export async function loadBookData(id: BookId): Promise<BookData | null> {
  const cached = enrichedCache.get(id);
  if (cached) return cached;
  try {
    const atlasReady = Promise.race([
      ensureWordAtlasIndex().catch(() => undefined),
      new Promise<void>((r) => setTimeout(r, ATLAS_WAIT_MS)),
    ]);
    let raw: BookData | null = null;
    try {
      [raw] = await Promise.all([LOADERS[id](), atlasReady]);
    } catch {
      await new Promise((r) => setTimeout(r, 250));
      [raw] = await Promise.all([LOADERS[id](), atlasReady]);
    }
    if (!raw) return null;
    const enriched = enrichBookData(id, raw);
    enrichedCache.set(id, enriched);
    return enriched;
  } catch (err) {
    console.error(`registry: خطا در بارگذاری کتاب ${id}`, err);
    if (typeof window !== "undefined") {
      try {
        if (!sessionStorage.getItem("visionone:book-chunk-reload")) {
          sessionStorage.setItem("visionone:book-chunk-reload", "1");
          window.location.reload();
        }
      } catch { /* noop */ }
    }
    return null;
  }
}

export const DEFAULT_BOOK_ID: BookId = "vision-one";

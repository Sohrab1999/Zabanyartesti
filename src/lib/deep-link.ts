"use client";

/**
 * deep-link — لینک اشتراک درس و استودیوها (فاز ۱۲ + ارتقای سازنده لینک)
 *
 * فرمت لینک: /?book=<bookId>&lesson=<n>&view=<NavView>
 *   - هر سه پارامتر اختیاری‌اند؛ «فقط book» هم کافی است (سوییچ جزوه)
 *   - book: باید عضو BOOKS و available باشد
 *   - lesson: عدد ۱..۳۰ (سقف امن)
 *   - view: باید عضو union بومی NavView باشد
 */

import type { BookId } from "@/data/books/types";
import { BOOKS, getBookMeta } from "@/data/books/registry";
import type { NavView } from "./nav-store";
import { faNum } from "./utils";
import { toEnDigits } from "./class-store";

export interface DeepLink {
  book?: BookId;
  lesson?: number;
  view?: NavView;
  duel?: string;
  challenge?: string;
  classCode?: string;
}

/** فهرست runtime نماهای مجاز — هم‌راستا با union بومی NavView در nav-store */
export const NAV_VIEWS: readonly NavView[] = [
  "shelf", "home", "contents", "chapter", "vocab", "grammar", "quiz", "games",
  "rewards", "texts", "dict", "verbs", "flashcards", "review", "notebook",
  "stats", "tutor", "compare", "speaking", "class",
];

const VIEW_LABELS_FA: Record<NavView, string> = {
  shelf: "قفسه کتاب‌ها",
  home: "جلد کتاب",
  contents: "فهرست فصل‌ها",
  chapter: "درسنامه فصل",
  vocab: "واژگان",
  grammar: "گرامر",
  quiz: "آزمون",
  games: "بازی‌ها",
  rewards: "جایزه‌ها",
  texts: "متن‌ها و مکالمه",
  dict: "دیکشنری",
  verbs: "افعال بی‌قاعده",
  flashcards: "فلش‌کارت",
  review: "مرور امروز",
  notebook: "دفتر خطاها",
  stats: "آمار و کارنامه",
  tutor: "دستیار هوشمند",
  compare: "مقایسه پایه‌ها",
  speaking: "گفتار و تلفظ",
  class: "کلاس مجازی",
};

/** سقف امن شماره درس در لینک (هم‌تراز با کتاب‌های تا ۵۰ درس مانند کالوکیشن‌ها) */
export const MAX_LESSON = 60;

function normalizeClassCode(raw: string | null | undefined): string | undefined {
  const digits = toEnDigits((raw ?? "").trim());
  return /^[0-9]{6}$/.test(digits) ? digits : undefined;
}

/** تجزیه و اعتبارسنجی سخت query رشتهٔ لینک عمیق — همیشه آبجکت سالم برمی‌گرداند */
export function parseDeepLink(search: string): DeepLink {
  if (typeof search !== "string" || search.length === 0 || search.length > 500) return {};
  try {
    const qs = search.startsWith("?") ? search.slice(1) : search;
    if (!qs) return {};
    const params = new URLSearchParams(qs);
    const out: DeepLink = {};

    const book = params.get("book");
    if (book && BOOKS.some((b) => b.id === book && b.available)) {
      out.book = book as BookId;
    }

    const lesson = params.get("lesson");
    if (lesson !== null && /^[0-9]{1,2}$/.test(lesson)) {
      const n = Number(lesson);
      if (n >= 1 && n <= MAX_LESSON) out.lesson = n;
    }

    const view = params.get("view");
    if (view && (NAV_VIEWS as readonly string[]).includes(view)) {
      out.view = view as NavView;
    }

    const duelRaw = params.get("duel")?.trim() ?? "";
    if (/^[0-9]{4}$/.test(duelRaw)) out.duel = duelRaw;

    const challengeRaw = params.get("challenge")?.trim().toUpperCase() ?? "";
    if (/^[A-Z0-9]{4,12}$/.test(challengeRaw)) out.challenge = challengeRaw;

    const classCode = normalizeClassCode(params.get("class"));
    if (classCode) out.classCode = classCode;

    return out;
  } catch {
    return {};
  }
}

/** تولید URL استاندارد و معتبر برای اشتراک‌گذاری کتاب، درس، کلاس یا استودیوی مشخص */
export function buildDeepLinkUrl(baseOrigin: string, link: DeepLink): string {
  const cleanOrigin = (baseOrigin || "").replace(/\/+$/, "");
  const params = new URLSearchParams();

  if (link.book && BOOKS.some((b) => b.id === link.book && b.available)) {
    params.set("book", link.book);
  }
  if (typeof link.lesson === "number" && Number.isInteger(link.lesson) && link.lesson >= 1 && link.lesson <= MAX_LESSON) {
    params.set("lesson", String(link.lesson));
  }
  if (link.view && (NAV_VIEWS as readonly string[]).includes(link.view)) {
    params.set("view", link.view);
  }
  if (link.duel && /^[0-9]{4}$/.test(link.duel)) {
    params.set("duel", link.duel);
  }
  if (link.challenge && /^[A-Z0-9]{4,12}$/i.test(link.challenge.trim())) {
    params.set("challenge", link.challenge.trim().toUpperCase());
  }
  const cleanClass = normalizeClassCode(link.classCode);
  if (cleanClass) {
    params.set("class", cleanClass);
  }

  const query = params.toString();
  if (!query) return cleanOrigin || "/";
  return `${cleanOrigin}/?${query}`;
}

/** تولید متن کوتاه و خوانای فارسی برای نمایش در Toast خوش‌آمدگویی ورود با لینک عمیق */
export function describeDeepLinkTarget(link: DeepLink): string {
  const parts: string[] = [];
  if (link.book) {
    const meta = getBookMeta(link.book);
    if (meta) parts.push(`${meta.title} (${meta.gradeLabel})`);
  }
  if (typeof link.lesson === "number") {
    parts.push(`درس ${faNum(link.lesson)}`);
  }
  if (link.duel) {
    parts.push("دعوت دوئل آنلاین");
  } else if (link.challenge) {
    parts.push("چالش نوبتی دوئل");
  } else if (link.classCode) {
    parts.push(`عضویت در کلاس ${faNum(link.classCode)}`);
  } else if (link.view && !(link.lesson && link.view === "chapter")) {
    parts.push(VIEW_LABELS_FA[link.view]);
  }
  return parts.length > 0 ? parts.join(" · ") : "صفحه هدف";
}

// ─── پرچم «لینک عمیق در جریان است» — مصرف‌کننده: WhatsNewDialog ───

let linkUsed = false;

/** فقط DeepLinkGate صدا می‌زند (وقتی پارامتر معتبری در URL بود) */
export function markDeepLinkUsed(): void {
  linkUsed = true;
}

/** آیا این بارگذاری با لینک عمیق آمده؟ (برای عقب انداختن دیالوگ خودکار) */
export function wasDeepLinkUsed(): boolean {
  return linkUsed;
}

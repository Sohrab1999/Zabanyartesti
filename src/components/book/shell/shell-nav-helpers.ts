import type { BookId, BookMeta } from "@/data/books/types";
import { NAV, UNGRADED_BOOK_IDS, type NavItem, type ViewId } from "./nav-config";

/** ۵ تب اصلی نوار پایین موبایل */
export const PRIMARY_MOBILE_TAB_IDS: ReadonlySet<ViewId> = new Set<ViewId>([
  "home",
  "contents",
  "vocab",
  "quiz",
  "games",
]);

/** کلید ذخیره‌سازی تاریخچه استودیوهای فرعی اخیر در localStorage */
export const RECENT_VIEWS_STORAGE_KEY = "visionone:recent-secondary-views";

export interface NavBadgesResult {
  /** نگاشت شناسه تب به عدد نشانگر زنده (مثلاً review و notebook) */
  byView: Partial<Record<ViewId, number>>;
  /** مجموع نشانگرهای تب‌های فرعی (برای نمایش روی دکمه «بیشتر» موبایل) */
  totalSecondaryBadgeCount: number;
}

/**
 * محاسبه نشانگرهای عددی زنده برای آیتم‌های ناوبری
 * - review: تعداد کارت‌های سررسیدشده در سیستم مرور هوشمند (SRS)
 * - notebook: تعداد خطاهای ثبت‌شده در دفتر خطاها
 */
export function computeNavBadges(dueSrsCount: number, mistakeCount: number): NavBadgesResult {
  const due = Math.max(0, Math.floor(Number.isFinite(dueSrsCount) ? dueSrsCount : 0));
  const mistakes = Math.max(0, Math.floor(Number.isFinite(mistakeCount) ? mistakeCount : 0));

  const byView: Partial<Record<ViewId, number>> = {};
  if (due > 0) byView.review = due;
  if (mistakes > 0) byView.notebook = mistakes;

  return {
    byView,
    totalSecondaryBadgeCount: due + mistakes,
  };
}

export interface GroupedSwitcherBooks {
  schoolBooks: BookMeta[];
  supplementaryBooks: BookMeta[];
}

/**
 * تفکیک ۱۱ کتاب در منوی سوییچر هدر به دو گروه معنایی:
 * ۱. کتاب‌های درسی (پایه ۷ تا ۱۲)
 * ۲. مجموعه‌های تکمیلی و واژگان (Oxford Word Skills & Collocations)
 */
export function groupBooksForSwitcher(books: readonly BookMeta[]): GroupedSwitcherBooks {
  const schoolBooks: BookMeta[] = [];
  const supplementaryBooks: BookMeta[] = [];

  for (const book of books) {
    if (UNGRADED_BOOK_IDS.has(book.id as BookId)) {
      supplementaryBooks.push(book);
    } else {
      schoolBooks.push(book);
    }
  }

  return { schoolBooks, supplementaryBooks };
}

/** بررسی اینکه آیا یک نما جزو استودیوهای فرعی (خارج از ۵ تب اصلی موبایل و قفسه) است */
export function isSecondaryStudioView(view: ViewId): boolean {
  if (view === "shelf" || view === "chapter") return false;
  return !PRIMARY_MOBILE_TAB_IDS.has(view);
}

/**
 * ثبت یک استودیوی فرعی در ابتدای لیست تاریخچه اخیر (حداکثر maxItems مورد یکتا)
 */
export function recordRecentView(
  currentList: readonly ViewId[],
  nextView: ViewId,
  maxItems = 3,
): ViewId[] {
  const limit = Math.max(1, maxItems);
  const cleaned = currentList.filter((v) => isSecondaryStudioView(v));
  if (!isSecondaryStudioView(nextView)) {
    return cleaned.slice(0, limit);
  }
  const deduped = [nextView, ...cleaned.filter((v) => v !== nextView)];
  return deduped.slice(0, limit);
}

/**
 * تبدیل شناسه‌های تاریخچه اخیر به آیتم‌های ناوبری کامل و پشتیبانی‌شده برای کتاب فعلی
 */
export function getRecentSecondaryViews(
  recentIds: readonly ViewId[],
  availableTabs: readonly NavItem[] = NAV,
): NavItem[] {
  const byId = new Map(availableTabs.map((item) => [item.id, item]));
  const result: NavItem[] = [];
  for (const id of recentIds) {
    if (!isSecondaryStudioView(id)) continue;
    const found = byId.get(id);
    if (found && !result.some((r) => r.id === found.id)) {
      result.push(found);
    }
  }
  return result;
}

export type InstallPlatform = "ios" | "android" | "desktop";

export interface DetectedPlatformInfo {
  platform: InstallPlatform;
  isInAppBrowser: boolean;
  defaultTab: "android" | "ios";
}

/**
 * تشخیص هوشمند پلتفرم کاربر و مرورگرهای درون‌برنامه‌ای (تلگرام، اینستاگرام و ...)
 * برای انتخاب خودکار تب راهنمای نصب PWA
 */
export function detectInstallPlatform(userAgent = ""): DetectedPlatformInfo {
  const ua = userAgent || "";
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  const isInAppBrowser = /Instagram|FBAN|FBAV|Telegram|Line|WhatsApp|Twitter|MicroMessenger/i.test(ua);

  const platform: InstallPlatform = isIOS ? "ios" : isAndroid ? "android" : "desktop";
  const defaultTab: "android" | "ios" = isIOS ? "ios" : "android";

  return {
    platform,
    isInAppBrowser,
    defaultTab,
  };
}

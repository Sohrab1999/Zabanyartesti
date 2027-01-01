import type React from "react";
import {
  Home,
  BookOpen,
  GraduationCap,
  ClipboardList,
  FileText,
  Library,
  Repeat,
  Bot,
  ListOrdered,
  Layers,
  BarChart3,
  GitCompareArrows,
  Brain,
  Gamepad2,
  Trophy,
  Mic,
  School,
  NotebookText,
} from "lucide-react";
import type { BookId } from "@/data/books/types";

export type ViewId =
  | "shelf"
  | "home"
  | "contents"
  | "chapter"
  | "vocab"
  | "grammar"
  | "quiz"
  | "games"
  | "rewards"
  | "texts"
  | "dict"
  | "verbs"
  | "flashcards"
  | "review"
  | "stats"
  | "tutor"
  | "compare"
  | "speaking"
  | "class"
  | "notebook";

export type NavGroupId =
  | "learning-path"
  | "vocab-review"
  | "practice-games"
  | "ai-speaking"
  | "class-progress";

export interface NavItem {
  id: ViewId;
  label: string;
  icon: React.ComponentType<{ size?: number | string; className?: string }>;
  group: NavGroupId;
}

export interface NavGroupMeta {
  id: NavGroupId;
  title: string;
  itemIds: ViewId[];
}

/** فهرست ناوبری سراسری — ۱۸ مقصد در ۵ گروه معنایی */
export const NAV: NavItem[] = [
  { id: "home", label: "جلد", icon: Home, group: "learning-path" },
  { id: "contents", label: "فهرست", icon: ListOrdered, group: "learning-path" },
  { id: "vocab", label: "واژگان", icon: BookOpen, group: "vocab-review" },
  { id: "flashcards", label: "تمرین", icon: Layers, group: "vocab-review" },
  { id: "review", label: "مرور امروز", icon: Brain, group: "vocab-review" },
  { id: "notebook", label: "دفتر خطاها", icon: NotebookText, group: "vocab-review" },
  { id: "grammar", label: "گرامر", icon: GraduationCap, group: "practice-games" },
  { id: "quiz", label: "آزمون", icon: ClipboardList, group: "practice-games" },
  { id: "games", label: "بازی‌ها", icon: Gamepad2, group: "practice-games" },
  { id: "rewards", label: "جایزه‌ها", icon: Trophy, group: "class-progress" },
  { id: "stats", label: "آمار", icon: BarChart3, group: "class-progress" },
  { id: "compare", label: "مقایسه", icon: GitCompareArrows, group: "class-progress" },
  { id: "texts", label: "متن‌ها", icon: FileText, group: "learning-path" },
  { id: "speaking", label: "گفتار", icon: Mic, group: "ai-speaking" },
  { id: "class", label: "کلاس", icon: School, group: "class-progress" },
  { id: "dict", label: "دیکشنری", icon: Library, group: "vocab-review" },
  { id: "verbs", label: "افعال بی‌قاعده", icon: Repeat, group: "practice-games" },
  { id: "tutor", label: "دستیار", icon: Bot, group: "ai-speaking" },
];

/** دسته‌بندی ۵گانهٔ موضوعی برای کاهش بار شناختی در سایدبار و هدر */
export const NAV_GROUPS: NavGroupMeta[] = [
  { id: "learning-path", title: "مسیر یادگیری", itemIds: ["home", "contents", "texts"] },
  { id: "vocab-review", title: "واژگان و مرور", itemIds: ["vocab", "flashcards", "review", "notebook", "dict"] },
  { id: "practice-games", title: "تمرین و بازی", itemIds: ["grammar", "verbs", "quiz", "games"] },
  { id: "ai-speaking", title: "هوش مصنوعی و مکالمه", itemIds: ["speaking", "tutor"] },
  { id: "class-progress", title: "کلاس و کارنامه", itemIds: ["class", "rewards", "stats", "compare"] },
];

/** ترتیب ناوبری برای میان‌برهای Alt+1..9 */
export const NAV_SHORTCUT: ViewId[] = [
  "home",
  "contents",
  "vocab",
  "flashcards",
  "review",
  "notebook",
  "grammar",
  "quiz",
  "games",
];

/** کتاب‌های فاقد درسنامهٔ گرامر و جدول افعال بی‌قاعده */
export const UNGRADED_BOOK_IDS = new Set<BookId>([
  "collocations",
  "hill-intro",
  "hill-elem",
  "hill-inter",
  "hill-adv",
]);

export interface BookContentCapabilities {
  grammarLessons?: number;
  verbs?: number;
}

/** بررسی پشتیبانی تب برای کتاب فعال (در فاز ۶ تمام ۱۸ تب برای هر ۱۱ کتاب فعال و دارای محتوا هستند) */
export function isTabSupportedForBook(
  tabId: ViewId,
  _bookId?: BookId | string | null,
  stats?: BookContentCapabilities | null,
): boolean {
  if (tabId === "grammar") {
    if (stats && typeof stats.grammarLessons === "number") {
      return stats.grammarLessons > 0;
    }
    return true;
  }
  if (tabId === "verbs") {
    if (stats && typeof stats.verbs === "number") {
      return stats.verbs > 0;
    }
    return true;
  }
  return true;
}

/** دریافت لیست تب‌های فعال و دارای محتوا برای کتاب انتخاب‌شده */
export function getBookAvailableTabs(
  bookId?: BookId | string | null,
  stats?: BookContentCapabilities | null,
): NavItem[] {
  return NAV.filter((item) => isTabSupportedForBook(item.id, bookId, stats));
}

/** دریافت گروه‌های ۵گانه به همراه وضعیت فعال بودن هر آیتم برای کتاب فعلی */
export function getGroupedBookNav(
  bookId?: BookId | string | null,
  stats?: BookContentCapabilities | null,
): Array<{
  id: NavGroupId;
  title: string;
  items: Array<NavItem & { supported: boolean; shortcutIndex: number }>;
}> {
  const byId = new Map(NAV.map((item) => [item.id, item]));
  return NAV_GROUPS.map((group) => ({
    id: group.id,
    title: group.title,
    items: group.itemIds
      .map((id) => byId.get(id))
      .filter((item): item is NavItem => Boolean(item))
      .map((item) => ({
        ...item,
        supported: isTabSupportedForBook(item.id, bookId, stats),
        shortcutIndex: NAV_SHORTCUT.indexOf(item.id),
      })),
  }));
}

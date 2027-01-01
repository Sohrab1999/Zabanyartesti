import { BOOKS } from "@/data/books/registry";
import type { BookId } from "@/data/books/types";
import { MAX_LESSON, NAV_VIEWS } from "@/lib/deep-link";
import type { ViewId } from "./nav-config";

/** پارامترهای دیپ‌لینک خارجی که هنگام همگام‌سازی URL پوسته باید حفظ شوند */
export const PRESERVED_DEEP_LINK_PARAMS = ["duel", "challenge", "class"] as const;

const VALID_VIEW_SET: ReadonlySet<string> = new Set<string>(NAV_VIEWS);

export interface ShellUrlState {
  book?: BookId;
  view?: ViewId;
  lesson?: number;
  hasExternalDeepLink: boolean;
}

export interface ShellHistoryPayload {
  __shellNav: true;
  bookId: BookId | null;
  view: ViewId;
  chapterId?: number;
}

export const isValidViewId = (value: string | null | undefined): value is ViewId =>
  typeof value === "string" && VALID_VIEW_SET.has(value);

export const isAvailableBookId = (value: string | null | undefined): value is BookId =>
  typeof value === "string" && BOOKS.some((b) => b.id === value && b.available);

export const isShellManagedHistoryState = (state: unknown): state is ShellHistoryPayload =>
  typeof state === "object" && state !== null && (state as Record<string, unknown>).__shellNav === true;

/** پارس خالص و ایمن query string به وضعیت ناوبری پوسته */
export function parseShellUrlState(search: string): ShellUrlState {
  if (typeof search !== "string" || search.length === 0 || search.length > 500) {
    return { hasExternalDeepLink: false };
  }
  try {
    const qs = search.startsWith("?") ? search.slice(1) : search;
    if (!qs) return { hasExternalDeepLink: false };
    const params = new URLSearchParams(qs);
    const out: ShellUrlState = {
      hasExternalDeepLink: PRESERVED_DEEP_LINK_PARAMS.some((k) => Boolean(params.get(k)?.trim())),
    };
    const rawBook = params.get("book")?.trim();
    if (isAvailableBookId(rawBook)) out.book = rawBook;
    const rawView = params.get("view")?.trim();
    if (isValidViewId(rawView)) out.view = rawView;
    const rawLesson = params.get("lesson")?.trim();
    if (rawLesson && /^[0-9]{1,2}$/.test(rawLesson)) {
      const n = Number(rawLesson);
      if (n >= 1 && n <= MAX_LESSON) out.lesson = n;
    }
    return out;
  } catch {
    return { hasExternalDeepLink: false };
  }
}

/** ساخت URL تمیز برای پوسته با حفظ کامل پارامترهای دیپ‌لینک (duel / challenge / class) */
export function buildShellUrl(
  bookId: BookId | string | null,
  view: ViewId,
  currentSearch = "",
  pathname = "/",
  chapterId?: number,
): string {
  const basePath = pathname || "/";
  const current = new URLSearchParams(currentSearch.startsWith("?") ? currentSearch.slice(1) : currentSearch);
  const next = new URLSearchParams();

  for (const key of PRESERVED_DEEP_LINK_PARAMS) {
    const val = current.get(key)?.trim();
    if (val) next.set(key, val);
  }

  if (view === "shelf") {
    next.set("view", "shelf");
  } else {
    if (isAvailableBookId(bookId)) next.set("book", bookId);
    if (view !== "home") next.set("view", view);
    if (view === "chapter" && typeof chapterId === "number" && chapterId >= 1 && chapterId <= MAX_LESSON) {
      next.set("lesson", String(chapterId));
    }
  }

  const query = next.toString();
  return query ? `${basePath}?${query}` : basePath;
}

/** ثبت امن وضعیت پوسته در History API مرورگر (بدون کرش در iframe/SSR) */
export function commitShellHistory(
  mode: "push" | "replace",
  bookId: BookId | null,
  view: ViewId,
  chapterId?: number,
  stripExternal = false,
): void {
  if (typeof window === "undefined") return;
  try {
    const search = stripExternal ? "" : window.location.search;
    const url = buildShellUrl(bookId, view, search, window.location.pathname, chapterId);
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    const payload: ShellHistoryPayload = { __shellNav: true, bookId, view, chapterId };
    if (mode === "push" && url !== currentUrl) window.history.pushState(payload, "", url);
    else window.history.replaceState(payload, "", url);
  } catch {
    /* noop */
  }
}

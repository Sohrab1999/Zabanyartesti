import type { GameCategoryFilter } from "./games-hub-helpers";

/**
 * ماندگاری وضعیت نمای آزمایشگاه (فیلتر دسته‌بندی، جستجو و موقعیت اسکرول)
 * در sessionStorage به تفکیک هر کتاب تا هنگام بازگشت از بازی حفظ شود.
 */
export interface HubViewState {
  category: GameCategoryFilter;
  query: string;
  scrollY: number;
}

const VALID_CATEGORIES = new Set<GameCategoryFilter>([
  "all",
  "vocab-puzzle",
  "arcade-action",
  "grammar-audio",
  "multiplayer-adventure",
  "unplayed",
]);

export const DEFAULT_HUB_VIEW_STATE: Readonly<HubViewState> = Object.freeze({
  category: "all",
  query: "",
  scrollY: 0,
});

export function hubStateStorageKey(bookId: string): string {
  return `visionone:games-hub-state:${bookId || "default"}`;
}

export function readHubViewState(bookId: string): HubViewState {
  if (typeof sessionStorage === "undefined") {
    return { ...DEFAULT_HUB_VIEW_STATE };
  }
  try {
    const raw = sessionStorage.getItem(hubStateStorageKey(bookId));
    if (!raw) return { ...DEFAULT_HUB_VIEW_STATE };
    const parsed = JSON.parse(raw) as Partial<HubViewState> | null;
    if (!parsed || typeof parsed !== "object") return { ...DEFAULT_HUB_VIEW_STATE };

    const category =
      typeof parsed.category === "string" &&
      VALID_CATEGORIES.has(parsed.category as GameCategoryFilter)
        ? (parsed.category as GameCategoryFilter)
        : "all";
    const query = typeof parsed.query === "string" ? parsed.query.slice(0, 80) : "";
    const scrollY =
      typeof parsed.scrollY === "number" && Number.isFinite(parsed.scrollY) && parsed.scrollY > 0
        ? Math.round(parsed.scrollY)
        : 0;

    return { category, query, scrollY };
  } catch {
    return { ...DEFAULT_HUB_VIEW_STATE };
  }
}

export function writeHubViewState(bookId: string, state: HubViewState): void {
  if (typeof sessionStorage === "undefined") return;
  try {
    const safe: HubViewState = {
      category: VALID_CATEGORIES.has(state.category) ? state.category : "all",
      query: state.query.slice(0, 80),
      scrollY: Number.isFinite(state.scrollY) && state.scrollY > 0 ? Math.round(state.scrollY) : 0,
    };
    sessionStorage.setItem(hubStateStorageKey(bookId), JSON.stringify(safe));
  } catch {
    /* noop */
  }
}

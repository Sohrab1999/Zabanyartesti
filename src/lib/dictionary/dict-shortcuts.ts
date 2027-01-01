/**
 * منطق خالص و بدون وابستگی به DOM مرورگر برای میانبرهای کیبوردی دیکشنری.
 * تضمین می‌کند هنگام تایپ در فیلدهای ورودی یا ترکیب کلیدهای سیستمی هیچ تداخلی رخ ندهد.
 */

export const DICT_SEARCH_INPUT_ID = "smart-dict-search-input";

export type DictShortcutAction =
  | "focus-search"
  | "speak-uk"
  | "speak-us"
  | "add-srs"
  | "toggle-star"
  | "toggle-fullwidth"
  | "escape";

export interface DictShortcutLegendItem {
  action: DictShortcutAction;
  keyLabel: string;
  labelFa: string;
  needsEntry?: boolean;
  needsPanel?: boolean;
}

export const DICT_SHORTCUT_ITEMS: readonly DictShortcutLegendItem[] = [
  { action: "focus-search", keyLabel: "/", labelFa: "جست‌وجو" },
  { action: "speak-uk", keyLabel: "1", labelFa: "تلفظ UK", needsEntry: true },
  { action: "speak-us", keyLabel: "2", labelFa: "تلفظ US", needsEntry: true },
  { action: "add-srs", keyLabel: "S", labelFa: "مرور", needsEntry: true },
  { action: "toggle-star", keyLabel: "B", labelFa: "نشان", needsEntry: true },
  { action: "toggle-fullwidth", keyLabel: "F", labelFa: "تمام‌عرض", needsEntry: true },
  { action: "escape", keyLabel: "Esc", labelFa: "بستن", needsPanel: true },
];

export interface ShortcutTargetLike {
  tagName?: string;
  isContentEditable?: boolean;
  getAttribute?: (name: string) => string | null;
  closest?: (selector: string) => unknown;
}

export interface ShortcutKeyEventLike {
  key: string;
  code?: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  isComposing?: boolean;
  defaultPrevented?: boolean;
  target?: unknown;
}

export interface DictShortcutContext {
  hasEntry: boolean;
  hasClosablePanel: boolean;
}

const EDITABLE_TAGS = new Set(["INPUT", "TEXTAREA", "SELECT"]);
const EDITABLE_ROLES = new Set(["textbox", "combobox", "searchbox"]);
const EDITABLE_SELECTOR =
  "input, textarea, select, [contenteditable='true'], [contenteditable=''], [role='textbox'], [role='combobox'], [role='searchbox']";

/** تشخیص اینکه فوکوس فعلی داخل فیلد قابل تایپ یا کمبوباکس است یا خیر */
export function isEditableShortcutTarget(target: unknown): boolean {
  if (!target || typeof target !== "object") return false;
  const el = target as ShortcutTargetLike;
  const tag = typeof el.tagName === "string" ? el.tagName.toUpperCase() : "";
  if (EDITABLE_TAGS.has(tag)) return true;
  if (el.isContentEditable === true) return true;

  if (typeof el.getAttribute === "function") {
    const ce = el.getAttribute("contenteditable");
    if (ce === "" || ce === "true" || ce === "plaintext-only") return true;
    const role = (el.getAttribute("role") ?? "").toLowerCase();
    if (EDITABLE_ROLES.has(role)) return true;
  }

  if (typeof el.closest === "function") {
    try {
      if (el.closest(EDITABLE_SELECTOR)) return true;
    } catch {
      return false;
    }
  }

  return false;
}

/** نگاشت رویداد کیبورد به اکشن مجاز دیکشنری بدون تداخل با تایپ یا کلیدهای سیستمی */
export function resolveDictShortcut(
  ev: ShortcutKeyEventLike,
  ctx: DictShortcutContext,
): DictShortcutAction | null {
  if (ev.defaultPrevented || ev.isComposing || ev.ctrlKey || ev.metaKey || ev.altKey) {
    return null;
  }
  if (isEditableShortcutTarget(ev.target)) {
    return null;
  }

  const key = ev.key ?? "";
  const lower = key.toLowerCase();
  const code = ev.code ?? "";

  if (key === "Escape") {
    return ctx.hasClosablePanel ? "escape" : null;
  }
  if (key === "/" || (code === "Slash" && !ev.shiftKey)) {
    return "focus-search";
  }
  if (!ctx.hasEntry) {
    return null;
  }
  if (key === "1" || (code === "Digit1" && !ev.shiftKey)) {
    return "speak-uk";
  }
  if (key === "2" || (code === "Digit2" && !ev.shiftKey)) {
    return "speak-us";
  }
  if (lower === "s" || code === "KeyS") {
    return "add-srs";
  }
  if (lower === "b" || code === "KeyB") {
    return "toggle-star";
  }
  if (lower === "f" || code === "KeyF") {
    return "toggle-fullwidth";
  }
  return null;
}

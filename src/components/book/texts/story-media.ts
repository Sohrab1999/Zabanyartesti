import { STORY_MEDIA_BY_ID } from "./story-media-registry";
import {
  getStoryBookPalette,
  isStoryIllustrationEligible,
  type StoryBookId,
  type StoryStylePalette,
} from "./story-style-palettes";

export type ReaderTheme = "paper" | "studio" | "night";
export type ReaderViewMode = "magazine" | "focus";

export interface StorySceneArt {
  src: string;
  alt: string;
  captionFa: string;
}

export interface StoryMediaMeta {
  heroImage: string;
  heroAlt: string;
  genreFa: string;
  teaserFa: string;
  artistNoteFa: string;
  pullQuoteEn: string;
  pullQuoteFa: string;
  scenes: Readonly<Record<number, StorySceneArt>>;
}

export { STORY_MEDIA_BY_ID, getStoryBookPalette, isStoryIllustrationEligible };
export type { StoryBookId, StoryStylePalette };

export function getStoryMedia(readingId: string): StoryMediaMeta | undefined {
  if (!isStoryIllustrationEligible(readingId)) return undefined;
  return STORY_MEDIA_BY_ID[readingId];
}

export interface ReaderThemeTokens {
  labelFa: string;
  surface: string;
  proseText: string;
  mutedText: string;
  divider: string;
  subtlePanel: string;
  activeControl: string;
  accentText: string;
  quoteSurface: string;
  dropCapColor: string;
}

export const READER_THEME_TOKENS: Readonly<Record<ReaderTheme, ReaderThemeTokens>> = {
  paper: {
    labelFa: "کاغذی",
    surface: "bg-[#FBF7EE] text-[#241F17] border-[#E4DAC4] shadow-sm",
    proseText: "text-[#241F17]",
    mutedText: "text-[#5E5343]",
    divider: "border-[#E0D4BC]",
    subtlePanel: "bg-[#F2EBDD]",
    activeControl: "bg-[#241F17] text-[#FBF7EE]",
    accentText: "text-[#1E5641]",
    quoteSurface: "border-[#D8CCB1] text-[#2E271C]",
    dropCapColor: "first-letter:text-[#1E5641]",
  },
  studio: {
    labelFa: "روشن",
    surface: "bg-[#FFFFFF] text-[#17211C] border-[#DCE3DE] shadow-sm",
    proseText: "text-[#17211C]",
    mutedText: "text-[#4D5A53]",
    divider: "border-[#E2E8E4]",
    subtlePanel: "bg-[#F2F5F3]",
    activeControl: "bg-[#17684F] text-[#FFFFFF]",
    accentText: "text-[#17684F]",
    quoteSurface: "border-[#DCE3DE] text-[#1F2B25]",
    dropCapColor: "first-letter:text-[#17684F]",
  },
  night: {
    labelFa: "شبانه",
    surface: "bg-[#151A18] text-[#EDE9DF] border-[#313D37] shadow-sm",
    proseText: "text-[#EDE9DF]",
    mutedText: "text-[#B8C2BC]",
    divider: "border-[#313D37]",
    subtlePanel: "bg-[#1E2622]",
    activeControl: "bg-[#EDE9DF] text-[#151A18]",
    accentText: "text-[#7FD1AA]",
    quoteSurface: "border-[#36433D] text-[#EDE9DF]",
    dropCapColor: "first-letter:text-[#7FD1AA]",
  },
};

const READER_EVENT = "visionone:reader-store";
const BOOKMARK_CACHE = new Map<string, { raw: string | null; value: Record<number, boolean> }>();

export function subscribeReaderStore(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(READER_EVENT, cb);
  window.addEventListener("storage", cb);
  const observer = typeof MutationObserver !== "undefined"
    ? new MutationObserver(cb)
    : null;
  observer?.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => {
    window.removeEventListener(READER_EVENT, cb);
    window.removeEventListener("storage", cb);
    observer?.disconnect();
  };
}

export function readSavedReaderTheme(): ReaderTheme {
  if (typeof window === "undefined") return "paper";
  try {
    const raw = window.localStorage.getItem("visionone:reader-theme");
    if (raw === "paper" || raw === "studio" || raw === "night") return raw;
  } catch { /* ignore storage errors */ }
  return document.documentElement.classList.contains("dark") ? "night" : "paper";
}

export function saveReaderTheme(theme: ReaderTheme): void {
  try {
    window.localStorage.setItem("visionone:reader-theme", theme);
    window.dispatchEvent(new Event(READER_EVENT));
  } catch { /* ignore storage errors */ }
}

const EMPTY_BOOKMARKS: Record<number, boolean> = {};

export function readSavedBookmarks(readingId: string): Record<number, boolean> {
  if (typeof window === "undefined") return EMPTY_BOOKMARKS;
  try {
    const raw = window.localStorage.getItem(`visionone:story-bookmarks:${readingId}`);
    const cached = BOOKMARK_CACHE.get(readingId);
    if (cached && cached.raw === raw) return cached.value;
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    const value = parsed && typeof parsed === "object" ? (parsed as Record<number, boolean>) : EMPTY_BOOKMARKS;
    BOOKMARK_CACHE.set(readingId, { raw, value });
    return value;
  } catch {
    return EMPTY_BOOKMARKS;
  }
}

export function saveBookmarks(readingId: string, map: Record<number, boolean>): void {
  try {
    const raw = JSON.stringify(map);
    BOOKMARK_CACHE.set(readingId, { raw, value: map });
    window.localStorage.setItem(`visionone:story-bookmarks:${readingId}`, raw);
    window.dispatchEvent(new Event(READER_EVENT));
  } catch { /* ignore storage errors */ }
}

/**
 * توابع خالص حل‌کنندهٔ مقصد پرش بین‌کتابی (`CrossBookJump Resolvers` — فاز ۳-۱ و ۳-۲).
 * مستقل از React/Browser (قابل تست واحد مستقیم در Node) برای تعیین درس، واژه، متن یا درسنامهٔ هدف.
 */

import type { ContextRefKind } from "./word-in-context";
import { normalizeWord } from "./word-morphology";

export interface JumpTargetLike {
  word?: string;
  lesson?: number;
  lessonLabel?: string;
  refKind?: ContextRefKind;
  refId?: string;
}

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/** تبدیل ارقام فارسی/عربی به انگلیسی و استخراج اولین عدد درس از برچسب (مثلاً «درس ۲» ← 2) */
export function parseLessonNumberFromLabel(label?: string | null): number | undefined {
  if (!label) return undefined;
  let ascii = "";
  for (const ch of label) {
    const pi = PERSIAN_DIGITS.indexOf(ch);
    if (pi >= 0) {
      ascii += String(pi);
      continue;
    }
    const ai = ARABIC_DIGITS.indexOf(ch);
    ascii += ai >= 0 ? String(ai) : ch;
  }
  const m = ascii.match(/\d+/);
  if (!m) return undefined;
  const num = Number(m[0]);
  return Number.isFinite(num) ? num : undefined;
}

/** حذف پسوند فرگمنت مانند `#p0` یا `#intro` از `refId` جملات واقعی */
export function stripRefFragment(refId?: string | null): string {
  if (!refId) return "";
  const hashIdx = refId.indexOf("#");
  return (hashIdx >= 0 ? refId.slice(0, hashIdx) : refId).trim();
}

/** استخراج اندیس پاراگراف/خط از فرگمنت `#pN` یا `#lN` در `refId` */
export function parseParagraphFragmentIndex(refId?: string | null): number | undefined {
  if (!refId) return undefined;
  const hashIdx = refId.indexOf("#");
  if (hashIdx < 0) return undefined;
  const frag = refId.slice(hashIdx + 1).trim();
  const match = frag.match(/^[pl](\d+)$/i);
  if (!match) return undefined;
  const parsed = Number(match[1]);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : undefined;
}

export interface VocabLike {
  word: string;
  lesson: number;
  lessonLabel?: string;
}

/** تعیین دقیق درس و واژهٔ هدف در نمای واژگان (`VocabularyView`) */
export function resolveVocabJumpTarget(
  entries: readonly VocabLike[],
  lessons: readonly { lesson: number; label: string }[],
  intent: JumpTargetLike,
): { lesson?: number; matchedWord?: string } {
  const normTarget = intent.word ? normalizeWord(intent.word) : "";
  const explicitLesson = intent.lesson ?? parseLessonNumberFromLabel(intent.lessonLabel);

  if (normTarget) {
    const candidates = entries.filter((e) => normalizeWord(e.word) === normTarget);
    if (candidates.length > 0) {
      const exactLessonMatch =
        explicitLesson !== undefined
          ? candidates.find((c) => c.lesson === explicitLesson)
          : undefined;
      const chosen = exactLessonMatch ?? candidates[0];
      return { lesson: chosen.lesson, matchedWord: chosen.word };
    }
    const partial = entries.find((e) => normalizeWord(e.word).includes(normTarget));
    if (partial) return { lesson: partial.lesson, matchedWord: partial.word };
  }

  if (explicitLesson !== undefined && lessons.some((l) => l.lesson === explicitLesson)) {
    return { lesson: explicitLesson };
  }
  if (intent.lessonLabel) {
    const byLabel = lessons.find((l) => l.label.trim() === intent.lessonLabel?.trim());
    if (byLabel) return { lesson: byLabel.lesson };
  }
  return {};
}

/** تعیین تب (`readings` یا `conversations`)، درس و شناسهٔ کارت هدف در `TextsView` */
export function resolveTextJumpTarget(
  readings: readonly { id: string; lesson: number }[],
  conversations: readonly { id: string; lesson: number }[],
  intent: JumpTargetLike,
): { tab: "readings" | "conversations"; lesson?: number; targetId?: string } {
  const baseRefId = stripRefFragment(intent.refId);
  const explicitLesson = intent.lesson ?? parseLessonNumberFromLabel(intent.lessonLabel);
  const preferConversations = intent.refKind === "conversation";

  if (preferConversations) {
    const conv = baseRefId ? conversations.find((c) => c.id === baseRefId) : undefined;
    if (conv) return { tab: "conversations", lesson: conv.lesson, targetId: conv.id };
    const byLesson =
      explicitLesson !== undefined
        ? conversations.find((c) => c.lesson === explicitLesson)
        : undefined;
    return { tab: "conversations", lesson: byLesson?.lesson ?? explicitLesson, targetId: byLesson?.id };
  }

  const reading = baseRefId ? readings.find((r) => r.id === baseRefId) : undefined;
  if (reading) return { tab: "readings", lesson: reading.lesson, targetId: reading.id };

  const fallbackConv = baseRefId ? conversations.find((c) => c.id === baseRefId) : undefined;
  if (fallbackConv) {
    return { tab: "conversations", lesson: fallbackConv.lesson, targetId: fallbackConv.id };
  }

  const byLesson =
    explicitLesson !== undefined ? readings.find((r) => r.lesson === explicitLesson) : undefined;
  return { tab: "readings", lesson: byLesson?.lesson ?? explicitLesson, targetId: byLesson?.id };
}

/** تعیین شناسهٔ درسنامهٔ گرامر هدف در `GrammarLibrary` */
export function resolveGrammarJumpTarget(
  lessons: readonly { id: string; lesson: number; title?: string; titleFa?: string }[],
  intent: JumpTargetLike,
): { lessonId?: string } {
  const baseRefId = stripRefFragment(intent.refId);
  if (baseRefId) {
    const byId = lessons.find((g) => g.id === baseRefId);
    if (byId) return { lessonId: byId.id };
  }
  const explicitLesson = intent.lesson ?? parseLessonNumberFromLabel(intent.lessonLabel);
  if (explicitLesson !== undefined) {
    const byLesson = lessons.find((g) => g.lesson === explicitLesson);
    if (byLesson) return { lessonId: byLesson.id };
  }
  const normTarget = intent.word ? normalizeWord(intent.word) : "";
  if (normTarget) {
    const byTitle = lessons.find((g) => normalizeWord(g.title ?? "").includes(normTarget));
    if (byTitle) return { lessonId: byTitle.id };
  }
  return {};
}

const PULSE_CLASSES = ["ring-2", "ring-primary", "ring-offset-2", "ring-offset-background"];

/** اسکرول روان به عنصر هدف بر اساس نام و مقدار صفت داده (با escape ایمن) */
export function scrollAndPulseByAttr(attr: string, value: string, durationMs = 2200): () => void {
  const escaped =
    typeof CSS !== "undefined" && typeof CSS.escape === "function"
      ? CSS.escape(value)
      : value.replace(/["\\]/g, "\\$&");
  return scrollAndPulseElement(`[${attr}="${escaped}"]`, durationMs);
}

/** اسکرول روان به عنصر هدف و هایلایت موقت ۲.۲ ثانیه‌ای بدون تغییر چیدمان */
export function scrollAndPulseElement(selector: string, durationMs = 2200): () => void {
  if (typeof document === "undefined") return () => {};
  let pulseTimer: ReturnType<typeof setTimeout> | null = null;
  const raf = requestAnimationFrame(() => {
    const el = document.querySelector<HTMLElement>(selector);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.add(...PULSE_CLASSES);
    pulseTimer = setTimeout(() => {
      el.classList.remove(...PULSE_CLASSES);
    }, durationMs);
  });
  return () => {
    cancelAnimationFrame(raf);
    if (pulseTimer) clearTimeout(pulseTimer);
  };
}

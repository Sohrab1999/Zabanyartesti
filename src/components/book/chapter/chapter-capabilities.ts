import type { BookData, BookId } from "@/data/books/types";
import type { ChapterMeta, Conversation, GrammarLesson, Reading, VocabEntry } from "@/data/types";
import { resolveBookConversations } from "@/lib/conversation-synthesizer";
import { filterGrammarLessons } from "@/lib/grammar-verbs-synthesizer";
import { getOrderedChapterSteps, type ChapterStepMeta } from "./chapter-progress";

export type ChapterUnifiedStatus = "not-started" | "learning" | "completed";

export type ChapterCapabilitiesData = Pick<
  BookData,
  "chapters" | "vocab" | "conversations" | "readings" | "grammar"
>;

export interface ChapterCapabilities {
  chapter: ChapterMeta;
  words: VocabEntry[];
  conversations: Conversation[];
  readings: Reading[];
  grammarLessons: GrammarLesson[];
  hasConversations: boolean;
  hasReadings: boolean;
  hasGrammar: boolean;
  hasQuiz: boolean;
  orderedSteps: ChapterStepMeta[];
  grammarTopicsLabel: string;
}

/** استخراج ریدینگ‌های معتبر یک فصل (هم‌راستا با ReadingsOfLesson) */
export function resolveChapterReadings(readings: readonly Reading[], chapterId: number): Reading[] {
  const matched = readings.filter((r) => r.lesson === chapterId);
  if (matched.length > 0) return matched;
  return chapterId === 0 ? readings.slice(0, 1) : [];
}

/** محاسبهٔ یک‌باره و خالص محتوا و قابلیت‌های فصل (منبع حقیقت واحد) */
export function resolveChapterCapabilities(
  bookId: BookId | string | null | undefined,
  data: ChapterCapabilitiesData,
  chapterId: number,
): ChapterCapabilities {
  const chapter = data.chapters.find((c) => c.id === chapterId) ?? data.chapters[0];
  const resolvedId = chapter ? chapter.id : chapterId;
  const words = data.vocab.ofLesson(resolvedId);
  const readings = resolveChapterReadings(data.readings, resolvedId);
  const resolvedConvs = resolveBookConversations(data.conversations, data.readings);
  const conversations = resolvedConvs.conversations.filter((c) => c.lesson === resolvedId);
  const grammarLessons = filterGrammarLessons(data.grammar.lessons, resolvedId, bookId, data.chapters);

  const hasConversations = conversations.length > 0;
  const hasReadings = readings.length > 0;
  const hasGrammar = grammarLessons.length > 0;
  const hasQuiz = resolvedId !== 0;

  const orderedSteps = getOrderedChapterSteps({ hasConversations, hasReadings, hasGrammar, hasQuiz });
  const grammarTopicsLabel =
    chapter && chapter.grammarTopics.length > 0
      ? chapter.grammarTopics.join(" • ")
      : grammarLessons.map((g) => g.titleFa).join(" • ");

  return {
    chapter, words, conversations, readings, grammarLessons,
    hasConversations, hasReadings, hasGrammar, hasQuiz,
    orderedSteps, grammarTopicsLabel,
  };
}

/** محاسبهٔ وضعیت واحد پیشرفت فصل با ترکیب درصد واژگان و گام‌های تکمیل‌شده */
export function computeChapterUnifiedStatus(
  learnedPct: number,
  doneSteps: number,
  totalSteps: number,
): ChapterUnifiedStatus {
  const safePct = Number.isFinite(learnedPct) ? Math.max(0, Math.min(100, learnedPct)) : 0;
  const safeTotal = Number.isFinite(totalSteps) ? Math.max(0, Math.floor(totalSteps)) : 0;
  const safeDone = Number.isFinite(doneSteps) ? Math.max(0, Math.floor(doneSteps)) : 0;

  if (safePct >= 100 || (safeTotal > 0 && safeDone >= safeTotal)) return "completed";
  if (safePct > 0 || safeDone > 0) return "learning";
  return "not-started";
}

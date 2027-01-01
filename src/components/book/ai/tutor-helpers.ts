import type { VocabEntry } from "@/data/types";

/**
 * Selects a random subset of distinct word strings from a lesson pool.
 */
export function pickRandomLessonWords(
  words: readonly VocabEntry[],
  targetCount: number,
  maxCount: number,
): string[] {
  const unique = Array.from(new Set(words.map((w) => w.word.trim()).filter(Boolean)));
  if (unique.length === 0) return [];
  const cap = Math.max(1, Math.min(maxCount, targetCount, unique.length));
  const pool = [...unique];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.slice(0, cap);
}

/**
 * Filters a lesson vocabulary list by English word, Persian meaning, or example sentence.
 */
export function filterLessonWords(
  words: readonly VocabEntry[],
  query: string,
): VocabEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...words];
  return words.filter(
    (entry) =>
      entry.word.toLowerCase().includes(q) ||
      entry.meaning.toLowerCase().includes(q) ||
      (entry.example?.toLowerCase().includes(q) ?? false),
  );
}

/**
 * Generates 4 contextual starter prompts tailored to the active book's vocabulary and grammar.
 */
export function buildContextualStarters(
  subtitle: string,
  sampleWords: readonly VocabEntry[],
  grammarTopics: readonly string[],
): string[] {
  const w1 = sampleWords[0]?.word?.trim();
  const w2 = sampleWords[1]?.word?.trim();
  const w3 = sampleWords[2]?.word?.trim();
  const g1 = grammarTopics[0]?.trim();

  const starters: string[] = [];

  if (w1 && w2) {
    starters.push(`Can we practice a short conversation using "${w1}" and "${w2}"?`);
  } else {
    starters.push("Hi! Let's practice a short English conversation from this book.");
  }

  if (g1) {
    starters.push(`مبحث «${g1}» را با دو مثال ساده از همین کتاب توضیح بده.`);
  } else {
    starters.push(`مهم‌ترین نکته گرامری «${subtitle || "این کتاب"}» را با مثال ساده توضیح بده.`);
  }

  if (w3) {
    starters.push(`Give me 3 real-life example sentences with the word "${w3}".`);
  } else {
    starters.push("Let's talk about my daily routine and hobbies in English!");
  }

  starters.push(`چطور می‌توانم واژه‌های درس اول «${subtitle || "این کتاب"}» را سریع‌تر حفظ کنم؟`);
  return starters;
}

/**
 * Extracts English sentences/lines from a bilingual teacher explanation for clean TTS playback.
 */
export function extractEnglishForSpeech(reply: string): string {
  if (!reply || !reply.trim()) return "";
  const lines = reply
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const enChunks: string[] = [];
  for (const line of lines) {
    const cleaned = line.replace(/^[-*•\d.)\s]+/, "").trim();
    const latinCount = (cleaned.match(/[a-zA-Z]/g) ?? []).length;
    const persianCount = (cleaned.match(/[\u0600-\u06FF]/g) ?? []).length;
    if (latinCount >= 4 && latinCount >= persianCount) {
      enChunks.push(cleaned.replace(/[\u0600-\u06FF]+/g, " ").replace(/\s+/g, " ").trim());
    }
  }
  if (enChunks.length > 0) {
    return enChunks.slice(0, 6).join(". ");
  }
  return lines[0] ?? "";
}

/**
 * Filters vocabulary entries for BookWordSelector across either a lesson pool or book-wide starred words.
 */
export function filterBookSelectorWords(
  lessonWords: readonly VocabEntry[],
  allWords: readonly VocabEntry[],
  onlyStarred: boolean,
  starredWords: readonly string[],
  query: string,
): VocabEntry[] {
  if (!onlyStarred) {
    return filterLessonWords(lessonWords, query);
  }
  const starSet = new Set(starredWords.map((w) => w.trim().toLowerCase()).filter(Boolean));
  if (starSet.size === 0) return [];
  const seen = new Set<string>();
  const starredPool: VocabEntry[] = [];
  for (const entry of allWords) {
    const key = entry.word.trim().toLowerCase();
    if (starSet.has(key) && !seen.has(key)) {
      seen.add(key);
      starredPool.push(entry);
    }
  }
  return filterLessonWords(starredPool, query);
}

/**
 * Resolves WAI-ARIA tab index navigation in RTL layout (ArrowLeft = next, ArrowRight = previous).
 */
export function resolveNextTabIndex(
  currentIndex: number,
  key: string,
  total: number,
): number | null {
  if (total <= 0) return null;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  if (key === "ArrowLeft") return (currentIndex + 1) % total;
  if (key === "ArrowRight") return (currentIndex - 1 + total) % total;
  return null;
}

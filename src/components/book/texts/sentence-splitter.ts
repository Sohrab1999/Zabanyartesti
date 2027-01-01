export interface SentenceRef {
  flatIndex: number;
  paragraphIndex: number;
  sentenceIndex: number;
  text: string;
}

export interface FlattenedReadingSentences {
  items: SentenceRef[];
  byParagraph: string[][];
}

const NON_TERMINAL_ABBR = new Set([
  "mr", "mrs", "ms", "dr", "prof", "sr", "jr", "st", "vs",
  "e.g", "i.e", "no", "fig", "jan", "feb", "mar", "apr",
  "jun", "jul", "aug", "sep", "sept", "oct", "nov", "dec",
]);

const TERMINAL_ABBR = new Set(["a.m", "p.m", "u.s", "u.k", "etc"]);

const SENTENCE_STARTERS = new Set([
  "i", "you", "he", "she", "it", "we", "they", "the", "a", "an",
  "this", "that", "these", "those", "there", "here", "my", "his", "her", "our", "their",
  "did", "do", "does", "is", "are", "was", "were", "have", "has", "had",
  "will", "would", "can", "could", "should", "may", "might", "must",
  "what", "when", "where", "why", "who", "how", "which", "if", "while",
  "after", "before", "then", "soon", "now", "later", "finally", "however",
  "yes", "no", "but", "and", "so", "in", "on", "at", "for", "with", "during",
]);

function isAbbreviationBeforeDot(text: string, dotIndex: number): boolean {
  let start = dotIndex - 1;
  while (start >= 0 && /[A-Za-z.]/.test(text[start])) start -= 1;
  const token = text.slice(start + 1, dotIndex).toLowerCase();
  if (!token) return false;
  if (NON_TERMINAL_ABBR.has(token)) return true;
  if (TERMINAL_ABBR.has(token)) {
    const match = /^\s+([A-Z][a-z]*)/.exec(text.slice(dotIndex + 1));
    if (!match) return true;
    return !SENTENCE_STARTERS.has(match[1].toLowerCase());
  }
  if (token.length === 1 && /[a-z]/.test(token)) return true;
  return /^(?:[a-z]\.)+[a-z]$/.test(token);
}

/**
 * Splits an English paragraph into sentences while preserving common abbreviations
 * (Mr., Mrs., Dr., e.g., i.e., a.m., U.K., single-letter initials, decimals).
 */
export function splitEnglishSentences(paragraph: string): string[] {
  const clean = paragraph.trim();
  if (!clean) return [];

  const sentences: string[] = [];
  let start = 0;

  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    if (ch !== "." && ch !== "!" && ch !== "?") continue;

    if (ch === ".") {
      const prev = clean[i - 1] ?? "";
      const next = clean[i + 1] ?? "";
      if (/\d/.test(prev) && /\d/.test(next)) continue;
      if (isAbbreviationBeforeDot(clean, i)) continue;
    }

    let end = i + 1;
    while (end < clean.length && (clean[end] === "." || clean[end] === "!" || clean[end] === "?" || clean[end] === '"' || clean[end] === "”" || clean[end] === "’" || clean[end] === "'" || clean[end] === ")")) {
      end += 1;
    }

    const atEnd = end >= clean.length;
    const followedByBreak = /^\s+(?:[A-Z“"‘'(\d]|$)/.test(clean.slice(end, end + 4));
    if (!atEnd && !followedByBreak) continue;

    const part = clean.slice(start, end).trim();
    if (part) sentences.push(part);
    start = end;
    i = end - 1;
  }

  const tail = clean.slice(start).trim();
  if (tail) sentences.push(tail);
  return sentences.length > 0 ? sentences : [clean];
}

export function flattenParagraphSentences(
  paragraphs: readonly { en: string }[],
): FlattenedReadingSentences {
  const items: SentenceRef[] = [];
  const byParagraph: string[][] = [];

  for (let pIdx = 0; pIdx < paragraphs.length; pIdx += 1) {
    const sentences = splitEnglishSentences(paragraphs[pIdx]?.en ?? "");
    byParagraph.push(sentences);
    for (let sIdx = 0; sIdx < sentences.length; sIdx += 1) {
      items.push({
        flatIndex: items.length,
        paragraphIndex: pIdx,
        sentenceIndex: sIdx,
        text: sentences[sIdx],
      });
    }
  }

  return { items, byParagraph };
}

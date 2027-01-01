import type { GrammarBlock, GrammarLesson } from "@/data/types";

export interface IndexedGrammarBlock {
  blockIndex: number;
  block: GrammarBlock;
}

export interface StudySection {
  id: string;
  index: number;
  title: string;
  blocks: IndexedGrammarBlock[];
}

export interface ChunkedGrammarLesson {
  shouldChunk: boolean;
  sections: StudySection[];
  estimatedMinutes: number;
}

const MIN_BLOCKS_TO_CHUNK = 5;
const MAX_BLOCKS_PER_SECTION = 4;

function cleanSectionTitle(raw: string | undefined, fallbackIndex: number): string {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return `بخش ${fallbackIndex + 1}`;
  const dashIdx = trimmed.indexOf("—");
  if (dashIdx > 2 && trimmed.length > 44) return trimmed.slice(0, dashIdx).trim();
  return trimmed.length > 52 ? `${trimmed.slice(0, 49).trim()}…` : trimmed;
}

function shouldStartNewSection(
  block: GrammarBlock,
  current: IndexedGrammarBlock[],
  remaining: number,
): boolean {
  if (current.length === 0) return false;
  if (block.kind === "text" && current.length >= 2) return true;
  if (block.kind === "formula" && current.some((item) => item.block.kind === "formula" || item.block.kind === "examples")) {
    return true;
  }
  if (current.length >= MAX_BLOCKS_PER_SECTION && remaining >= 2 && (block.kind === "note" || block.kind === "table")) {
    return true;
  }
  return false;
}

/** تخمین واقع‌بینانهٔ زمان مطالعهٔ درسنامه (بر حسب دقیقه، حداقل ۱ دقیقه) */
export function estimateStudyMinutes(lesson: GrammarLesson): number {
  let score = (lesson.summary?.length ?? 0) / 220;
  for (const b of lesson.blocks) {
    if (b.text) score += b.text.length / 240;
    if (b.rows) score += b.rows.length * 0.14;
    if (b.items) score += b.items.length * 0.28;
    if (b.kind === "formula") score += 0.35;
  }
  return Math.max(1, Math.min(18, Math.round(score)));
}

/**
 * خردساز خودکار درسنامه (اصل Segmenting مایر):
 * درسنامه‌های کوتاه (≤ ۴ بلوک) را بدون خردسازی تصنعی در یک بخش نگه می‌دارد و
 * درسنامه‌های بلند را به گام‌های ۲ تا ۴ بلوکی متوازن تقسیم می‌کند.
 */
export function chunkGrammarLesson(lesson: GrammarLesson): ChunkedGrammarLesson {
  const estimatedMinutes = estimateStudyMinutes(lesson);
  const indexed: IndexedGrammarBlock[] = lesson.blocks.map((block, blockIndex) => ({ blockIndex, block }));

  if (indexed.length < MIN_BLOCKS_TO_CHUNK) {
    return {
      shouldChunk: false,
      estimatedMinutes,
      sections: [
        {
          id: `${lesson.id}-sec-1`,
          index: 0,
          title: cleanSectionTitle(lesson.blocks[0]?.title || lesson.titleFa, 0),
          blocks: indexed,
        },
      ],
    };
  }

  const buckets: IndexedGrammarBlock[][] = [];
  let current: IndexedGrammarBlock[] = [];

  for (let i = 0; i < indexed.length; i += 1) {
    const item = indexed[i]!;
    const remaining = indexed.length - i;
    if (shouldStartNewSection(item.block, current, remaining)) {
      buckets.push(current);
      current = [];
    }
    current.push(item);
  }
  if (current.length > 0) {
    if (current.length === 1 && buckets.length > 0 && buckets[buckets.length - 1]!.length <= MAX_BLOCKS_PER_SECTION) {
      buckets[buckets.length - 1]!.push(current[0]!);
    } else {
      buckets.push(current);
    }
  }

  const sections: StudySection[] = buckets.map((blocks, idx) => {
    const titled = blocks.find((b) => b.block.title)?.block.title;
    return {
      id: `${lesson.id}-sec-${idx + 1}`,
      index: idx,
      title: cleanSectionTitle(titled, idx),
      blocks,
    };
  });

  return {
    shouldChunk: sections.length > 1,
    sections,
    estimatedMinutes,
  };
}

/**
 * سازندهٔ حالت «مرور سریع شب امتحان» (Cheat-Sheet):
 * فقط فرمول‌ها، نکات کلیدی/تله‌ها و حداکثر ۱ مثال شاخص از هر بلوک مثال را استخراج می‌کند.
 */
export function buildCheatSheetBlocks(lesson: GrammarLesson): IndexedGrammarBlock[] {
  const out: IndexedGrammarBlock[] = [];
  for (let i = 0; i < lesson.blocks.length; i += 1) {
    const b = lesson.blocks[i]!;
    if (b.kind === "formula" || b.kind === "note") {
      out.push({ blockIndex: i, block: b });
      continue;
    }
    if (b.kind === "examples" && b.items && b.items.length > 0) {
      const contrastive = b.items.find(
        (ex) => ex.en.includes("✗") || ex.en.includes("→") || ex.fa.includes("غلط") || ex.fa.includes("شکل درست"),
      );
      const flagship = contrastive ?? b.items[0]!;
      out.push({ blockIndex: i, block: { ...b, items: [flagship] } });
    }
  }
  if (out.length === 0 && lesson.blocks.length > 0) {
    return lesson.blocks.slice(0, 2).map((block, blockIndex) => ({ blockIndex, block }));
  }
  return out;
}

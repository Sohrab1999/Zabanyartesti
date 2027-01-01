import type { ChapterMeta } from "@/data/types";
import { faNum } from "@/lib/utils";
import type { ChapterUnifiedStatus } from "./chapter-capabilities";

export type ChapterStatusFilter = "all" | "learning" | "completed";

export interface ChapterDecadeBucket {
  id: string;
  label: string;
  start: number;
  end: number;
}

/** ساخت دسته‌بندی دهتایی فصل‌ها برای کتاب‌های دارای بیش از ۱۰ فصل */
export function buildChapterDecadeBuckets(chapters: ChapterMeta[]): ChapterDecadeBucket[] {
  if (chapters.length <= 10) return [];
  const positiveIds = chapters.map((c) => c.id).filter((id) => id > 0);
  const maxId = positiveIds.length > 0 ? Math.max(...positiveIds) : chapters.length;
  const bucketCount = Math.ceil(maxId / 10);
  const buckets: ChapterDecadeBucket[] = [];
  for (let i = 0; i < bucketCount; i++) {
    const start = i * 10 + 1;
    const end = Math.min((i + 1) * 10, maxId);
    buckets.push({ id: `${start}-${end}`, label: `فصل ${faNum(start)} تا ${faNum(end)}`, start, end });
  }
  return buckets;
}

/** اعتبارسنجی شناسهٔ بازهٔ دهگانی در برابر بازه‌های کتاب فعال */
export function resolveContentsBucketId(bucketId: string, buckets: readonly ChapterDecadeBucket[]): string {
  if (buckets.length === 0) return "all";
  if (bucketId === "all" || buckets.some((b) => b.id === bucketId)) return bucketId;
  return buckets[0]?.id ?? "all";
}

function resolveFallbackStatus(pct: number): ChapterUnifiedStatus {
  if (pct >= 100) return "completed";
  return pct > 0 ? "learning" : "not-started";
}

/** فیلتر خالص فهرست فصل‌ها بر اساس جست‌وجو، وضعیت پیشرفت یکپارچه و بازهٔ دهتایی */
export function filterChaptersList(
  chapters: ChapterMeta[],
  opts: {
    query: string;
    status: ChapterStatusFilter;
    bucketId: string;
    buckets: ChapterDecadeBucket[];
    getLearnedPct: (chapterId: number) => number;
    getChapterStatus?: (chapterId: number) => ChapterUnifiedStatus;
  },
): ChapterMeta[] {
  const q = opts.query.trim().toLowerCase();
  return chapters.filter((ch) => {
    const status = opts.getChapterStatus ? opts.getChapterStatus(ch.id) : resolveFallbackStatus(opts.getLearnedPct(ch.id));
    if (opts.status === "completed" && status !== "completed") return false;
    if (opts.status === "learning" && status !== "learning") return false;
    if (q) {
      return `${ch.title} ${ch.titleFa} ${ch.number} ${ch.grammarTopics.join(" ")}`.toLowerCase().includes(q);
    }
    if (opts.buckets.length > 0 && opts.bucketId !== "all") {
      const bucket = opts.buckets.find((b) => b.id === opts.bucketId);
      if (bucket) return ch.id === 0 ? bucket.start === 1 : ch.id >= bucket.start && ch.id <= bucket.end;
    }
    return true;
  });
}

/** ساخت زیرعنوان دقیق فهرست متناسب با قابلیت‌های واقعی هر کتاب */
export function buildSyllabusSubtitle(opts: {
  chapterCount: number;
  hasConversations: boolean;
  hasReadings: boolean;
  hasGrammar: boolean;
}): string {
  const parts = ["واژگان"];
  if (opts.hasConversations) parts.push("مکالمه");
  if (opts.hasReadings) parts.push("ریدینگ");
  if (opts.hasGrammar) parts.push("گرامر");
  parts.push("تمرین اختصاصی");
  const last = parts.pop()!;
  return `مسیر یادگیری کتاب در ${faNum(opts.chapterCount)} فصل — شامل ${parts.join("، ")} و ${last}.`;
}

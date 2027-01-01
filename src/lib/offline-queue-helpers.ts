import {
  MAX_OFFLINE_QUEUE_ITEMS,
  OFFLINE_QUEUE_FAILED_KEY,
  OFFLINE_QUEUE_KEY,
  MAX_OFFLINE_FAILED_ITEMS,
  describeFailureReasonFa,
  isValidQueueItem,
  parseFailedStorage,
  parseQueueStorage,
  type OfflineQueueSnapshot,
  type OfflineRequest,
  type QueueFailureItem,
  type QueueFailureSummary,
  type QueueItem,
  type QueueItemCategory,
  type QueueItemSummary,
} from "./offline-queue-types";

export {
  MAX_OFFLINE_FAILED_ITEMS,
  MAX_OFFLINE_QUEUE_ITEMS,
  OFFLINE_QUEUE_FAILED_KEY,
  OFFLINE_QUEUE_KEY,
  describeFailureReasonFa,
  isValidQueueItem,
  parseFailedStorage,
  parseQueueStorage,
  type OfflineQueueSnapshot,
  type OfflineRequest,
  type QueueFailureItem,
  type QueueFailureSummary,
  type QueueItem,
  type QueueItemCategory,
  type QueueItemSummary,
};

export function classifyOfflineQueueStatus(status: number): "ok" | "retry" | "drop" {
  if (status >= 200 && status < 300) return "ok";
  if (status === 408 || status === 429 || status >= 500) return "retry";
  if (status >= 400 && status < 500) return "drop";
  return "retry";
}

function getPathname(url: string): string {
  const qIndex = url.indexOf("?");
  return qIndex >= 0 ? url.slice(0, qIndex) : url;
}

export function extractQueueBookId(req: { url: string; body: unknown }): string | null {
  if (req.body && typeof req.body === "object") {
    const rec = req.body as Record<string, unknown>;
    if (typeof rec.bookId === "string" && rec.bookId.trim()) return rec.bookId.trim();
    if (typeof rec.book === "string" && rec.book.trim()) return rec.book.trim();
  }
  const qIndex = req.url.indexOf("?");
  if (qIndex >= 0) {
    const params = new URLSearchParams(req.url.slice(qIndex + 1));
    const book = params.get("book") ?? params.get("bookId");
    if (book && book.trim()) return book.trim();
  }
  return null;
}

export function buildCoalesceKey(req: { url: string; method: "POST" | "PUT"; body: unknown }): string | null {
  if (req.method !== "PUT") return null;
  return `PUT:${getPathname(req.url)}:${extractQueueBookId(req) ?? "*"}`;
}

export function coalesceOfflineQueue(
  items: readonly QueueItem[],
  nextReq: OfflineRequest,
  now = Date.now(),
  id = `q${now}-1`,
  maxItems = MAX_OFFLINE_QUEUE_ITEMS,
): QueueItem[] {
  if (!nextReq.url || !nextReq.url.startsWith("/")) return [...items];
  const nextItem: QueueItem = { id, url: nextReq.url, method: nextReq.method, body: nextReq.body ?? null, at: now };
  const key = buildCoalesceKey(nextReq);
  const filtered = key ? items.filter((existing) => buildCoalesceKey(existing) !== key) : [...items];
  filtered.push(nextItem);
  return filtered.length > maxItems ? filtered.slice(filtered.length - maxItems) : filtered;
}

export function describeQueueItemFa(
  item: Pick<QueueItem, "url" | "method" | "body">,
): { label: string; category: QueueItemCategory } {
  const path = getPathname(item.url);
  if (path.startsWith("/api/attempts")) return { label: "نتیجهٔ آزمون یا بازی", category: "attempt" };
  if (path.startsWith("/api/progress")) return { label: "پیشرفت واژگان و مطالعه", category: "progress" };
  if (path.startsWith("/api/srs")) return { label: "مرور هوشمند فلش‌کارت", category: "srs" };
  if (path.startsWith("/api/notes")) return { label: "یادداشت واژه", category: "note" };
  if (path.startsWith("/api/survey")) return { label: "ثبت امتیاز و بازخورد", category: "survey" };
  if (path.startsWith("/api/suggestions")) return { label: "پیشنهاد یا رأی کاربری", category: "suggestion" };
  if (path.startsWith("/api/dictionary-feedback")) return { label: "گزارش ترجمهٔ دیکشنری", category: "suggestion" };
  return { label: "دادهٔ ذخیره‌شدهٔ آفلاین", category: "other" };
}

export function buildQueueSnapshot(params: {
  online: boolean;
  syncing: boolean;
  lastSyncedAt: number | null;
  items: readonly QueueItem[];
  failedItems: readonly QueueFailureItem[];
}): OfflineQueueSnapshot {
  const toSummary = (item: QueueItem): QueueItemSummary => {
    const desc = describeQueueItemFa(item);
    return {
      id: item.id,
      label: desc.label,
      category: desc.category,
      url: item.url,
      method: item.method,
      bookId: extractQueueBookId(item),
      at: item.at,
    };
  };
  return {
    online: params.online,
    pending: params.items.length,
    syncing: params.syncing,
    lastSyncedAt: params.lastSyncedAt,
    failedCount: params.failedItems.length,
    itemsSummary: params.items.map(toSummary),
    failedSummary: params.failedItems.map((f) => ({
      ...toSummary(f),
      status: f.status,
      reason: f.reason,
      failedAt: f.failedAt,
    })),
  };
}

export const OFFLINE_QUEUE_KEY = "visionone:offline-queue";
export const OFFLINE_QUEUE_FAILED_KEY = "visionone:offline-queue-failed";
export const MAX_OFFLINE_QUEUE_ITEMS = 200;
export const MAX_OFFLINE_FAILED_ITEMS = 25;

export interface OfflineRequest {
  url: string;
  method: "POST" | "PUT";
  body: unknown;
}

export interface QueueItem {
  id: string;
  url: string;
  method: "POST" | "PUT";
  body: unknown;
  at: number;
}

export interface QueueFailureItem extends QueueItem {
  status: number;
  failedAt: number;
  reason: string;
}

export type QueueItemCategory =
  | "attempt"
  | "progress"
  | "srs"
  | "note"
  | "survey"
  | "suggestion"
  | "other";

export interface QueueItemSummary {
  id: string;
  label: string;
  category: QueueItemCategory;
  url: string;
  method: "POST" | "PUT";
  bookId: string | null;
  at: number;
}

export interface QueueFailureSummary extends QueueItemSummary {
  status: number;
  reason: string;
  failedAt: number;
}

export interface OfflineQueueSnapshot {
  online: boolean;
  pending: number;
  syncing: boolean;
  lastSyncedAt: number | null;
  failedCount: number;
  itemsSummary: QueueItemSummary[];
  failedSummary: QueueFailureSummary[];
}

export function isValidQueueItem(value: unknown): value is QueueItem {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.url === "string" &&
    v.url.startsWith("/") &&
    (v.method === "POST" || v.method === "PUT") &&
    "body" in v
  );
}

export function describeFailureReasonFa(status: number): string {
  if (status === 401 || status === 403) return "نیاز به ورود مجدد به حساب";
  if (status === 404) return "مسیر یا مورد درخواستی یافت نشد";
  if (status === 400 || status === 422) return "دادهٔ ارسالی با سرور سازگار نبود";
  return `خطای سرور (کد ${status})`;
}

export function parseQueueStorage(raw: string | null, maxItems = MAX_OFFLINE_QUEUE_ITEMS): QueueItem[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isValidQueueItem)
      .slice(-maxItems)
      .map((v, i) => ({
        id: typeof v.id === "string" && v.id ? v.id : `q${i}-${Date.now()}`,
        url: v.url,
        method: v.method,
        body: v.body ?? null,
        at: typeof v.at === "number" && Number.isFinite(v.at) ? v.at : Date.now(),
      }));
  } catch {
    return [];
  }
}

export function parseFailedStorage(raw: string | null, maxItems = MAX_OFFLINE_FAILED_ITEMS): QueueFailureItem[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isValidQueueItem)
      .slice(-maxItems)
      .map((v, i) => {
        const rec = v as unknown as Record<string, unknown>;
        const status = typeof rec.status === "number" ? rec.status : 400;
        const failedAt = typeof rec.failedAt === "number" ? rec.failedAt : Date.now();
        const reason = typeof rec.reason === "string" && rec.reason ? rec.reason : describeFailureReasonFa(status);
        return {
          id: typeof v.id === "string" && v.id ? v.id : `f${i}-${failedAt}`,
          url: v.url,
          method: v.method,
          body: v.body ?? null,
          at: typeof v.at === "number" ? v.at : failedAt,
          status,
          failedAt,
          reason,
        };
      });
  } catch {
    return [];
  }
}

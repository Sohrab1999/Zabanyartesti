/**
 * هماهنگ‌ساز نشست برای مودال‌های خودکار حلقه بازخورد (`WhatsNewDialog` و `SurveyGate`).
 * جلوگیری از باز شدن همزمان یا پشت‌سرهم دو دیالوگ خودکار در یک نشست.
 */

export type FeedbackModalKind = "whats-new" | "survey";

let activeAutoModal: FeedbackModalKind | null = null;
let autoShownInSession = false;

/** آیا مودال خودکار مورد نظر اجازهٔ باز شدن در این نشست را دارد؟ */
export function canAutoOpenFeedbackModal(kind: FeedbackModalKind): boolean {
  if (activeAutoModal !== null && activeAutoModal !== kind) return false;
  if (autoShownInSession && activeAutoModal !== kind) return false;
  return true;
}

/** تصاحب نوبت نمایش خودکار برای یکی از مودال‌های بازخورد */
export function claimFeedbackModal(kind: FeedbackModalKind, manual = false): boolean {
  if (!manual && !canAutoOpenFeedbackModal(kind)) return false;
  activeAutoModal = kind;
  if (!manual) autoShownInSession = true;
  return true;
}

/** آزادسازی قفل مودال فعال پس از بسته شدن */
export function releaseFeedbackModal(kind: FeedbackModalKind): void {
  if (activeAutoModal === kind) {
    activeAutoModal = null;
  }
}

/** خواندن وضعیت فعلی برای دیباگ و تست */
export function getFeedbackModalGateState(): {
  activeAutoModal: FeedbackModalKind | null;
  autoShownInSession: boolean;
} {
  return { activeAutoModal, autoShownInSession };
}

/** بازنشانی وضعیت صرفاً برای تست واحد */
export function resetFeedbackModalGateForTest(): void {
  activeAutoModal = null;
  autoShownInSession = false;
}

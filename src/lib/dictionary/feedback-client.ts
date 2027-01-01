"use client";

import { getClassKey, readApiError } from "@/lib/class-store";
import { enqueueOffline } from "@/lib/offline-queue";
import { safeReadJson } from "@/lib/safe-json";
import type { FeedbackCategory, FeedbackSurface } from "./feedback-helpers";

export interface SubmitDictFeedbackInput {
  headword: string;
  category: FeedbackCategory;
  currentMeaning?: string;
  suggestedText: string;
  note?: string;
  bookId?: string | null;
  surface: FeedbackSurface;
}

export interface SubmitDictFeedbackResult {
  ok: boolean;
  id?: string;
  deduplicated?: boolean;
  queued?: boolean;
  errorMessage?: string;
}

const RATE_LIMIT_MSG = "تعداد گزارش‌های ارسالی زیاد است — چند دقیقه بعد دوباره امتحان کن";

export async function submitDictionaryFeedback(
  input: SubmitDictFeedbackInput,
): Promise<SubmitDictFeedbackResult> {
  const payload = {
    headword: input.headword.trim(),
    category: input.category,
    currentMeaning: input.currentMeaning?.trim() || undefined,
    suggestedText: input.suggestedText.trim(),
    note: input.note?.trim() || undefined,
    bookId: input.bookId || undefined,
    surface: input.surface,
    reporterKey: getClassKey(),
  };

  const queueFallback = (): SubmitDictFeedbackResult => {
    enqueueOffline({ url: "/api/dictionary-feedback", method: "POST", body: payload });
    return { ok: true, queued: true };
  };

  let res: Response;
  try {
    res = await fetch("/api/dictionary-feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    return queueFallback();
  }

  if (res.status === 429) return { ok: false, errorMessage: RATE_LIMIT_MSG };
  if (res.status >= 500) return queueFallback();
  if (!res.ok) {
    return {
      ok: false,
      errorMessage: await readApiError(res, "ثبت گزارش ممکن نشد — لطفاً دوباره امتحان کن"),
    };
  }

  const data = await safeReadJson<{ ok?: boolean; id?: string; deduplicated?: boolean }>(res);
  return {
    ok: true,
    id: data?.id,
    deduplicated: Boolean(data?.deduplicated),
  };
}

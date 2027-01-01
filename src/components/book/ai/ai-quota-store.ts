"use client";

import { useSyncExternalStore } from "react";
import { readAiQuota, type AiQuotaInfo, type ResponseHeadersLike } from "./ai-pipeline";
import type { TutorTab } from "./tutor-storage";

export const DEFAULT_TAB_QUOTA_LIMITS: Readonly<Record<TutorTab, number>> = {
  chat: 30,
  teacher: 30,
  story: 20,
  persona: 40,
  errors: 12,
};

type QuotaMap = Record<TutorTab, AiQuotaInfo | null>;

const INITIAL_MAP: QuotaMap = {
  chat: null,
  teacher: null,
  story: null,
  persona: null,
  errors: null,
};

let snapshot: QuotaMap = { ...INITIAL_MAP };
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getTutorQuotaSnapshot(): QuotaMap {
  return snapshot;
}

export function recordTabQuota(tab: TutorTab, info: AiQuotaInfo | null): void {
  if (!info) return;
  const cur = snapshot[tab];
  if (cur && cur.remaining === info.remaining && cur.limit === info.limit) return;
  snapshot = { ...snapshot, [tab]: info };
  emit();
}

export function recordTabQuotaFromResponse(
  tab: TutorTab,
  res?: ResponseHeadersLike | null,
): AiQuotaInfo | null {
  const info = readAiQuota(res);
  if (info) recordTabQuota(tab, info);
  return info;
}

export function resetTutorQuotaStore(): void {
  snapshot = { ...INITIAL_MAP };
  emit();
}

export function useTutorQuota(tab: TutorTab): {
  live: AiQuotaInfo | null;
  limit: number;
  remaining: number | null;
} {
  const map = useSyncExternalStore(subscribe, getTutorQuotaSnapshot, () => INITIAL_MAP);
  const live = map[tab];
  return {
    live,
    limit: live?.limit ?? DEFAULT_TAB_QUOTA_LIMITS[tab],
    remaining: live ? live.remaining : null,
  };
}

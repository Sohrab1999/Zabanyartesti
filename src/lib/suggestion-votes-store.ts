import { getClassKey, readApiError } from "@/lib/class-store";
import { enqueueOffline } from "@/lib/offline-queue";
import { safeReadJson } from "@/lib/safe-json";

export interface SuggestionItem {
  id: string;
  text: string;
  votes: number;
  createdAt: string;
  isMine?: boolean;
}

export type SurveyScoreDist = Record<1 | 2 | 3 | 4 | 5, number>;

export interface SurveyStats {
  count: number;
  avg: number;
  dist?: SurveyScoreDist;
}

export interface PostSuggestionResult {
  ok: boolean;
  item?: SuggestionItem;
  deduplicated?: boolean;
  queued?: boolean;
  errorCode?: number;
  errorMessage?: string;
}

export interface VoteMutationResult {
  ok: boolean;
  votes?: number;
  voted?: boolean;
  lockedOwner?: boolean;
  queued?: boolean;
  errorCode?: number;
  errorMessage?: string;
}

export const VOTES_KEY = "visionone:suggestion-votes";
export const SURVEY_UPDATED_EVENT = "visionone:survey-updated";
export const MAX_LEN = 140;
export const MIN_LEN = 3;
const RATE_LIMIT_MSG = "تعداد درخواست‌ها زیاد است — کمی بعد دوباره امتحان کن";

const EMPTY_VOTES: readonly string[] = [];
let votesSnapshot: readonly string[] | null = null;
const voteListeners = new Set<() => void>();
let storageBound = false;

function ensureStorageListener() {
  if (storageBound || typeof window === "undefined") return;
  storageBound = true;
  window.addEventListener("storage", (e?: StorageEvent) => {
    if (e && e.key !== null && e.key !== VOTES_KEY) return;
    votesSnapshot = null;
    voteListeners.forEach((l) => l());
  });
}

function writeVotes(next: readonly string[]) {
  try { localStorage.setItem(VOTES_KEY, JSON.stringify(next)); } catch { return; }
  votesSnapshot = null;
  voteListeners.forEach((l) => l());
}

export function subscribeVotes(cb: () => void) {
  ensureStorageListener();
  voteListeners.add(cb);
  return () => { voteListeners.delete(cb); };
}

export function getVotesSnapshot(): readonly string[] {
  if (!votesSnapshot) {
    try {
      const raw = localStorage.getItem(VOTES_KEY);
      const arr: unknown = raw ? JSON.parse(raw) : [];
      votesSnapshot = Array.isArray(arr) ? arr.filter((x): x is string => typeof x === "string") : [];
    } catch { votesSnapshot = []; }
  }
  return votesSnapshot;
}

export function getServerVotes(): readonly string[] { return EMPTY_VOTES; }

export function rememberVote(id: string) {
  const cur = getVotesSnapshot();
  if (!cur.includes(id)) writeVotes([...cur, id]);
}

export function forgetVote(id: string) {
  const cur = getVotesSnapshot();
  if (cur.includes(id)) writeVotes(cur.filter((x) => x !== id));
}

export function pruneTempOfflineVotes() {
  const cur = getVotesSnapshot();
  const next = cur.filter((id) => !id.startsWith("offline-"));
  if (next.length !== cur.length) writeVotes(next);
}

export function notifySurveyUpdated(): void {
  if (typeof window !== "undefined") {
    try { window.dispatchEvent(new CustomEvent(SURVEY_UPDATED_EVENT)); } catch { /* noop */ }
  }
}

export async function fetchSuggestionsList(signal?: AbortSignal): Promise<SuggestionItem[] | null> {
  try {
    const voterKey = getClassKey().trim();
    const query = voterKey ? `?voterKey=${encodeURIComponent(voterKey)}` : "";
    const res = await fetch(`/api/suggestions${query}`, { signal, cache: "no-store" });
    if (!res.ok) return null;
    const j = await safeReadJson<{ ok?: boolean; items?: SuggestionItem[]; myVotes?: unknown[] }>(res);
    if (!j) return null;
    pruneTempOfflineVotes();
    if (Array.isArray(j.myVotes)) {
      for (const id of j.myVotes) if (typeof id === "string" && id.trim()) rememberVote(id.trim());
    }
    return Array.isArray(j.items) ? j.items.slice(0, 30) : null;
  } catch { return null; }
}

export async function fetchSurveySummary(signal?: AbortSignal): Promise<SurveyStats | null> {
  try {
    const res = await fetch("/api/survey", { signal, cache: "no-store" });
    if (!res.ok) return null;
    const j = await safeReadJson<{ ok?: boolean; count?: number; avg?: number; dist?: SurveyScoreDist }>(res);
    if (j && typeof j.count === "number" && typeof j.avg === "number" && j.count > 0) {
      return { count: j.count, avg: j.avg, dist: j.dist };
    }
    return null;
  } catch { return null; }
}

export async function postSuggestionItem(text: string): Promise<PostSuggestionResult> {
  const cleanText = text.trim().replace(/\s+/g, " ");
  const payload = { text: cleanText, voterKey: getClassKey() };
  const queueOptimistic = (): PostSuggestionResult => {
    const tempId = `offline-${Date.now()}`;
    enqueueOffline({ url: "/api/suggestions", method: "POST", body: payload });
    rememberVote(tempId);
    return { ok: true, queued: true, item: { id: tempId, text: cleanText, votes: 1, createdAt: new Date().toISOString(), isMine: true } };
  };
  let res: Response;
  try {
    res = await fetch("/api/suggestions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  } catch { return queueOptimistic(); }
  if (res.status === 429) return { ok: false, errorCode: 429, errorMessage: RATE_LIMIT_MSG };
  if (res.status >= 500) return queueOptimistic();
  if (!res.ok) {
    return { ok: false, errorCode: res.status, errorMessage: await readApiError(res, "الان ثبت نشد — کمی بعد دوباره امتحان کن") };
  }
  const j = await safeReadJson<{ ok?: boolean; item?: SuggestionItem; deduplicated?: boolean }>(res);
  if (j?.item?.id) rememberVote(j.item.id);
  return { ok: true, item: j?.item, deduplicated: Boolean(j?.deduplicated) };
}

export async function voteSuggestionItem(item: SuggestionItem): Promise<VoteMutationResult> {
  const payload = { id: item.id, voterKey: getClassKey() };
  const queueVote = (): VoteMutationResult => {
    enqueueOffline({ url: "/api/suggestions", method: "PUT", body: payload });
    rememberVote(item.id);
    return { ok: true, votes: item.votes + 1, voted: true, queued: true };
  };
  let res: Response;
  try {
    res = await fetch("/api/suggestions", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  } catch { return queueVote(); }
  if (res.status === 429) return { ok: false, errorCode: 429, errorMessage: RATE_LIMIT_MSG };
  if (res.status >= 500) return queueVote();
  if (!res.ok) return { ok: false, errorCode: res.status, errorMessage: await readApiError(res, "الان رأی ثبت نشد — کمی بعد دوباره امتحان کن") };
  const j = await safeReadJson<{ ok?: boolean; votes?: number }>(res);
  rememberVote(item.id);
  return { ok: true, votes: typeof j?.votes === "number" ? j.votes : item.votes + 1, voted: true };
}

export async function putSuggestionVote(item: SuggestionItem): Promise<number | null> {
  const result = await voteSuggestionItem(item);
  return result.ok && typeof result.votes === "number" ? result.votes : null;
}

export async function unvoteSuggestionItem(item: SuggestionItem): Promise<VoteMutationResult> {
  const payload = { id: item.id, voterKey: getClassKey() };
  let res: Response;
  try {
    res = await fetch("/api/suggestions", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  } catch { return { ok: false, errorMessage: "اتصال برقرار نیست — لغو رأی ثبت نشد" }; }
  if (res.status === 429) return { ok: false, errorCode: 429, errorMessage: RATE_LIMIT_MSG };
  if (!res.ok) return { ok: false, errorCode: res.status, errorMessage: await readApiError(res, "لغو رأی ممکن نشد — کمی بعد دوباره امتحان کن") };
  const j = await safeReadJson<{ ok?: boolean; votes?: number; voted?: boolean; lockedOwner?: boolean }>(res);
  if (j?.lockedOwner) return { ok: true, votes: j.votes ?? item.votes, voted: true, lockedOwner: true };
  forgetVote(item.id);
  return { ok: true, votes: typeof j?.votes === "number" ? j.votes : Math.max(0, item.votes - 1), voted: false };
}

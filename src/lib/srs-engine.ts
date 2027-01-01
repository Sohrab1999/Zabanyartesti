export const DAY_MS = 86_400_000;
export const RELEARN_MS = 10 * 60_000;
export const LEECH_LAPSES = 4;
export const MAX_INTERVAL_DAYS = 365;
export const MIN_EASE = 1.3;
export const DEFAULT_EASE = 2.5;

export type SrsGrade = 0 | 1 | 2;

export interface SrsState {
  ease: number;
  interval: number;
  reps: number;
  lapses: number;
  streak: number;
  dueAt: number;
  lastGrade: SrsGrade | null;
}

export function newState(now: number = Date.now()): SrsState {
  return {
    ease: DEFAULT_EASE,
    interval: 0,
    reps: 0,
    lapses: 0,
    streak: 0,
    dueAt: now,
    lastGrade: null,
  };
}

function clampInterval(days: number): number {
  return Math.min(Math.max(days, 0), MAX_INTERVAL_DAYS);
}

export function applyGrade(prev: SrsState | undefined, grade: SrsGrade, now: number = Date.now()): SrsState {
  const base: SrsState = prev ? { ...prev } : newState(now);

  if (grade === 0) {
    base.lapses = (base.lapses ?? 0) + 1;
    base.streak = 0;
    base.ease = Math.max(MIN_EASE, Math.round((base.ease - 0.2) * 100) / 100);
    base.interval = RELEARN_MS / DAY_MS;
    base.reps = (base.reps ?? 0) + 1;
    base.lastGrade = 0;
    base.dueAt = now + RELEARN_MS;
    return base;
  }

  base.reps = (base.reps ?? 0) + 1;
  base.lastGrade = grade;

  if (grade === 1) {
    base.ease = Math.max(MIN_EASE, Math.round((base.ease - 0.15) * 100) / 100);
    const next = base.interval <= 0 ? 0.25 : Math.max(base.interval * 1.2, 0.02);
    base.interval = clampInterval(next);
    base.streak = (base.streak ?? 0) + 1;
    base.dueAt = now + base.interval * DAY_MS;
    return base;
  }

  let next: number;
  if (base.interval <= 0) next = 1;
  else if (base.reps <= 2 && base.interval < 3) next = 3;
  else next = Math.max(base.interval * base.ease, base.interval + 1);
  base.interval = clampInterval(next);
  base.streak = (base.streak ?? 0) + 1;
  base.dueAt = now + base.interval * DAY_MS;
  return base;
}

export function previewIntervals(prev: SrsState | undefined, now: number = Date.now()): [number, number, number] {
  return ([0, 1, 2] as SrsGrade[]).map((g) => {
    const next = applyGrade(prev, g, now);
    return Math.max(0, next.dueAt - now);
  }) as [number, number, number];
}

export function isDue(state: SrsState | undefined, now: number = Date.now()): boolean {
  return !!state && state.dueAt <= now;
}

export function isNew(state: SrsState | undefined): boolean {
  return !state || state.reps === 0;
}

export function boxFromState(state: SrsState | undefined): number {
  if (!state) return 0;
  const d = state.interval;
  if (d >= 30) return 5;
  if (d >= 14) return 4;
  if (d >= 7) return 3;
  if (d >= 3) return 2;
  if (d >= 1) return 1;
  return 0;
}

export function isLeech(state: SrsState | undefined): boolean {
  return !!state && state.lapses >= LEECH_LAPSES;
}

export function mergeStates(a: SrsState | undefined, b: SrsState | undefined): SrsState | undefined {
  if (!a) return b ? sanitize(b) : undefined;
  if (!b) return sanitize(a);
  let w = a;
  if (b.reps !== a.reps) w = b.reps > a.reps ? b : a;
  else if (b.interval !== a.interval) w = b.interval > a.interval ? b : a;
  else if (b.dueAt !== a.dueAt) w = b.dueAt > a.dueAt ? b : a;
  const merged: SrsState = {
    ...sanitize(w)!,
    reps: Math.min(Math.max(a.reps, b.reps), 99_999),
    lapses: Math.min(Math.max(a.lapses, b.lapses), 99_999),
    streak: Math.min(Math.max(a.streak, b.streak), 99_999),
    ease: Math.min(a.ease, b.ease),
  };
  return merged;
}

export function sanitize(s: Partial<SrsState> | null | undefined): SrsState | undefined {
  if (!s || typeof s !== "object") return undefined;
  const num = (v: unknown, fallback: number): number => {
    const n = typeof v === "number" ? v : Number(v);
    return Number.isFinite(n) ? n : fallback;
  };
  const dueAt = num(s.dueAt, Date.now());
  return {
    ease: Math.min(3.5, Math.max(MIN_EASE, num(s.ease, DEFAULT_EASE))),
    interval: clampInterval(num(s.interval, 0)),
    reps: Math.min(99_999, Math.max(0, Math.floor(num(s.reps, 0)))),
    lapses: Math.min(99_999, Math.max(0, Math.floor(num(s.lapses, 0)))),
    streak: Math.min(99_999, Math.max(0, Math.floor(num(s.streak, 0)))),
    dueAt: dueAt > 0 && dueAt < 1e13 ? dueAt : Date.now(),
    lastGrade:
      s.lastGrade === 0 || s.lastGrade === 1 || s.lastGrade === 2
        ? (s.lastGrade as SrsGrade)
        : null,
  };
}

export function formatInterval(ms: number): string {
  const fa = (n: number) => Math.round(n).toLocaleString("fa-IR");
  if (ms < 60_000) return "لحظه‌ای";
  if (ms < 3_600_000) return `${fa(ms / 60_000)} دقیقه`;
  if (ms < DAY_MS) return `${fa(ms / 3_600_000)} ساعت`;
  const days = ms / DAY_MS;
  if (days < 31) return `${fa(days)} روز`;
  if (days < 365) return `${fa(days / 30)} ماه`;
  return `${fa(days / 365)} سال`;
}

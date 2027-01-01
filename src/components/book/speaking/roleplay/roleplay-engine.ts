import type { Conversation, ConversationLine } from "@/data/types";
import { onceEnd, toneCls } from "@/lib/speaking-audio-utils";

export { onceEnd, toneCls };

export type Phase = "pick" | "role" | "play" | "done";
export type Role = "A" | "B" | "listen";
export type RecState = "idle" | "recording" | "processing";
export type AnswerMode = "speak" | "type";

/** نتیجهٔ یک خط از نقش کاربر — skip یعنی null */
export interface LineResult {
  score: number;
  heard: string;
  isFallback?: boolean;
  fallbackMessage?: string | null;
}

export interface RoleplaySummary {
  isListen: boolean;
  userLineCount: number;
  scoredCount: number;
  avg: number | null;
  greatCount: number;
  goodCount: number;
  skipped: number;
}

export interface RoleplayScopedState {
  bookId: string | null;
  phase: Phase;
  conversation: Conversation | null;
  role: Role;
  turn: number;
  results: (LineResult | null)[];
  speakingIdx: number | null;
  answerMode: AnswerMode;
  typedInput: string;
}

export const EMPTY_ROLEPLAY_RESULTS: (LineResult | null)[] = [];
export const MAX_RECORD_MS = 7000;
/** سقف ضبط + حاشیه — برای سازگاری عقب‌رو در تست‌ها */
export const AUTO_STOP_MS = MAX_RECORD_MS + 400;

export function emptyRoleplayState(bookId: string | null): RoleplayScopedState {
  return {
    bookId, phase: "pick", conversation: null, role: "A", turn: 0,
    results: EMPTY_ROLEPLAY_RESULTS, speakingIdx: null, answerMode: "speak", typedInput: "",
  };
}

export function withRoleplayLineResult(
  results: (LineResult | null)[],
  index: number,
  value: LineResult | null,
): (LineResult | null)[] {
  const copy = [...results];
  copy[index] = value;
  return copy;
}

/** حروف آواتار دایره‌ای از نام گوینده — هم‌الگوی texts-view */
export function initialsOf(speaker: string): string {
  return speaker.replace("Ms. ", "").replace("Mr. ", "").slice(0, 2);
}

export function isRoleUserLine(role: Role, index: number): boolean {
  return role !== "listen" && index % 2 === (role === "B" ? 1 : 0);
}

export function speakerNamesByParity(lines: ConversationLine[], parity: number): string {
  const names: string[] = [];
  lines.forEach((l, i) => {
    if (i % 2 === parity && !names.includes(l.speaker)) names.push(l.speaker);
  });
  return names.join(" · ");
}

export function summarizeRoleplayResults(
  linesLength: number,
  role: Role,
  results: (LineResult | null)[],
): RoleplaySummary {
  const isListen = role === "listen";
  const userParity = role === "B" ? 1 : 0;
  let userLineCount = 0;
  if (!isListen) {
    for (let i = 0; i < linesLength; i += 1) {
      if (i % 2 === userParity) userLineCount += 1;
    }
  }
  const scored = results.filter((r): r is LineResult => r !== null);
  const avg = scored.length > 0 ? Math.round(scored.reduce((s, r) => s + r.score, 0) / scored.length) : null;
  const greatCount = scored.filter((r) => r.score >= 85).length;
  const goodCount = scored.filter((r) => r.score >= 60 && r.score < 85).length;
  const skipped = Math.max(0, userLineCount - scored.length);
  return { isListen, userLineCount, scoredCount: scored.length, avg, greatCount, goodCount, skipped };
}

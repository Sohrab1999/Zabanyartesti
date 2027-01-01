import { extractEnglishForSpeech } from "./tutor-helpers";

export interface ParsedMessageLine {
  kind: "en" | "fa";
  text: string;
}

export interface ParsedAssistantMessage {
  lines: ParsedMessageLine[];
  englishLines: string[];
  persianLines: string[];
  coachTip: string | null;
  speechText: string;
}

const TIP_MARKER = "\uD83D\uDCA1";
const LEADING_TIP_PREFIX = /^[\s:：–—-]+/;

function isEnglishLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  const latinCount = (trimmed.match(/[a-zA-Z]/g) ?? []).length;
  const persianCount = (trimmed.match(/[\u0600-\u06FF]/g) ?? []).length;
  if (latinCount < 3) return false;
  return latinCount >= persianCount;
}

function cleanCoachTip(raw: string): string | null {
  const cleaned = raw
    .replaceAll(TIP_MARKER, " ")
    .replace(LEADING_TIP_PREFIX, "")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned.length > 0 ? cleaned : null;
}

/**
 * Splits a bilingual AI tutor/persona response into ordered English/Persian lines,
 * a separated Persian CoachTip (if marked with the coach-tip delimiter), and clean
 * English text suitable for TTS pronunciation.
 */
export function parseCoachMessage(content: string): ParsedAssistantMessage {
  const raw = (content ?? "").trim();
  if (!raw) {
    return {
      lines: [],
      englishLines: [],
      persianLines: [],
      coachTip: null,
      speechText: "",
    };
  }

  const markerIdx = raw.indexOf(TIP_MARKER);
  const mainBody = (markerIdx >= 0 ? raw.slice(0, markerIdx) : raw).trim();
  const rawTip = markerIdx >= 0 ? raw.slice(markerIdx + TIP_MARKER.length) : "";
  const coachTip = cleanCoachTip(rawTip);

  const lines: ParsedMessageLine[] = [];
  const englishLines: string[] = [];
  const persianLines: string[] = [];

  for (const part of mainBody.split("\n")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if (isEnglishLine(trimmed)) {
      lines.push({ kind: "en", text: trimmed });
      englishLines.push(trimmed);
    } else {
      lines.push({ kind: "fa", text: trimmed });
      persianLines.push(trimmed);
    }
  }

  const extracted = mainBody ? extractEnglishForSpeech(mainBody) : "";
  const hasLatin = /[a-zA-Z]{2,}/.test(extracted);
  const speechText = hasLatin
    ? extracted
    : englishLines.length > 0
      ? englishLines.slice(0, 6).join(". ")
      : "";

  return {
    lines,
    englishLines,
    persianLines,
    coachTip,
    speechText,
  };
}

export interface ChatTurnMsg {
  role: "user" | "assistant";
  content: string;
  failed?: boolean;
}

export function markLastUserFailed<T extends ChatTurnMsg>(list: T[]): T[] {
  const idx = list.length - 1;
  if (idx < 0 || list[idx].role !== "user") return list;
  const copy = [...list];
  copy[idx] = { ...copy[idx], failed: true };
  return copy;
}

export function buildRetryPayload<T extends ChatTurnMsg>(list: T[]): T[] | null {
  let idx = -1;
  for (let i = list.length - 1; i >= 0; i -= 1) {
    if (list[i].role === "user" && list[i].failed) {
      idx = i;
      break;
    }
  }
  if (idx < 0) return null;
  const base = list.slice(0, idx);
  return [...base, { ...list[idx], failed: false }];
}


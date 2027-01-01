import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export const TEXT_MIN = 3;
export const TEXT_MAX = 140;
export const KEY_MIN = 8;
export const KEY_MAX = 64;
export const ID_MAX = 64;
export const TOP_LIMIT = 30;

export function cleanKey(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const k = v.trim();
  return k.length >= KEY_MIN && k.length <= KEY_MAX ? k : null;
}

export function cleanSuggestionId(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const id = v.trim();
  return id.length > 0 && id.length <= ID_MAX ? id : null;
}

export function normalizeSuggestionText(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim().replace(/\s+/g, " ");
  return t.length >= TEXT_MIN && t.length <= TEXT_MAX ? t : null;
}

export interface SuggestionApiItem {
  id: string;
  text: string;
  votes: number;
  createdAt: string;
  isMine: boolean;
}

export function toSuggestionItem(
  r: { id: string; text: string; votes: number; createdAt: Date; ownerKey: string },
  voterKey: string | null,
): SuggestionApiItem {
  return {
    id: r.id,
    text: r.text,
    votes: r.votes,
    createdAt: r.createdAt.toISOString(),
    isMine: Boolean(voterKey && r.ownerKey === voterKey),
  };
}

export async function readJsonBody<T>(req: NextRequest): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}

export function badRequest(error: string) {
  return NextResponse.json({ error }, { status: 400 });
}

import type { Schema } from "@google/genai";
import type { BoundedCache } from "./ai-guard";
import type { ApiGuardRule } from "./with-guard";

export const AI_QUOTA_REMAINING_HEADER = "X-AI-Quota-Remaining";
export const AI_QUOTA_LIMIT_HEADER = "X-AI-Quota-Limit";

export interface QuotaHeaderInfo {
  remaining: number;
  limit: number;
}

export type AiChatMessage = { role: "user" | "assistant"; content: string };

export interface ZaiClientLike {
  chat: {
    completions: {
      create(args: {
        messages: AiChatMessage[];
        thinking?: { type: "disabled" | "enabled" };
        responseMimeType?: string;
        responseSchema?: Schema;
      }): Promise<{
        choices?: Array<{ message?: { content?: string | null } }>;
      }>;
    };
  };
  images: {
    generations: {
      create(args: { prompt: string; size?: string }): Promise<{ data?: Array<{ base64?: string | null }> }>;
    };
  };
}

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; status?: number };

export interface AiPipelineConfig<TInput, TOutput> {
  guard: ApiGuardRule;
  parseBodyError?: string;
  parseInput: (body: unknown) => ValidationResult<TInput>;
  cache?: {
    store: BoundedCache;
    keyOf: (input: TInput) => string;
    deserialize?: (raw: string, input: TInput) => TOutput | null;
    serialize?: (output: TOutput) => string;
  };
  readCache?: (input: TInput) => TOutput | null;
  writeCache?: (input: TInput, output: TOutput) => void;
  quota?: { scope: string; limit: number; error: string; includeRetryAfter?: boolean };
  buildMessages?: (input: TInput) => AiChatMessage[];
  responseMimeType?: string;
  responseSchema?: Schema;
  parseOutput?: (raw: string, input: TInput) => Promise<TOutput | null> | TOutput | null;
  retry?: { maxAttempts?: number; nudgePrompt: string };
  swallowModelError?: boolean;
  runModel?: (zai: ZaiClientLike, input: TInput) => Promise<ValidationResult<TOutput>>;
  fallback?: (input: TInput) => Promise<TOutput | null> | TOutput | null;
  formatResponse: (output: TOutput, cached: boolean) => Record<string, unknown>;
  emptyError: { message: string; status?: number };
  serverError: { message: string; status?: number };
  logLabel: string;
}

export function secondsToTehranMidnight(nowMs: number = Date.now()): number {
  const tehranOffsetMs = 3.5 * 60 * 60 * 1000;
  const msIntoDay = (nowMs + tehranOffsetMs) % 86_400_000;
  return Math.max(1, Math.ceil((86_400_000 - msIntoDay) / 1000));
}

export function extractJsonObject(raw: string): unknown | null {
  if (!raw || typeof raw !== "string") return null;
  const match = /\{[\s\S]*\}/.exec(raw);
  if (!match) return null;
  try {
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}

export function parseAiJson<T>(raw: string, transform: (parsed: unknown) => T | null): T | null {
  const parsed = extractJsonObject(raw);
  if (parsed === null) return null;
  try {
    return transform(parsed);
  } catch {
    return null;
  }
}

export function buildQuotaHeaders(info: QuotaHeaderInfo | null): Record<string, string> {
  if (!info) return {};
  return {
    [AI_QUOTA_REMAINING_HEADER]: String(Math.max(0, info.remaining)),
    [AI_QUOTA_LIMIT_HEADER]: String(Math.max(1, info.limit)),
  };
}

export function readPipelineCache<TInput, TOutput>(
  config: AiPipelineConfig<TInput, TOutput>,
  input: TInput,
): { hit: TOutput | null; cacheKey: string | null } {
  if (config.readCache) {
    return { hit: config.readCache(input), cacheKey: null };
  }
  if (!config.cache) return { hit: null, cacheKey: null };
  const cacheKey = config.cache.keyOf(input);
  const cachedRaw = config.cache.store.get(cacheKey);
  if (cachedRaw === undefined) return { hit: null, cacheKey };
  const hit = config.cache.deserialize
    ? config.cache.deserialize(cachedRaw, input)
    : (cachedRaw as unknown as TOutput);
  return { hit, cacheKey };
}

export function writePipelineCache<TInput, TOutput>(
  config: AiPipelineConfig<TInput, TOutput>,
  input: TInput,
  output: TOutput,
  cacheKey: string | null,
): void {
  if (config.writeCache) {
    config.writeCache(input, output);
  } else if (config.cache && cacheKey !== null) {
    const serialized = config.cache.serialize
      ? config.cache.serialize(output)
      : typeof output === "string"
        ? output
        : JSON.stringify(output);
    config.cache.store.set(cacheKey, serialized);
  }
}

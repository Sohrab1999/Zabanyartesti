import type { VoiceAccent } from "./voice-helpers";

/**
 * مانیفست و حل‌گر مسیر فایل‌های صوتی ازپیش‌تولیدشده (Option 2 — فایل‌های استاتیک سبک Opus/WAV).
 * تابع هش خالص JS است تا در مرورگر، Node/Bun و اسکریپت Python نتیجهٔ یکسان تولید کند.
 */

export interface StaticAudioManifest {
  version: number;
  model?: string;
  generatedAt?: string;
  format?: string;
  /** نگاشت کلید `<accent>:<hash>` به مسیر نسبی داخل `/audio/` (مثلاً `uk/a1b2c3d4.opus`) */
  files: Record<string, string>;
}

export interface StaticAudioStats {
  available: boolean;
  count: number;
  model: string | null;
  generatedAt: string | null;
}

const EMPTY_MANIFEST: StaticAudioManifest = { version: 1, files: {} };

let cachedManifest: StaticAudioManifest | null = null;
let manifestPromise: Promise<StaticAudioManifest> | null = null;

/** نرمال‌سازی یکسان متن برای تولید کلید هش پایدار بین کلاینت و اسکریپت تولید */
export function normalizeStaticAudioText(raw: string): string {
  return raw.replace(/\s+/g, " ").trim().toLowerCase();
}

/** هش FNV-1a دوگانهٔ ۳۲ بیتی (۱۶ رقم هگز) بدون وابستگی به node:crypto */
export function hashStaticAudioKey(accent: VoiceAccent, text: string): string {
  const input = `${accent}|${normalizeStaticAudioText(text)}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code ^ (i & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, "0")}${(h2 >>> 0).toString(16).padStart(8, "0")}`;
}

export function buildStaticAudioLookupKey(accent: VoiceAccent, text: string): string {
  return `${accent}:${hashStaticAudioKey(accent, text)}`;
}

export function resetStaticAudioManifestCache(): void {
  cachedManifest = null;
  manifestPromise = null;
}

export async function loadStaticAudioManifest(): Promise<StaticAudioManifest> {
  if (cachedManifest) return cachedManifest;
  if (typeof window === "undefined" || typeof fetch !== "function") return EMPTY_MANIFEST;
  if (!manifestPromise) {
    manifestPromise = fetch("/audio/manifest.json", { cache: "no-cache" })
      .then(async (res) => {
        if (!res.ok) return EMPTY_MANIFEST;
        const json = (await res.json()) as Partial<StaticAudioManifest>;
        if (!json || typeof json.files !== "object" || json.files === null) return EMPTY_MANIFEST;
        return {
          version: Number(json.version) || 1,
          model: typeof json.model === "string" ? json.model : undefined,
          generatedAt: typeof json.generatedAt === "string" ? json.generatedAt : undefined,
          format: typeof json.format === "string" ? json.format : undefined,
          files: json.files,
        };
      })
      .catch(() => EMPTY_MANIFEST)
      .then((manifest) => {
        cachedManifest = manifest;
        return manifest;
      });
  }
  return manifestPromise;
}

/** برگرداندن مسیر `/audio/...` در صورت وجود فایل ازپیش‌تولیدشده برای `(accent, text)` */
export async function resolveStaticAudioUrl(
  accent: VoiceAccent,
  text: string,
): Promise<string | null> {
  if (!normalizeStaticAudioText(text)) return null;
  const manifest = await loadStaticAudioManifest();
  const rel = manifest.files[buildStaticAudioLookupKey(accent, text)];
  if (!rel || typeof rel !== "string" || rel.includes("..")) return null;
  const cleanRel = rel.replace(/^\/+/, "");
  return `/audio/${cleanRel}`;
}

export async function getStaticAudioStats(): Promise<StaticAudioStats> {
  const manifest = await loadStaticAudioManifest();
  const count = Object.keys(manifest.files).length;
  return {
    available: count > 0,
    count,
    model: manifest.model ?? null,
    generatedAt: manifest.generatedAt ?? null,
  };
}

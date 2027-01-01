/**
 * لایهٔ خواندن و چرخش فایل‌های لاگ KPI (`data/kpi-events.jsonl` + `dev.log` و آرشیوهای فشرده).
 * شامل کش دائمی در حافظه برای آرشیوهای `.gz` و حذف تکراری‌ها (deduplication) بین دو منبع.
 */

import {
  closeSync,
  copyFileSync,
  openSync,
  readdirSync,
  readFileSync,
  readSync,
  statSync,
  truncateSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";
import { getKpiEventsPath } from "./event-writer";
import type { ClientLogEvent, ParsedClientLogEvent } from "./types";

const LOG_PATH = join(process.cwd(), "dev.log");
const MAX_TAIL_BYTES = 48 * 1024 * 1024;
const KEEP_ARCHIVES = 7;

const ARCHIVE_CACHE = new Map<string, ParsedClientLogEvent[]>();

export function parseClientLogLine(raw: string): ParsedClientLogEvent | null {
  const line = raw.trim();
  if (line.length === 0 || line[0] !== "{") return null;
  try {
    const e = JSON.parse(line) as ClientLogEvent;
    if (e.route !== "client-log") return null;
    if (!e.t || !e.message) return null;
    const ts = Date.parse(e.t);
    if (!Number.isFinite(ts)) return null;
    return { ts, event: e };
  } catch {
    return null;
  }
}

function readArchiveEventsCached(dir: string, fileName: string): ParsedClientLogEvent[] {
  const cacheKey = `${dir}/${fileName}`;
  const cached = ARCHIVE_CACHE.get(cacheKey);
  if (cached) return cached;

  const parsed: ParsedClientLogEvent[] = [];
  try {
    const rawGz = readFileSync(join(/*turbopackIgnore: true*/ dir, fileName));
    const text = gunzipSync(rawGz).toString("utf8");
    for (const line of text.split("\n")) {
      const item = parseClientLogLine(line);
      if (item) parsed.push(item);
    }
    ARCHIVE_CACHE.set(cacheKey, parsed);
  } catch {
    /* آرشیو خراب — نادیده گرفته می‌شود */
  }
  return parsed;
}

export function clearArchiveCache(): void {
  ARCHIVE_CACHE.clear();
}

function readLiveFileTail(filePath: string): string {
  const st = statSync(filePath);
  if (st.size <= MAX_TAIL_BYTES) return readFileSync(filePath, "utf8");
  const fd = openSync(filePath, "r");
  try {
    const buf = Buffer.alloc(MAX_TAIL_BYTES);
    readSync(fd, buf, 0, MAX_TAIL_BYTES, st.size - MAX_TAIL_BYTES);
    const text = buf.toString("utf8");
    const firstNl = text.indexOf("\n");
    return firstNl >= 0 ? text.slice(firstNl + 1) : text;
  } finally {
    closeSync(fd);
  }
}

function dedupeKeyOf(e: ClientLogEvent): string {
  if (typeof e.requestId === "string" && e.requestId.trim().length > 0) {
    return `req:${e.requestId.trim()}`;
  }
  const ex = e.extra ?? {};
  return `evt:${e.t ?? ""}|${e.message ?? ""}|${ex.game ?? ""}|${ex.book ?? ""}|${ex.level ?? ""}|${ex.duration ?? ""}|${ex.wrong ?? ""}`;
}

function collectFromSource(
  dir: string,
  livePath: string,
  archivePattern: RegExp,
  sinceMs: number,
  out: ClientLogEvent[],
  seen: Set<string>,
): void {
  const pushItem = (item: ParsedClientLogEvent | null) => {
    if (!item || item.ts < sinceMs) return;
    const key = dedupeKeyOf(item.event);
    if (seen.has(key)) return;
    seen.add(key);
    out.push(item.event);
  };

  try {
    const archives = readdirSync(/*turbopackIgnore: true*/ dir)
      .filter((f) => archivePattern.test(f))
      .sort();
    const activeKeys = new Set(archives.map((f) => `${dir}/${f}`));
    for (const key of ARCHIVE_CACHE.keys()) {
      if (key.startsWith(`${dir}/`) && archivePattern.test(key.slice(dir.length + 1)) && !activeKeys.has(key)) {
        ARCHIVE_CACHE.delete(key);
      }
    }
    for (const f of archives) {
      for (const item of readArchiveEventsCached(dir, f)) pushItem(item);
    }
  } catch {
    /* بدون آرشیو */
  }

  try {
    const text = readLiveFileTail(livePath);
    for (const line of text.split("\n")) pushItem(parseClientLogLine(line));
  } catch {
    /* فایل زنده موجود نیست */
  }
}

/** خواندن ادغام‌شده و بدون تکرار رویدادهای `client-log` از `data/kpi-events.jsonl` و `dev.log` */
export function readClientLogEvents(sinceMs: number): ClientLogEvent[] {
  const out: ClientLogEvent[] = [];
  const seen = new Set<string>();

  const kpiPath = getKpiEventsPath();
  const kpiDir = dirname(kpiPath);
  const kpiBase = (kpiPath.split("/").pop() ?? "kpi-events.jsonl").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  collectFromSource(kpiDir, kpiPath, new RegExp(`^${kpiBase}\\..+\\.jsonl\\.gz$`), sinceMs, out, seen);

  collectFromSource(process.cwd(), LOG_PATH, /^dev\.log\..+\.log\.gz$/, sinceMs, out, seen);

  return out;
}

export function rotateLogIfNeeded(
  maxBytes = 8 * 1024 * 1024,
  onRotated?: () => void,
): string | null {
  try {
    const st = statSync(LOG_PATH);
    if (st.size <= maxBytes) return null;
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
    const plain = join(process.cwd(), `dev.log.${stamp}.log`);
    const gz = `${plain}.gz`;
    copyFileSync(LOG_PATH, plain);
    writeFileSync(gz, gzipSync(readFileSync(plain)));
    unlinkSync(plain);
    truncateSync(LOG_PATH, 0);

    const archives = readdirSync(/*turbopackIgnore: true*/ process.cwd())
      .filter((f) => /^dev\.log\..+\.log\.gz$/.test(f))
      .sort()
      .reverse();
    for (const f of archives.slice(KEEP_ARCHIVES)) {
      try {
        unlinkSync(join(/*turbopackIgnore: true*/ process.cwd(), f));
        ARCHIVE_CACHE.delete(`${process.cwd()}/${f}`);
      } catch {
        /* noop */
      }
    }
    onRotated?.();
    return gz.split("/").pop() ?? gz;
  } catch {
    return null;
  }
}

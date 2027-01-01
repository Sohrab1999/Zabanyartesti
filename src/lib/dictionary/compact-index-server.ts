/**
 * بارگذار سمت سرور ایندکس فشردهٔ ازپیش‌ساخته (فاز ۶ — گام ۶.۱).
 * به جای لود کامل ۱۱ کتاب، ریدینگ‌ها و مکالمات در حافظه، نسخهٔ فشردهٔ JSON را در <۴۰ms می‌خواند.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import {
  COMPACT_INDEX_VERSION,
  decodeCompactServerSnapshot,
  type CompactOfflineBundle,
  type CompactServerSnapshot,
} from "./compact-index-codec";
import { decodeCompactOfflineBundle } from "./compact-offline-search";
import type { FastSuggestIndex } from "./fast-suggest-index";
import type { AggregatedIndex } from "./local-aggregator-suggest";

export const SERVER_COMPACT_INDEX_REL = "public/data/dict-compact-index.json";
export const OFFLINE_SUGGEST_BUNDLE_REL = "public/data/dict-offline-suggest.json";

const isBypassed = () => process.env.DICT_BYPASS_COMPACT_INDEX === "1";

/** خواندن ایندکس کامل فشردهٔ سرور برای کاهش چشمگیر رم و حذف تأخیر Cold Start */
export async function readPrebuiltServerIndex(): Promise<AggregatedIndex | null> {
  if (isBypassed()) return null;
  try {
    const raw = await readFile(join(process.cwd(), SERVER_COMPACT_INDEX_REL), "utf8");
    const parsed = JSON.parse(raw) as CompactServerSnapshot;
    if (!parsed || parsed.version !== COMPACT_INDEX_VERSION || !Array.isArray(parsed.entries) || parsed.entries.length < 4000) {
      return null;
    }
    return decodeCompactServerSnapshot(parsed);
  } catch {
    return null;
  }
}

/** خواندن بستهٔ سبک پیشنهاددهنده برای پاسخ‌دهی سریع‌تر و بدون لود ماژول‌های کتاب */
export async function readPrebuiltFastSuggestIndex(): Promise<FastSuggestIndex | null> {
  if (isBypassed()) return null;
  try {
    const raw = await readFile(join(process.cwd(), OFFLINE_SUGGEST_BUNDLE_REL), "utf8");
    const parsed = JSON.parse(raw) as CompactOfflineBundle;
    if (!parsed || parsed.v !== COMPACT_INDEX_VERSION || !Array.isArray(parsed.e) || parsed.e.length < 4000) {
      return null;
    }
    const decoded = decodeCompactOfflineBundle(parsed);
    return {
      byHead: decoded.byHead,
      irregularToBase: decoded.irregularToBase,
      list: decoded.list,
      persianCandidates: decoded.persianCandidates,
    };
  } catch {
    return null;
  }
}

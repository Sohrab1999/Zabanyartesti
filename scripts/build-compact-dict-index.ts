/**
 * اسکریپت ساخت ایندکس فشردهٔ ازپیش‌ساختهٔ دیکشنری ۱۱ کتاب (فاز ۶ — گام ۶.۱).
 * خروجی‌ها:
 *  - public/data/dict-compact-index.json   (اسنپ‌شات کامل سرور — حذف لود ۱۱ کتاب و ریدینگ‌ها در زمان اجرا)
 *  - public/data/dict-offline-suggest.json (بستهٔ فوق‌سبک جست‌وجو و پیشنهاد آفلاین کلاینت)
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { performance } from "node:perf_hooks";
import {
  encodeCompactOfflineBundle,
  encodeCompactServerSnapshot,
} from "../src/lib/dictionary/compact-index-codec";
import {
  OFFLINE_SUGGEST_BUNDLE_REL,
  SERVER_COMPACT_INDEX_REL,
} from "../src/lib/dictionary/compact-index-server";
import { buildFreshLocalUniversalIndex } from "../src/lib/dictionary/local-aggregator";
import { ensureWordAtlasIndex } from "../src/lib/word-atlas/resolver";

async function main(): Promise<void> {
  process.env.DICT_BYPASS_COMPACT_INDEX = "1";
  const t0 = performance.now();
  await Promise.race([
    ensureWordAtlasIndex().catch(() => undefined),
    new Promise<void>((r) => setTimeout(r, 12_000)),
  ]);
  const idx = await buildFreshLocalUniversalIndex();

  const serverSnap = encodeCompactServerSnapshot(idx);
  const offlineBundle = encodeCompactOfflineBundle(idx);

  const serverOut = join(process.cwd(), SERVER_COMPACT_INDEX_REL);
  const offlineOut = join(process.cwd(), OFFLINE_SUGGEST_BUNDLE_REL);
  await mkdir(dirname(serverOut), { recursive: true });

  const serverJson = JSON.stringify(serverSnap);
  const offlineJson = JSON.stringify(offlineBundle);
  await Promise.all([
    writeFile(serverOut, serverJson, "utf8"),
    writeFile(offlineOut, offlineJson, "utf8"),
  ]);

  const elapsedMs = Math.round(performance.now() - t0);
  const serverKb = (Buffer.byteLength(serverJson, "utf8") / 1024).toFixed(1);
  const offlineKb = (Buffer.byteLength(offlineJson, "utf8") / 1024).toFixed(1);
  console.log(
    `[dict-index] Built ${serverSnap.entryCount} entries in ${elapsedMs}ms -> server=${serverKb}KB, offline=${offlineKb}KB`,
  );
}

main().catch((err) => {
  console.error("[dict-index] Build failed:", err);
  process.exit(1);
});

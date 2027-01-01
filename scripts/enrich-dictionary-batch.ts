/**
 * اسکریپت دسته‌ای غنی‌سازی مدخل‌های ناقص دیکشنری و ذخیرهٔ دائمی (Generate Once, Serve Forever — فاز ۵).
 *
 * نحوهٔ اجرا:
 *   npx tsx scripts/enrich-dictionary-batch.ts --dry-run --limit=15
 *   npx tsx scripts/enrich-dictionary-batch.ts --limit=10 --output=db
 *   npx tsx scripts/enrich-dictionary-batch.ts --words=protect,achieve --output=json
 */

import fs from "node:fs";
import path from "node:path";
import { getDictionaryCoverageSummary, runBatchEnrichment } from "../src/lib/dictionary/batch-enrich";

interface CliOptions {
  limit: number;
  dryRun: boolean;
  output: "db" | "json";
  words?: string[];
}

function parseArgs(argv: string[]): CliOptions {
  let limit = 10;
  let dryRun = false;
  let output: "db" | "json" = "db";
  let words: string[] | undefined;

  for (const arg of argv) {
    if (arg === "--dry-run") dryRun = true;
    else if (arg.startsWith("--limit=")) {
      const n = Number(arg.slice("--limit=".length));
      if (Number.isFinite(n) && n >= 1) limit = Math.min(50, Math.floor(n));
    } else if (arg === "--output=json") {
      output = "json";
    } else if (arg === "--output=db") {
      output = "db";
    } else if (arg.startsWith("--words=")) {
      words = arg
        .slice("--words=".length)
        .split(",")
        .map((w) => w.trim())
        .filter(Boolean);
    }
  }
  return { limit, dryRun, output, words };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const summary = await getDictionaryCoverageSummary(opts.limit);
  console.log("[dict-batch] Coverage summary:", {
    totalLocal: summary.totalLocal,
    coreLayerCount: summary.coreLayerCount,
    permanentlyEnrichedCount: summary.permanentlyEnrichedCount,
  });

  const result = await runBatchEnrichment({
    limit: opts.limit,
    words: opts.words,
    dryRun: opts.dryRun,
    persistToDb: opts.output === "db",
  });

  console.log("[dict-batch] Result:", {
    dryRun: result.dryRun,
    candidates: result.candidates,
    enrichedCount: result.enriched.length,
    failedCount: result.failed.length,
  });

  if (!opts.dryRun && opts.output === "json" && result.entries?.length) {
    const outPath = path.resolve(process.cwd(), "data/dictionary-enriched-snapshot.json");
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    let existing: Record<string, unknown> = {};
    if (fs.existsSync(outPath)) {
      try { existing = JSON.parse(fs.readFileSync(outPath, "utf8")) as Record<string, unknown>; } catch { existing = {}; }
    }
    for (const entry of result.entries) existing[entry.headword] = entry;
    fs.writeFileSync(outPath, JSON.stringify(existing, null, 2), "utf8");
    console.log(`[dict-batch] Saved snapshot to ${outPath}`);
  }
}

main().catch((err) => {
  console.error("[dict-batch] Fatal error:", err);
  process.exit(1);
});

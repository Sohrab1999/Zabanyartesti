/**
 * اسکریپت CLI همگام‌سازی آفلاین تصاویر واژگان منطبق در `public/atlas/`
 * نحوهٔ اجرا:
 *   npx tsx scripts/sync-word-atlas-images.ts --dry-run
 *   npx tsx scripts/sync-word-atlas-images.ts --limit=25
 *   npx tsx scripts/sync-word-atlas-images.ts --full
 */

import fs from "node:fs/promises";
import path from "node:path";
import { BOOKS, loadBookData } from "../src/data/books/registry";
import {
  buildAtlasUrls,
  ensureWordAtlasIndex,
  resolveWordAtlasMedia,
} from "../src/lib/word-atlas/resolver";

export interface SyncManifestItem {
  slug: string;
  headword: string;
  books: string[];
  thumbPath: string;
  imagePath: string;
}

/** استخراج تمام اسلاگ‌های یکتای منطبق در ۱۱ کتاب برنامه */
export async function collectBookAtlasSlugs(): Promise<SyncManifestItem[]> {
  await ensureWordAtlasIndex();
  const slugMap = new Map<string, { headword: string; books: Set<string> }>();

  for (const book of BOOKS) {
    const data = await loadBookData(book.id);
    for (const v of data.vocab.all) {
      const match = resolveWordAtlasMedia(v.word);
      if (!match) continue;
      const existing = slugMap.get(match.atlasSlug);
      if (existing) {
        existing.books.add(book.id);
      } else {
        slugMap.set(match.atlasSlug, {
          headword: match.headword,
          books: new Set([book.id]),
        });
      }
    }
  }

  return [...slugMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([slug, info]) => ({
      slug,
      headword: info.headword,
      books: [...info.books],
      thumbPath: `/atlas/thumb/${slug}.webp`,
      imagePath: `/atlas/img/${slug}.webp`,
    }));
}

async function downloadFileIfMissing(url: string, destFile: string): Promise<"downloaded" | "skipped" | "failed"> {
  try {
    await fs.access(destFile);
    return "skipped";
  } catch {
    // فایل هنوز دانلود نشده است
  }
  try {
    const res = await fetch(url);
    if (!res.ok) return "failed";
    const buf = Buffer.from(await res.arrayBuffer());
    await fs.writeFile(destFile, buf);
    return "downloaded";
  } catch {
    return "failed";
  }
}

async function runCli() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const includeFull = args.includes("--full");
  const limitArg = args.find((a) => a.startsWith("--limit="));
  const limit = limitArg ? Math.max(1, Number.parseInt(limitArg.split("=")[1] ?? "0", 10)) : Infinity;

  const rootDir = process.cwd();
  const atlasDir = path.join(rootDir, "public", "atlas");
  const thumbDir = path.join(atlasDir, "thumb");
  const imgDir = path.join(atlasDir, "img");

  await fs.mkdir(thumbDir, { recursive: true });
  if (includeFull) await fs.mkdir(imgDir, { recursive: true });

  const items = await collectBookAtlasSlugs();
  const manifestPath = path.join(atlasDir, "local-manifest.json");
  await fs.writeFile(
    manifestPath,
    JSON.stringify({ generatedAt: new Date().toISOString(), totalMatchedSlugs: items.length, items }, null, 2),
    "utf8",
  );

  if (dryRun) {
    console.log(`[WordAtlas Sync] Dry-run complete: ${items.length} unique slugs indexed in public/atlas/local-manifest.json`);
    return;
  }

  const targets = items.slice(0, limit);
  let downloaded = 0;
  let skipped = 0;
  let failed = 0;
  const concurrency = 6;

  for (let i = 0; i < targets.length; i += concurrency) {
    const batch = targets.slice(i, i + concurrency);
    const results = await Promise.all(
      batch.map(async (item) => {
        const urls = buildAtlasUrls(item.slug);
        const thumbRes = await downloadFileIfMissing(urls.thumbUrl, path.join(thumbDir, `${item.slug}.webp`));
        if (includeFull && thumbRes !== "failed") {
          await downloadFileIfMissing(urls.imageUrl, path.join(imgDir, `${item.slug}.webp`));
        }
        return thumbRes;
      }),
    );
    for (const r of results) {
      if (r === "downloaded") downloaded++;
      else if (r === "skipped") skipped++;
      else failed++;
    }
  }

  console.log(
    `[WordAtlas Sync] Processed ${targets.length}/${items.length} slugs — downloaded: ${downloaded}, skipped: ${skipped}, failed: ${failed}`,
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  void runCli();
}

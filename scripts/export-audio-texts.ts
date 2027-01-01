import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { BOOKS, loadBookData } from "../src/data/books/registry";
import type { BookId } from "../src/data/books/types";
import { hashStaticAudioKey, normalizeStaticAudioText } from "../src/lib/static-audio-manifest";
import { cleanSpeechText } from "../src/lib/word-clean";

/**
 * استخراج فهرست یکتای واژگان (و در صورت درخواست، مثال‌های) ۱۱ کتاب برای تولید آفلاین صوت توسط
 * `scripts/generate-phonon-audio.py` با همان هش قطعی کلاینت (`src/lib/static-audio-manifest.ts`).
 *
 * اجرا:
 *   bun run scripts/export-audio-texts.ts --out /tmp/vision-audio-jobs.json --accents uk,us
 */

interface AudioJob {
  accent: "uk" | "us";
  text: string;
  hash: string;
  key: string;
  bookId: string;
  kind: "word" | "example";
}

function parseArg(name: string, fallback: string): string {
  const idx = process.argv.indexOf(`--${name}`);
  return idx >= 0 && process.argv[idx + 1] ? process.argv[idx + 1]! : fallback;
}

const outPath = parseArg("out", "/tmp/vision-audio-jobs.json");
const bookFilter = parseArg("book", "").trim();
const includeExamples = process.argv.includes("--examples");
const accents = parseArg("accents", "uk,us")
  .split(",")
  .map((a) => a.trim().toLowerCase())
  .filter((a): a is "uk" | "us" => a === "uk" || a === "us");

async function main() {
  const targetBooks = bookFilter ? BOOKS.filter((b) => b.id === bookFilter) : BOOKS;
  if (targetBooks.length === 0) {
    console.error(`کتاب «${bookFilter}» پیدا نشد.`);
    process.exit(1);
  }

  const seen = new Set<string>();
  const jobs: AudioJob[] = [];

  for (const meta of targetBooks) {
    const data = await loadBookData(meta.id as BookId);
    if (!data) continue;
    for (const v of data.vocab.all) {
      const candidates: Array<{ raw: string; kind: "word" | "example" }> = [{ raw: v.word, kind: "word" }];
      if (includeExamples && v.example) candidates.push({ raw: v.example, kind: "example" });
      for (const item of candidates) {
        const clean = cleanSpeechText(item.raw);
        if (!clean || !normalizeStaticAudioText(clean)) continue;
        for (const accent of accents) {
          const hash = hashStaticAudioKey(accent, clean);
          const key = `${accent}:${hash}`;
          if (seen.has(key)) continue;
          seen.add(key);
          jobs.push({ accent, text: clean, hash, key, bookId: meta.id, kind: item.kind });
        }
      }
    }
  }

  mkdirSync(path.dirname(outPath), { recursive: true });
  writeFileSync(outPath, JSON.stringify({ generatedAt: new Date().toISOString(), count: jobs.length, jobs }, null, 2));
  console.log(`استخراج شد: ${jobs.length} فایل صوتی -> ${outPath}`);
}

void main();

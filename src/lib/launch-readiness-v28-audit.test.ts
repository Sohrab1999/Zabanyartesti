import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { ALL_LESSONS as CLOZE_ALL, resolveClozeLesson } from "@/components/book/games/cloze/engine";
import { ALL_LESSONS as LISTENING_ALL, resolveListeningLesson } from "@/components/book/games/listening/engine";
import { ALL_LESSONS as SCRAMBLE_ALL, resolveScrambleLesson } from "@/components/book/games/scramble/engine";
import { ALL_LESSONS as SENTENCE_ALL, resolveSentenceLesson } from "@/components/book/games/sentence-builder/engine";
import { ALL_LESSONS as WORDSEARCH_ALL, resolveWordSearchLesson } from "@/components/book/games/wordsearch/engine";

const ROOT = path.resolve(process.cwd(), "src");

function readSrc(rel: string): string {
  return fs.readFileSync(path.join(ROOT, rel), "utf8");
}

function collectCodeFiles(dir: string, out: string[] = []): string[] {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    const rel = path.relative(ROOT, full).replace(/\\/g, "/");
    if (ent.isDirectory()) {
      if (rel === "data" || rel.startsWith("data/") || rel === "components/ui" || rel.startsWith("components/ui/")) {
        continue;
      }
      collectCodeFiles(full, out);
    } else if (/\.(ts|tsx)$/.test(ent.name)) {
      out.push(rel);
    }
  }
  return out;
}

describe("Launch Readiness v28 Audit (Phases 105–106)", () => {
  it("Phase 105-1: resolveScrambleLesson & resolveSentenceLesson validate lesson against active book", () => {
    assert.equal(resolveScrambleLesson(SCRAMBLE_ALL, [{ lesson: 1 }, { lesson: 2 }]), SCRAMBLE_ALL);
    assert.equal(resolveScrambleLesson(2, [{ lesson: 1 }, { lesson: 2 }, { lesson: 3 }]), 2);
    assert.equal(resolveScrambleLesson(8, [{ lesson: 1 }, { lesson: 2 }, { lesson: 3 }]), SCRAMBLE_ALL);

    assert.equal(resolveSentenceLesson(SENTENCE_ALL, [1, 2, 3]), SENTENCE_ALL);
    assert.equal(resolveSentenceLesson(3, [{ lesson: 1 }, { lesson: 3 }]), 3);
    assert.equal(resolveSentenceLesson(7, [{ lesson: 1 }, { lesson: 3 }]), SENTENCE_ALL);

    const scrambleSrc = readSrc("components/book/games/scramble/use-scramble-game.ts");
    assert.match(scrambleSrc, /scopedBookId !== bookId/);
    assert.match(scrambleSrc, /resolveScrambleLesson\(rawLesson,\s*data\.vocab\.lessons\)/);
    assert.match(scrambleSrc, /stopSpeaking\(\)/);

    const sentenceSrc = readSrc("components/book/games/sentence-builder/use-sentence-game.ts");
    assert.match(sentenceSrc, /scopedBookId !== activeBookId/);
    assert.match(sentenceSrc, /resolveSentenceLesson\(rawLesson,\s*data\.vocab\.lessons\)/);

    const sentenceCtrlSrc = readSrc("components/book/games/sentence-builder/use-sentence-controls.ts");
    assert.match(sentenceCtrlSrc, /\[activeBookId,\s*clearTimers\]/);
    assert.match(sentenceCtrlSrc, /scopedBookId !== activeBookId/);
  });

  it("Phase 105-2: resolveWordSearchLesson & useWordSearchGame isolate puzzle state to bid", () => {
    assert.equal(resolveWordSearchLesson(WORDSEARCH_ALL, [{ lesson: 1 }, { lesson: 2 }]), WORDSEARCH_ALL);
    assert.equal(resolveWordSearchLesson(2, [{ lesson: 1 }, { lesson: 2 }, { lesson: 3 }]), 2);
    assert.equal(resolveWordSearchLesson(8, [{ lesson: 1 }, { lesson: 2 }, { lesson: 3 }]), 1);
    assert.equal(resolveWordSearchLesson(8, []), WORDSEARCH_ALL);

    const wordsearchSrc = readSrc("components/book/games/wordsearch/use-wordsearch-game.ts");
    assert.match(wordsearchSrc, /scopedBookId !== bid/);
    assert.match(wordsearchSrc, /resolveWordSearchLesson\(rawLesson,\s*data\.vocab\.lessons\)/);
    assert.match(wordsearchSrc, /setPuzzle\(null\)/);

    const wordsearchCtrlSrc = readSrc("components/book/games/wordsearch/use-wordsearch-controls.ts");
    assert.match(wordsearchCtrlSrc, /\[bid,\s*clearRoundTimers\]/);
    assert.match(wordsearchCtrlSrc, /scopedBookId !== bid/);
  });

  it("Phase 106-1: resolveClozeLesson & resolveListeningLesson + bookId isolation in Cloze & ListeningHunt", () => {
    assert.equal(resolveClozeLesson(CLOZE_ALL, [{ lesson: 1 }, { lesson: 2 }]), CLOZE_ALL);
    assert.equal(resolveClozeLesson(2, [{ lesson: 1 }, { lesson: 2 }]), 2);
    assert.equal(resolveClozeLesson(6, [{ lesson: 1 }, { lesson: 2 }]), CLOZE_ALL);

    assert.equal(resolveListeningLesson(LISTENING_ALL, [{ lesson: 1 }, { lesson: 2 }]), LISTENING_ALL);
    assert.equal(resolveListeningLesson(2, [{ lesson: 1 }, { lesson: 2 }]), 2);
    assert.equal(resolveListeningLesson(9, [{ lesson: 1 }, { lesson: 2 }]), LISTENING_ALL);

    const clozeSrc = readSrc("components/book/games/cloze/use-cloze-game.ts");
    assert.match(clozeSrc, /scopedBookId !== bid/);
    assert.match(clozeSrc, /resolveClozeLesson\(rawLesson,\s*data\.vocab\.lessons\)/);
    assert.match(clozeSrc, /\[bid,\s*clearAdvance\]/);

    const listeningSrc = readSrc("components/book/games/listening/use-listening-hunt.ts");
    assert.match(listeningSrc, /scopedBookId !== activeBookId/);
    assert.match(listeningSrc, /resolveListeningLesson\(rawLesson,\s*data\.vocab\.lessons\)/);
    assert.match(listeningSrc, /\[activeBookId,\s*clearAdvance\]/);
  });

  it("Phase 106-2: useWordleGame isolates infinite mode state and clears animation timers on book switch", () => {
    const wordleSrc = readSrc("components/book/games/wordle/use-wordle-game.ts");
    assert.match(wordleSrc, /scopedBookId !== activeBookId/);
    assert.match(wordleSrc, /setGuesses\(\[\]\);\s*setAnswer\(""\);\s*setInput\(""\);/);
    assert.match(wordleSrc, /\[activeBookId\]/);
  });

  it("Phase 107-1: layout.tsx provides Schema.org JSON-LD and APP_URL metadataBase fallback", () => {
    const layoutSrc = readSrc("app/layout.tsx");
    assert.match(layoutSrc, /process\.env\.APP_URL/);
    assert.match(layoutSrc, /export const SCHEMA_JSON_LD/);
    assert.match(layoutSrc, /"@context":\s*"https:\/\/schema\.org"/);
    assert.match(layoutSrc, /"@type":\s*\["WebApplication",\s*"LearningResource"\]/);
    assert.match(layoutSrc, /type="application\/ld\+json"/);
  });

  it("Phase 107-2: manifest.webmanifest defines explicit icon purposes and pwa-install-guide detects standalone mode", () => {
    const manifestRaw = fs.readFileSync(path.resolve(process.cwd(), "public/manifest.webmanifest"), "utf8");
    const manifest = JSON.parse(manifestRaw) as { icons: { src: string; purpose?: string }[] };
    const icon192 = manifest.icons.find((i) => i.src === "/icons/icon-192.png");
    const icon512 = manifest.icons.find((i) => i.src === "/icons/icon-512.png");
    const maskable = manifest.icons.find((i) => i.src === "/icons/maskable-512.png");
    assert.equal(icon192?.purpose, "any");
    assert.equal(icon512?.purpose, "any");
    assert.equal(maskable?.purpose, "maskable");

    const pwaSrc = readSrc("components/book/pwa-install-guide.tsx");
    assert.match(pwaSrc, /export function detectStandaloneMode/);
    assert.match(pwaSrc, /\(display-mode:\s*standalone\)/);
    assert.match(pwaSrc, /"appinstalled"/);
  });

  it("Strict 200-line raw ceiling across all non-data src files", () => {
    const files = collectCodeFiles(ROOT);
    const violations: string[] = [];
    for (const rel of files) {
      const lines = readSrc(rel).split("\n").length;
      if (lines > 200) violations.push(`${rel}: ${lines}`);
    }
    assert.deepEqual(violations, [], `Files exceeding 200 raw lines: ${violations.join(", ")}`);
  });
});

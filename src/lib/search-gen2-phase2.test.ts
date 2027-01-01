import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import type { SrsItem } from "@/lib/srs-store";
import { matchPaletteCommands } from "@/components/book/shell/global-search-commands";
import { buildSmartZeroQuerySuggestions } from "@/components/book/shell/global-search-suggestions";

function makeSrs(overrides: Partial<SrsItem>): SrsItem {
  return {
    ease: 2.5,
    interval: 1,
    reps: 2,
    lapses: 0,
    streak: 1,
    dueAt: Date.now() + 86_400_000,
    lastGrade: 2,
    box: 2,
    seen: 2,
    wrong: 0,
    ...overrides,
  };
}

describe("Global Search Gen2 — Phase 2 (Live Command Palette & Smart SRS Zero-Query)", () => {
  it("matchPaletteCommands finds games, studios, books, and tools with Arabic/Persian normalization", () => {
    const wordle = matchPaletteCommands("وردل");
    assert.equal(wordle.isCommandMode, false);
    assert.ok(wordle.commands.length <= 3);
    assert.ok(wordle.commands.some((c) => c.kind === "game" && c.gameKey === "wordle"));

    const shooter = matchPaletteCommands("شوتر");
    assert.ok(shooter.commands.some((c) => c.kind === "game" && c.gameKey === "fps-shooter"));

    const speaking = matchPaletteCommands("تلفظ");
    assert.ok(speaking.commands.some((c) => c.kind === "studio" && c.view === "speaking"));

    // تطبیق با حروف عربی ي و ك
    const arabicGame = matchPaletteCommands("بازي");
    assert.ok(arabicGame.commands.length > 0 && arabicGame.commands.length <= 3);

    const grade11 = matchPaletteCommands("پایه یازدهم", "vision-one");
    assert.ok(grade11.commands.some((c) => c.kind === "book" && c.bookId === "grade-11"));

    const darkTheme = matchPaletteCommands("پوسته تیره");
    assert.ok(darkTheme.commands.some((c) => c.kind === "tool" && c.toolId === "theme-dark"));

    const lightTheme = matchPaletteCommands("تم روشن");
    assert.ok(lightTheme.commands.some((c) => c.kind === "tool" && c.toolId === "theme-light"));
  });

  it("matchPaletteCommands supports '>' prefix command mode returning up to 8 commands", () => {
    const rootCmd = matchPaletteCommands(">");
    assert.equal(rootCmd.isCommandMode, true);
    assert.equal(rootCmd.commands.length, 8);

    const gamesCmd = matchPaletteCommands(">بازی");
    assert.equal(gamesCmd.isCommandMode, true);
    assert.ok(gamesCmd.commands.length > 3 && gamesCmd.commands.length <= 8);
  });

  it("matchPaletteCommands reaches every single studio (18), playable game (16), and book (11) from single sources of truth", async () => {
    const { NAV } = await import("@/components/book/shell/nav-config");
    const { PLAYABLE_GAME_CATALOG } = await import("@/lib/games-catalog");
    const { BOOKS } = await import("@/data/books/registry");

    assert.equal(NAV.length, 18);
    for (const nav of NAV) {
      const res = matchPaletteCommands(`>${nav.label}`);
      assert.ok(res.commands.some((c) => c.kind === "studio" && c.view === nav.id), `Studio ${nav.id} must be reachable`);
    }
    assert.equal(PLAYABLE_GAME_CATALOG.length, 16);
    for (const game of PLAYABLE_GAME_CATALOG) {
      const res = matchPaletteCommands(`>${game.name}`);
      assert.ok(res.commands.some((c) => c.kind === "game" && c.gameKey === game.key), `Game ${game.key} must be reachable`);
    }
    assert.equal(BOOKS.length, 11);
    for (const book of BOOKS) {
      const res = matchPaletteCommands(`>${book.id}`);
      assert.ok(res.commands.some((c) => c.kind === "book" && c.bookId === book.id), `Book ${book.id} must be reachable`);
    }
  });

  it("buildSmartZeroQuerySuggestions prioritizes due/weak SRS words (up to 4) then active book vocab", () => {
    const now = 1_700_000_000_000;
    const srs: Record<string, SrsItem> = {
      strongWord: makeSrs({ box: 4, dueAt: now + 500_000, lapses: 0 }),
      dueHighLapse: makeSrs({ box: 1, dueAt: now - 10_000, lapses: 4 }),
      dueLowLapse: makeSrs({ box: 2, dueAt: now - 5_000, lapses: 1 }),
      "verb:choose": makeSrs({ box: 1, dueAt: now - 1_000, lapses: 2 }),
      weakNotDue: makeSrs({ box: 1, dueAt: now + 90_000, lapses: 3 }),
      extraDue: makeSrs({ box: 1, dueAt: now - 2_000, lapses: 0 }),
    };

    const bookVocab = [
      { word: "dueHighLapse" }, // duplicate should be skipped
      { word: "wildlife" },
      { word: "protect" },
      { word: "planet" },
    ];

    const out = buildSmartZeroQuerySuggestions(srs, bookVocab, now, 6, 4);
    assert.equal(out.length, 6);
    assert.equal(out[0]?.query, "dueHighLapse");
    assert.equal(out[0]?.source, "srs");
    assert.equal(out.filter((s) => s.source === "srs").length, 4);
    assert.ok(out.some((s) => s.query === "choose" && s.source === "srs"), "verb: prefix must be cleaned");
    assert.ok(!out.some((s) => s.query === "strongWord"), "strong non-due words must not be suggested as SRS");
    assert.equal(out.filter((s) => s.source === "book").length, 2);

    const fallback = buildSmartZeroQuerySuggestions({}, null, now, 6, 4);
    assert.equal(fallback.length, 6);
    assert.ok(fallback.every((s) => s.source === "fallback"));
  });

  it("Phase 2 files strictly obey <= 185 line ceiling (and global-search-commands.ts <= 160)", () => {
    const files = [
      "src/components/book/shell/global-search-commands.ts",
      "src/components/book/shell/global-search-suggestions.ts",
      "src/components/book/shell/global-search-command-group.tsx",
      "src/components/book/shell/global-search-actions.ts",
      "src/components/book/shell/global-search-helpers.ts",
      "src/components/book/shell/use-global-search.ts",
      "src/components/book/shell/global-search-panels.tsx",
      "src/components/book/global-search.tsx",
      "src/lib/search-gen2-phase2.test.ts",
    ];
    for (const rel of files) {
      const lines = fs.readFileSync(path.join(process.cwd(), rel), "utf8").split("\n").length;
      assert.ok(lines <= 185, `${rel} has ${lines} lines (> 185)`);
    }
    const cmdLines = fs.readFileSync(path.join(process.cwd(), "src/components/book/shell/global-search-commands.ts"), "utf8").split("\n").length;
    assert.ok(cmdLines <= 160, `global-search-commands.ts has ${cmdLines} lines (> 160)`);
  });
});

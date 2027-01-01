import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  LATEST_WHATS_NEW_ID,
  WHATS_NEW,
  isWhatsNewEntryUnseen,
} from "@/data/whats-new";
import {
  SURVEY_CONSTRUCTIVE_TAGS,
  SURVEY_POSITIVE_TAGS,
  computeSuggestionTabCounts,
  filterAndSortSuggestions,
  findSimilarSuggestions,
  formatRelativeFaDate,
  getSurveyTagsForScore,
  parseSuggestionCategory,
  resolveWhatsNewTarget,
} from "@/components/book/community-feedback-helpers";

const ROOT = process.cwd();
const readSrc = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

const GEN2_UI_FILES = [
  "src/components/book/whats-new.tsx",
  "src/components/book/survey-gate.tsx",
  "src/components/book/suggestion-board.tsx",
  "src/components/book/app-footer.tsx",
  "src/components/book/sources-sheet.tsx",
  "src/components/book/shell/header-actions-bar.tsx",
  "src/components/book/feedback/survey-score-picker.tsx",
  "src/components/book/feedback/survey-summary-strip.tsx",
  "src/components/book/feedback/suggestion-composer.tsx",
  "src/components/book/feedback/suggestion-list-item.tsx",
];

const GEN2_ALL_FILES = [
  ...GEN2_UI_FILES,
  "src/components/book/community-feedback-helpers.ts",
  "src/components/book/feedback/feedback-helpers.ts",
  "src/components/book/feedback/feedback-modal-gate.ts",
  "src/components/book/feedback/survey-client.ts",
  "src/components/book/feedback/use-suggestion-board.ts",
  "src/components/book/rewards-view.tsx",
  "src/lib/suggestion-votes-store.ts",
  "src/lib/view-intent.ts",
  "src/lib/community-feedback-gen2.test.ts",
];

const FORBIDDEN_EMOJI_RE = /[💡🔥🆕🎮📚🤖🎨✨🎉🌟🎙️🧠🌱⭐😞😐🙂😄🤩✓]/u;
const SUB_11PX_RE = /text-\[(?:[0-9]|10)(?:\.[0-9]+)?px\]/;

describe("Community Feedback Gen-2 (Phases 1-4): Logic, Accessibility & DS_CLEAN_ZERO Audit", () => {
  it("WHATS_NEW stays strictly descending and resolveWhatsNewTarget protects bookshelf jumps", () => {
    assert.equal(WHATS_NEW[0]?.id, LATEST_WHATS_NEW_ID);
    for (let i = 1; i < WHATS_NEW.length; i += 1) {
      assert.ok(WHATS_NEW[i - 1].id > WHATS_NEW[i].id);
    }
    assert.equal(isWhatsNewEntryUnseen(LATEST_WHATS_NEW_ID, null), true);
    assert.equal(resolveWhatsNewTarget("2026-10-28", null)?.targetBookId, "hill-adv");
    assert.equal(resolveWhatsNewTarget("2026-11-13", null)?.targetBookId, "vision-one");
    assert.equal(resolveWhatsNewTarget("2026-11-13", "grade-11")?.targetBookId, "grade-11");
  });

  it("Pure feedback helpers cover similar-idea matching, category parsing, adaptive survey tags & tab counts", () => {
    const items = [
      { id: "1", text: "[بازی‌ها] بازی حدس لغت صوتی", votes: 11, createdAt: "2026-11-20T08:00:00Z", isMine: true },
      { id: "2", text: "[درس و واژه] تمرین دیکته بیشتر", votes: 6, createdAt: "2026-11-22T08:00:00Z" },
      { id: "3", text: "تغییر اندازه متن در موبایل", votes: 3, createdAt: "2026-11-24T08:00:00Z" },
    ];

    assert.equal(parseSuggestionCategory(items[0].text).categoryId, "games");
    assert.equal(parseSuggestionCategory(items[0].text).cleanText, "بازی حدس لغت صوتی");
    assert.equal(parseSuggestionCategory(items[2].text).categoryId, null);

    assert.equal(findSimilarSuggestions(items, "حدس لغت").length, 1);
    assert.equal(findSimilarSuggestions(items, "حدس لغت")[0]?.id, "1");
    assert.equal(findSimilarSuggestions(items, "ab").length, 0);

    assert.deepEqual(getSurveyTagsForScore(1), SURVEY_CONSTRUCTIVE_TAGS);
    assert.deepEqual(getSurveyTagsForScore(3), SURVEY_CONSTRUCTIVE_TAGS);
    assert.deepEqual(getSurveyTagsForScore(4), SURVEY_POSITIVE_TAGS);
    assert.deepEqual(getSurveyTagsForScore(5), SURVEY_POSITIVE_TAGS);

    assert.deepEqual(computeSuggestionTabCounts(items, ["2"]), { popular: 3, newest: 3, mine: 2 });
    assert.deepEqual(
      filterAndSortSuggestions(items, ["2"], "popular", "", "content").map((x) => x.id),
      ["2"],
    );
    assert.equal(formatRelativeFaDate("2026-11-25T10:00:00Z", Date.parse("2026-11-25T12:00:00Z")), "۲ ساعت پیش");
  });

  it("Phase 1-3 UX invariants: error preservation in SurveyGate, BiDi + sticky footer in SourcesSheet, global suggestions routing", () => {
    const surveySrc = readSrc("src/components/book/survey-gate.tsx");
    assert.equal(surveySrc.includes("aria-describedby={undefined}"), false);
    assert.ok(surveySrc.includes("if (ok)"));
    assert.ok(surveySrc.includes("SurveyScorePicker"));
    assert.ok(surveySrc.includes("onOpenAutoFocus"));

    const whatsNewSrc = readSrc("src/components/book/whats-new.tsx");
    assert.ok(whatsNewSrc.includes("isWhatsNewEntryUnseen"));
    assert.ok(whatsNewSrc.includes('section: "suggestions"'));

    const sourcesSrc = readSrc("src/components/book/sources-sheet.tsx");
    assert.ok(sourcesSrc.includes("<bdi"));
    assert.ok(sourcesSrc.includes("WORD_ATLAS_ATTRIBUTION"));
    assert.ok(sourcesSrc.includes("flex max-h-[85dvh] flex-col"));

    const footerSrc = readSrc("src/components/book/app-footer.tsx");
    assert.ok(footerSrc.includes("پیشنهادها"));
    assert.ok(footerSrc.includes("useWhatsNewUnseen"));

    const headerSrc = readSrc("src/components/book/shell/header-actions-bar.tsx");
    assert.ok(headerSrc.includes("تخته پیشنهادها"));
    assert.ok(headerSrc.includes("OPEN_SURVEY_EVENT"));

    const rewardsSrc = readSrc("src/components/book/rewards-view.tsx");
    assert.ok(rewardsSrc.includes('c.section === "suggestions"'));
  });

  it("DS_CLEAN_ZERO & line-count architecture lock across all Gen-2 feedback files", () => {
    const storeSrc = readSrc("src/lib/suggestion-votes-store.ts");
    assert.equal(storeSrc.includes("sonner"), false, "Store layer must remain decoupled from toast UI");

    for (const rel of GEN2_UI_FILES) {
      const src = readSrc(rel);
      assert.equal(/\bSparkles\b/.test(src), false, `Forbidden Sparkles in ${rel}`);
      assert.equal(src.includes("<Badge"), false, `Forbidden <Badge pill in ${rel}`);
      assert.equal(/\brounded-full\b/.test(src), false, `Forbidden rounded-full in ${rel}`);
      assert.equal(SUB_11PX_RE.test(src), false, `Forbidden sub-11px font in ${rel}`);
      assert.equal(FORBIDDEN_EMOJI_RE.test(src), false, `Forbidden raw UI emoji in ${rel}`);
    }

    for (const rel of GEN2_ALL_FILES) {
      const lines = readSrc(rel).split("\n").length;
      const limit = rel === "src/components/book/app-footer.tsx" ? 110 : rel === "src/components/book/shell/header-actions-bar.tsx" ? 140 : 200;
      assert.ok(lines <= limit, `${rel} has ${lines} lines (limit ${limit})`);
    }
  });
});

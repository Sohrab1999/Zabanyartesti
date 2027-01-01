import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import type { SuggestionItem } from "@/lib/suggestion-votes-store";
import {
  OPEN_SURVEY_EVENT,
  SUGGESTION_CATEGORY_TAGS,
  SUGGESTION_SORT_TABS,
  SURVEY_QUICK_TAGS,
  appendSurveyQuickTag,
  applyCategoryTagToDraft,
  filterAndSortSuggestions,
  resolveWhatsNewAction,
} from "@/components/book/community-feedback-helpers";

const SAMPLE_SUGGESTIONS: SuggestionItem[] = [
  { id: "s1", text: "[بازی‌ها] بازی جدید برای افعال بی‌قاعده", votes: 5, createdAt: "2026-11-10T10:00:00Z" },
  { id: "s2", text: "[هوش مصنوعی] تلفظ بریتانیایی و آمریکایی", votes: 12, createdAt: "2026-11-12T10:00:00Z" },
  { id: "s3", text: "[ظاهر و UX] فونت بزرگ‌تر در داستان‌ها", votes: 8, createdAt: "2026-11-15T10:00:00Z" },
];

describe("Community Feedback Board, What's New Changelog, Survey & Interactive Footer Studio Upgrade", () => {
  it("filterAndSortSuggestions sorts by popular, newest, user votes, query, and category", () => {
    const popular = filterAndSortSuggestions(SAMPLE_SUGGESTIONS, ["s1", "s3"], "popular");
    assert.deepEqual(popular.map((i) => i.id), ["s2", "s3", "s1"]);

    const newest = filterAndSortSuggestions(SAMPLE_SUGGESTIONS, ["s1", "s3"], "newest");
    assert.deepEqual(newest.map((i) => i.id), ["s3", "s2", "s1"]);

    const mine = filterAndSortSuggestions(SAMPLE_SUGGESTIONS, ["s1", "s3"], "mine");
    assert.deepEqual(mine.map((i) => i.id), ["s3", "s1"]);

    const filteredQuery = filterAndSortSuggestions(SAMPLE_SUGGESTIONS, [], "popular", "تلفظ");
    assert.equal(filteredQuery.length, 1);
    assert.equal(filteredQuery[0]?.id, "s2");

    const filteredCat = filterAndSortSuggestions(SAMPLE_SUGGESTIONS, [], "popular", "", "games");
    assert.deepEqual(filteredCat.map((i) => i.id), ["s1"]);
  });

  it("applyCategoryTagToDraft and appendSurveyQuickTag format drafts cleanly without emojis", () => {
    assert.equal(SUGGESTION_SORT_TABS.length, 3);
    assert.equal(SUGGESTION_CATEGORY_TAGS.length, 4);
    assert.equal(SURVEY_QUICK_TAGS.length, 4);

    const tagged = applyCategoryTagToDraft("اضافه کردن بازی جدید", "[بازی‌ها] ", 140);
    assert.equal(tagged, "[بازی‌ها] اضافه کردن بازی جدید");

    const toggledOff = applyCategoryTagToDraft(tagged, "[بازی‌ها] ", 140);
    assert.equal(toggledOff, "اضافه کردن بازی جدید");

    const surveyTagged = appendSurveyQuickTag("برنامه عالیه", "بازی‌های جذاب", 200);
    assert.equal(surveyTagged, "برنامه عالیه · بازی‌های جذاب");
  });

  it("resolveWhatsNewAction maps changelog release entries to target learning studios", () => {
    assert.deepEqual(resolveWhatsNewAction("2026-10-28"), { label: "مشاهده داستان‌ها و متن‌ها", view: "texts" });
    assert.deepEqual(resolveWhatsNewAction("2026-11-13"), { label: "ورود به آزمایشگاه بازی‌ها", view: "games" });
    assert.equal(resolveWhatsNewAction("unknown-id"), null);
  });

  it("Feedback studio modules wire categories, sort tabs, adaptive survey tags, and footer triggers", () => {
    const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    const boardSrc = read("src/components/book/suggestion-board.tsx");
    const summarySrc = read("src/components/book/feedback/survey-summary-strip.tsx");
    const surveySrc = read("src/components/book/survey-gate.tsx");
    const whatsNewSrc = read("src/components/book/whats-new.tsx");
    const footerSrc = read("src/components/book/app-footer.tsx");

    assert.equal(OPEN_SURVEY_EVENT, "visionone:open-survey");
    assert.ok(boardSrc.includes("SUGGESTION_CATEGORY_TAGS"));
    assert.ok(boardSrc.includes("SUGGESTION_SORT_TABS"));
    assert.ok(summarySrc.includes("OPEN_SURVEY_EVENT"));
    assert.ok(surveySrc.includes("OPEN_SURVEY_EVENT"));
    assert.ok(surveySrc.includes("getSurveyTagsForScore"));
    assert.ok(whatsNewSrc.includes("resolveWhatsNewTarget"));
    assert.ok(footerSrc.includes("OPEN_WHATS_NEW_EVENT"));
    assert.ok(footerSrc.includes("OPEN_SURVEY_EVENT"));
    assert.ok(footerSrc.includes("OPEN_INSTALL_EVENT"));
  });

  it("All community feedback studio files strictly obey the <= 200 line ceiling", () => {
    const files = [
      "src/components/book/community-feedback-helpers.ts",
      "src/components/book/suggestion-board.tsx",
      "src/components/book/survey-gate.tsx",
      "src/components/book/whats-new.tsx",
      "src/components/book/app-footer.tsx",
      "src/components/book/sources-sheet.tsx",
      "src/lib/community-feedback-upgrade.test.ts",
    ];
    for (const rel of files) {
      const lines = fs.readFileSync(path.join(process.cwd(), rel), "utf8").split("\n").length;
      assert.ok(lines <= 200, `${rel} has ${lines} lines (> 200)`);
    }
  });
});

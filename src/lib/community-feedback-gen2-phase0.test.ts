import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { NextRequest } from "next/server";
import {
  LATEST_WHATS_NEW_ID, LEGACY_LATEST_WHATS_NEW_ID, WHATS_NEW,
  isWhatsNewEntryUnseen, isWhatsNewSeen,
} from "@/data/whats-new";
import {
  SURVEY_CONSTRUCTIVE_TAGS, SURVEY_POSITIVE_TAGS,
  computeSuggestionTabCounts, findSimilarSuggestions, formatRelativeFaDate,
  getSurveyTagsForScore, parseSuggestionCategory, resolveWhatsNewTarget,
} from "@/components/book/feedback/feedback-helpers";
import {
  canAutoOpenFeedbackModal, claimFeedbackModal,
  releaseFeedbackModal, resetFeedbackModalGateForTest,
} from "@/components/book/feedback/feedback-modal-gate";
import {
  DELETE as deleteSuggestionVote, GET as getSuggestions,
  POST as postSuggestion, PUT as putSuggestionVote,
} from "@/app/api/suggestions/route";
import { db } from "@/lib/db";

const ROOT = process.cwd();

describe("Community Feedback Gen-2 Phase 0: Chronological WhatsNew, Safe Routing, Pure Helpers & API Contracts", () => {
  it("WHATS_NEW is strictly ordered descending by ISO date and safely migrates legacy seen key", () => {
    assert.equal(LATEST_WHATS_NEW_ID, "2026-12-24");
    for (let i = 1; i < WHATS_NEW.length; i += 1) {
      assert.ok(WHATS_NEW[i - 1].id > WHATS_NEW[i].id, `Expected ${WHATS_NEW[i - 1].id} > ${WHATS_NEW[i].id}`);
    }
    assert.equal(isWhatsNewSeen(null), false);
    assert.equal(isWhatsNewSeen("2026-10-11"), false);
    assert.equal(isWhatsNewSeen("2026-11-13"), false);
    assert.equal(isWhatsNewSeen(LEGACY_LATEST_WHATS_NEW_ID), false);
    assert.equal(isWhatsNewSeen(LATEST_WHATS_NEW_ID), true);
    assert.equal(isWhatsNewEntryUnseen("2026-12-24", null), true);
    assert.equal(isWhatsNewEntryUnseen("2026-11-12", "2026-11-10"), true);
    assert.equal(isWhatsNewEntryUnseen("2026-11-10", "2026-11-10"), false);
  });

  it("resolveWhatsNewTarget always resolves a safe bookId for book-scoped views even from Bookshelf", () => {
    assert.deepEqual(resolveWhatsNewTarget("2026-12-24", null), {
      label: "باز کردن دیکشنری جامع",
      view: "dict",
      targetBookId: "vision-one",
    });
    assert.deepEqual(resolveWhatsNewTarget("2026-10-28", null), {
      label: "مشاهده داستان‌ها و متن‌ها",
      view: "texts",
      targetBookId: "hill-adv",
    });
    assert.equal(resolveWhatsNewTarget("2026-11-13", null)?.targetBookId, "vision-one");
    assert.equal(resolveWhatsNewTarget("2026-11-13", "grade-8")?.targetBookId, "grade-8");
    assert.equal(resolveWhatsNewTarget("2026-11-12", null)?.targetBookId, null);
  });

  it("parseSuggestionCategory, findSimilarSuggestions, formatRelativeFaDate, getSurveyTagsForScore & tab counts work cleanly", () => {
    assert.deepEqual(parseSuggestionCategory("[بازی‌ها] بازی حدس کلمه با صدا"), {
      categoryId: "games",
      categoryLabel: "بازی‌ها",
      cleanText: "بازی حدس کلمه با صدا",
    });
    assert.deepEqual(parseSuggestionCategory("ایده بدون تگ"), {
      categoryId: null,
      categoryLabel: null,
      cleanText: "ایده بدون تگ",
    });

    const sample = [
      { id: "a", text: "[بازی‌ها] بازی تلفظ بریتانیایی", votes: 9, createdAt: "2026-11-20T10:00:00Z", isMine: true },
      { id: "b", text: "[ظاهر و UX] فونت بزرگتر برای موبایل", votes: 4, createdAt: "2026-11-22T10:00:00Z" },
    ];
    assert.equal(findSimilarSuggestions(sample, "تلفظ بریتانیا")[0]?.id, "a");
    assert.equal(findSimilarSuggestions(sample, "اب").length, 0);

    const now = Date.parse("2026-11-25T12:00:00Z");
    assert.equal(formatRelativeFaDate("2026-11-25T11:59:30Z", now), "همین الان");
    assert.equal(formatRelativeFaDate("2026-11-25T11:45:00Z", now), "۱۵ دقیقه پیش");
    assert.equal(formatRelativeFaDate("2026-11-23T12:00:00Z", now), "۲ روز پیش");

    assert.deepEqual(getSurveyTagsForScore(2), SURVEY_CONSTRUCTIVE_TAGS);
    assert.deepEqual(getSurveyTagsForScore(5), SURVEY_POSITIVE_TAGS);
    assert.deepEqual(computeSuggestionTabCounts(sample, ["b"]), { popular: 2, newest: 2, mine: 2 });
  });

  it("feedback-modal-gate prevents WhatsNewDialog and SurveyGate from auto-opening together in one session", () => {
    resetFeedbackModalGateForTest();
    assert.equal(canAutoOpenFeedbackModal("whats-new"), true);
    assert.equal(claimFeedbackModal("whats-new"), true);
    assert.equal(canAutoOpenFeedbackModal("survey"), false);
    assert.equal(claimFeedbackModal("survey"), false);
    assert.equal(claimFeedbackModal("survey", true), true);
    releaseFeedbackModal("survey");
    resetFeedbackModalGateForTest();
  });

  it("API /api/suggestions returns isMine and supports safe atomic DELETE unvote while locking owner's vote", async () => {
    const suffix = Date.now().toString(36);
    const ownerKey = `gen2-owner-${suffix}`;
    const voterKey = `gen2-voter-${suffix}`;
    const ip1 = `10.99.1.${Math.floor(Math.random() * 200) + 1}`;
    const ip2 = `10.99.2.${Math.floor(Math.random() * 200) + 1}`;
    let id = "";
    try {
      const postRes = await postSuggestion(new NextRequest("http://localhost:3000/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": ip1 },
        body: JSON.stringify({ text: `ایده فاز صفر ${suffix}`, voterKey: ownerKey }),
      }));
      assert.equal(postRes.status, 201);
      const postJson = (await postRes.json()) as { item: { id: string; isMine: boolean; votes: number } };
      id = postJson.item.id;
      assert.equal(postJson.item.isMine, true);

      await putSuggestionVote(new NextRequest("http://localhost:3000/api/suggestions", {
        method: "PUT",
        headers: { "Content-Type": "application/json", "x-forwarded-for": ip2 },
        body: JSON.stringify({ id, voterKey }),
      }));

      const getRes = await getSuggestions(new NextRequest(`http://localhost:3000/api/suggestions?voterKey=${ownerKey}`, {
        headers: { "x-forwarded-for": ip1 },
      }));
      const getJson = (await getRes.json()) as { items: Array<{ id: string; isMine: boolean; votes: number }> };
      assert.equal(getJson.items.find((x) => x.id === id)?.isMine, true);
      assert.equal(getJson.items.find((x) => x.id === id)?.votes, 2);

      const ownerDel = (await (await deleteSuggestionVote(new NextRequest("http://localhost:3000/api/suggestions", {
        method: "DELETE",
        headers: { "Content-Type": "application/json", "x-forwarded-for": ip1 },
        body: JSON.stringify({ id, voterKey: ownerKey }),
      }))).json()) as { lockedOwner?: boolean; votes: number };
      assert.equal(ownerDel.lockedOwner, true);
      assert.equal(ownerDel.votes, 2);

      const voterDel = (await (await deleteSuggestionVote(new NextRequest("http://localhost:3000/api/suggestions", {
        method: "DELETE",
        headers: { "Content-Type": "application/json", "x-forwarded-for": ip2 },
        body: JSON.stringify({ id, voterKey }),
      }))).json()) as { voted: boolean; votes: number };
      assert.equal(voterDel.voted, false);
      assert.equal(voterDel.votes, 1);
    } finally {
      if (id) {
        await db.suggestionVote.deleteMany({ where: { suggestionId: id } });
        await db.suggestion.deleteMany({ where: { id } });
      }
    }
  });

  it("Architecture audit: store has zero sonner imports, BookTabRouter has null-book fallback, and all files <= 200 lines", () => {
    const storeSrc = fs.readFileSync(path.join(ROOT, "src/lib/suggestion-votes-store.ts"), "utf8");
    assert.equal(storeSrc.includes("sonner"), false);
    assert.ok(storeSrc.includes("SURVEY_UPDATED_EVENT"));
    assert.ok(storeSrc.includes("unvoteSuggestionItem"));

    const routerSrc = fs.readFileSync(path.join(ROOT, "src/components/book/shell/book-tab-router.tsx"), "utf8");
    assert.ok(routerSrc.includes('!bookId && showBookViews && effectiveView !== "rewards"'));
    assert.ok(fs.readFileSync(path.join(ROOT, "prisma/schema.prisma"), "utf8").includes("@@index([userKey])"));

    const phase0Files = [
      "src/components/book/feedback/feedback-helpers.ts",
      "src/components/book/feedback/feedback-modal-gate.ts",
      "src/components/book/community-feedback-helpers.ts",
      "src/components/book/shell/book-tab-router.tsx",
      "src/components/book/whats-new.tsx",
      "src/components/book/survey-gate.tsx",
      "src/components/book/suggestion-board.tsx",
      "src/app/api/suggestions/_helpers.ts",
      "src/app/api/suggestions/route.ts",
      "src/lib/suggestion-votes-store.ts",
      "src/lib/community-feedback-gen2-phase0.test.ts",
    ];
    for (const rel of phase0Files) {
      const lines = fs.readFileSync(path.join(ROOT, rel), "utf8").split("\n").length;
      assert.ok(lines <= 200, `${rel} has ${lines} lines (> 200)`);
    }
  });
});

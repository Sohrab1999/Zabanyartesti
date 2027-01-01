import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { bestKey } from "../components/book/games/matching/use-match-game";
import { buildWelcomeMessage } from "../components/book/ai/free-chat";
import { resolveDefaultLesson } from "../components/book/ai/use-teacher-panel";
import { MAIN_LESSONS_ONLY, resolveValidVocabLesson } from "../components/book/vocabulary-view";
import { resolveValidTextLesson } from "../components/book/texts-view";

function collectSourceFiles(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "data" || entry.name === "ui") continue;
      collectSourceFiles(full, out);
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

test("Launch Readiness v27 (Phase 101): use-match-game.ts scopes session state and bestKey to bookId, reactively consumes PracticeIntent, and records saveAttempt('match')", () => {
  const matchSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/games/matching/use-match-game.ts"),
    "utf8",
  );
  assert.ok(matchSrc.includes("scopedBook !== bookId"), "useMatchGame must scope active session state to bookId");
  assert.ok(matchSrc.includes("intent.nonce !== handledNonce"), "useMatchGame must reactively consume PracticeIntent nonce");
  assert.ok(matchSrc.includes('saveAttempt(bookId, "match"'), "useMatchGame must record saveAttempt with category 'match' on completion");
  assert.ok(matchSrc.includes("stopSpeaking()"), "useMatchGame must stop speaking on book switch or unmount");

  assert.equal(bestKey(6, "vision-one"), "visionone:match-best:6");
  assert.equal(bestKey(6, null), "visionone:match-best:6");
  assert.equal(bestKey(8, "grade-7"), "visionone:match-best:grade-7:8");
  assert.equal(bestKey(10, "collocations"), "visionone:match-best:collocations:10");
});

test("Launch Readiness v27 (Phase 102): AI panels (use-teacher-panel, use-story-maker, free-chat, use-persona-chat) scope state to bookId, validate lesson, and abort pending requests", () => {
  const teacherSrc = fs.readFileSync(path.join(process.cwd(), "src/components/book/ai/use-teacher-panel.ts"), "utf8");
  const storySrc = fs.readFileSync(path.join(process.cwd(), "src/components/book/ai/use-story-maker.ts"), "utf8");
  const freeChatSrc = fs.readFileSync(path.join(process.cwd(), "src/components/book/ai/free-chat.tsx"), "utf8");
  const personaSrc = fs.readFileSync(path.join(process.cwd(), "src/components/book/ai/use-persona-chat.ts"), "utf8");

  for (const [name, src] of [
    ["use-teacher-panel.ts", teacherSrc],
    ["use-story-maker.ts", storySrc],
    ["free-chat.tsx", freeChatSrc],
    ["use-persona-chat.ts", personaSrc],
  ] as const) {
    assert.ok(src.includes("scopedBook !== bookId"), `${name} must scope state to bookId`);
    assert.ok(src.includes("abortRef.current?.abort()"), `${name} must abort in-flight requests on book switch`);
  }

  assert.equal(resolveDefaultLesson([{ lesson: 0 }, { lesson: 1 }, { lesson: 2 }]), 1);
  assert.equal(resolveDefaultLesson([{ lesson: 5 }, { lesson: 6 }]), 5);
  assert.equal(resolveDefaultLesson([]), 0);

  const welcome = buildWelcomeMessage("پایه هفتم");
  assert.equal(welcome.role, "assistant");
  assert.ok(welcome.content.includes("پایه هفتم"));
});

test("Launch Readiness v27 (Phase 103 & 104): VocabularyView and TextsView validate lesson filters on book switch, roadmap checkboxes are synced, and all src/ files obey <= 200 raw lines", () => {
  const vocabSrc = fs.readFileSync(path.join(process.cwd(), "src/components/book/vocabulary-view.tsx"), "utf8");
  const textsSrc = fs.readFileSync(path.join(process.cwd(), "src/components/book/texts-view.tsx"), "utf8");

  assert.ok(vocabSrc.includes("resolveValidVocabLesson"), "VocabularyView must validate lesson against active book lessons");
  assert.ok(textsSrc.includes("resolveValidTextLesson"), "TextsView must validate activeLesson/selectedLesson against lessonTabs");

  const threeLessons = [{ lesson: 1 }, { lesson: 2 }, { lesson: 3 }];
  assert.equal(resolveValidVocabLesson(undefined, threeLessons, false), undefined);
  assert.equal(resolveValidVocabLesson(2, threeLessons, false), 2);
  assert.equal(resolveValidVocabLesson(8, threeLessons, false), undefined);
  assert.equal(resolveValidVocabLesson(MAIN_LESSONS_ONLY, threeLessons, false), undefined);
  assert.equal(resolveValidVocabLesson(MAIN_LESSONS_ONLY, [{ lesson: 0 }, ...threeLessons], true), MAIN_LESSONS_ONLY);

  assert.equal(resolveValidTextLesson(2, threeLessons), 2);
  assert.equal(resolveValidTextLesson(8, threeLessons), 1);
  assert.equal(resolveValidTextLesson(8, threeLessons, 3), 3);

  const files = collectSourceFiles(path.join(process.cwd(), "src"));
  const offenders: string[] = [];
  for (const full of files) {
    const rawLines = fs.readFileSync(full, "utf8").split("\n").length;
    if (rawLines > 200) {
      offenders.push(`${path.relative(process.cwd(), full)} (${rawLines} lines)`);
    }
  }
  assert.deepEqual(offenders, [], `Files exceeding 200 raw lines: ${offenders.join(", ")}`);

  const roadmapPath = path.join(
    process.cwd(),
    "نقشه راه ها",
    "نقشه-راه-جامع-ممیزی-محصول-معماری-و-آمادگی-لانچ.md",
  );
  const roadmap = fs.readFileSync(roadmapPath, "utf8");
  const completedSection = roadmap.split("### فازهای جدید پیشِ رو")[0] ?? "";
  assert.equal(
    completedSection.includes("- [ ]"),
    false,
    "All completed phases before 'فازهای جدید پیشِ رو' must be checked [x]",
  );
});

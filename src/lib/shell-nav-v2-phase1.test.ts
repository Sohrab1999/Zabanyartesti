import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import type { ViewId } from "../components/book/shell/nav-config";
import type { NavView } from "./nav-store";
import {
  buildShellUrl,
  isAvailableBookId,
  isShellManagedHistoryState,
  isValidViewId,
  parseShellUrlState,
} from "../components/book/shell/shell-url-sync";

function readRel(rel: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
}

test("Phase 1-1: NavView is unified as a direct type alias of ViewId without duplicate unions", () => {
  const sampleView: ViewId = "tutor";
  const sameAsNavView: NavView = sampleView;
  assert.equal(sameAsNavView, "tutor");

  const navStoreSrc = readRel("src/lib/nav-store.ts");
  assert.ok(navStoreSrc.includes('import type { ViewId } from "@/components/book/shell/nav-config"'));
  assert.ok(navStoreSrc.includes("export type NavView = ViewId;"));
  assert.equal(navStoreSrc.includes('| "shelf"'), false, "NavView must not duplicate ViewId union members");
});

test("Phase 1-2a: parseShellUrlState validates book, view, lesson, and detects external deep-link params", () => {
  const valid = parseShellUrlState("?book=grade-11&view=tutor&lesson=2");
  assert.equal(valid.book, "grade-11");
  assert.equal(valid.view, "tutor");
  assert.equal(valid.lesson, 2);
  assert.equal(valid.hasExternalDeepLink, false);

  const invalid = parseShellUrlState("?book=not-a-book&view=hacked&lesson=99");
  assert.equal(invalid.book, undefined);
  assert.equal(invalid.view, undefined);
  assert.equal(invalid.lesson, undefined);
  assert.equal(invalid.hasExternalDeepLink, false);

  const duelLink = parseShellUrlState("?duel=room-42&book=vision-one");
  assert.equal(duelLink.book, "vision-one");
  assert.equal(duelLink.hasExternalDeepLink, true);

  const challengeLink = parseShellUrlState("?challenge=abc&class=XYZ123");
  assert.equal(challengeLink.hasExternalDeepLink, true);

  assert.equal(isValidViewId("notebook"), true);
  assert.equal(isValidViewId("unknown-tab"), false);
  assert.equal(isAvailableBookId("vision-one"), true);
  assert.equal(isAvailableBookId("fake-book"), false);
});

test("Phase 1-2b: buildShellUrl builds clean ?book=&view= URLs and preserves duel/challenge/class params", () => {
  assert.equal(buildShellUrl("grade-11", "tutor"), "/?book=grade-11&view=tutor");
  assert.equal(buildShellUrl("grade-11", "home"), "/?book=grade-11");
  assert.equal(buildShellUrl("grade-11", "shelf"), "/?view=shelf");
  assert.equal(buildShellUrl("vision-one", "chapter", "", "/", 3), "/?book=vision-one&view=chapter&lesson=3");
  assert.equal(
    buildShellUrl("vision-one", "games", "?duel=r1&challenge=c2&class=AB12&utm=ignore"),
    "/?duel=r1&challenge=c2&class=AB12&book=vision-one&view=games",
  );
  assert.equal(isShellManagedHistoryState({ __shellNav: true, bookId: "vision-one", view: "tutor" }), true);
  assert.equal(isShellManagedHistoryState({ foo: 1 }), false);
  assert.equal(isShellManagedHistoryState(null), false);
});

test("Phase 1-3 & 1-4: useBookShellState wires popstate + history sync, DeepLinkGate respects shell state, and all files obey <= 180 lines", () => {
  const hookSrc = readRel("src/components/book/shell/use-book-shell-state.ts");
  assert.ok(hookSrc.includes("popstate"), "useBookShellState must listen to popstate");
  assert.ok(hookSrc.includes("commitShellHistory"), "useBookShellState must sync History API");
  assert.ok(hookSrc.includes("data-boot-book"), "CLS boot guard must remain intact");

  const gateSrc = readRel("src/components/book/deep-link-gate.tsx");
  assert.ok(gateSrc.includes("isShellManagedHistoryState"), "DeepLinkGate must skip shell-managed refresh state");

  const budgets: Array<{ rel: string; max: number }> = [
    { rel: "src/components/book/shell/shell-url-sync.ts", max: 115 },
    { rel: "src/components/book/shell/use-book-shell-state.ts", max: 175 },
    { rel: "src/lib/nav-store.ts", max: 130 },
    { rel: "src/components/book/deep-link-gate.tsx", max: 80 },
    { rel: "src/lib/shell-nav-v2-phase1.test.ts", max: 150 },
  ];
  for (const { rel, max } of budgets) {
    const lines = readRel(rel).split("\n").length;
    assert.ok(lines <= max, `Expected ${rel} <= ${max} lines, got ${lines}`);
  }
});

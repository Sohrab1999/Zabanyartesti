import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

test("Phase 5: practice UI files obey strict line caps, zero thick borders, and anchor contracts", () => {
  const specs: readonly [string, number][] = [
    ["src/components/book/grammar/grammar-mini-check.tsx", 195],
    ["src/components/book/grammar/practice/practice-stage-header.tsx", 140],
    ["src/components/book/grammar/practice/grammar-practice-panel.tsx", 190],
    ["src/components/book/grammar/practice/diagnostic-check-card.tsx", 190],
    ["src/components/book/grammar/practice/remediation-card.tsx", 190],
  ];

  for (const [rel, cap] of specs) {
    const src = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    const lines = src.split("\n").length;
    assert.ok(lines <= cap, `${rel} has ${lines} lines (exceeds ${cap} cap)`);
    assert.doesNotMatch(src, /border-[lr]-4/, `${rel} must not use thick left/right borders`);
  }

  const panelSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/grammar/practice/grammar-practice-panel.tsx"),
    "utf8",
  );
  assert.match(panelSrc, /id=\{omitAnchorId \? undefined : `grammar-practice-\$\{topic\.lessonId\}`\}/);
  const stageSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/grammar/practice/practice-stage-header.tsx"),
    "utf8",
  );
  assert.match(stageSrc, /data-practice-stage-bar="true"/);

  const miniSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/grammar/grammar-mini-check.tsx"),
    "utf8",
  );
  assert.match(miniSrc, /<GrammarPracticePanel topic=\{registeredTopic\} omitAnchorId \/>/);
  assert.match(miniSrc, /data-grammar-study-actions="true"/);
});

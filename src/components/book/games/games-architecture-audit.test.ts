import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const GAMES_ROOT = path.resolve(process.cwd(), "src/components/book/games");

function walkCodeFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkCodeFiles(full));
    } else if (entry.isFile() && (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx"))) {
      files.push(full);
    }
  }
  return files;
}

describe("ممیزی خودکار معماری ۱۵ بازی آموزشی (فاز ۶-۲)", () => {
  it("هیچ فایل کدی (.ts / .tsx) در کل پوشهٔ src/components/book/games بیش از ۲۰۰ خط نیست", () => {
    const allFiles = walkCodeFiles(GAMES_ROOT);
    assert.ok(allFiles.length >= 100, "باید تمام فایل‌های کد بازی‌ها پیمایش شوند");

    const violations: string[] = [];
    for (const filePath of allFiles) {
      const content = fs.readFileSync(filePath, "utf8");
      const lineCount = content.replace(/\n$/, "").split("\n").length;
      if (lineCount > 200) {
        const rel = path.relative(process.cwd(), filePath);
        violations.push(`${rel} (${lineCount} خط)`);
      }
    }

    assert.deepEqual(
      violations,
      [],
      `فایل‌های زیر از سقف ۲۰۰ خط عبور کرده‌اند:\n${violations.join("\n")}`,
    );
  });

  it("تصمیم مالک O4: هیچ کامپوننت UI در بازی‌ها برچسب یا Attribution مربوط به Word Atlas را نمایش نمی‌دهد", () => {
    const allUiFiles = walkCodeFiles(GAMES_ROOT).filter(
      (f) => f.endsWith(".tsx") && !f.endsWith(".test.tsx"),
    );

    const forbiddenPatterns = [
      /designfuchen/i,
      /Word\s+Atlas/i,
      /منبع\s*تصویر/,
    ];

    const violations: string[] = [];
    for (const filePath of allUiFiles) {
      const content = fs
        .readFileSync(filePath, "utf8")
        .replace(/^import\s+.*$/gm, "");
      for (const pat of forbiddenPatterns) {
        if (pat.test(content)) {
          const rel = path.relative(process.cwd(), filePath);
          violations.push(`${rel} (matched ${pat})`);
        }
      }
    }

    assert.deepEqual(
      violations,
      [],
      `تخطی از قاعدهٔ O4 در فایل‌های زیر:\n${violations.join("\n")}`,
    );
  });

  it("ماژول‌های تفکیک‌شدهٔ quiz/ و wordle/ زیر سقف ۱۷۵ الی ۱۹۰ خط هستند", () => {
    const expectedModules = [
      "quiz/setup-panel.tsx",
      "quiz/quiz-history-card.tsx",
      "quiz/quiz-filter-controls.tsx",
      "quiz/result-view.tsx",
      "quiz/quiz-review-list.tsx",
      "quiz/question-card.tsx",
      "wordle/index.tsx",
      "wordle/use-wordle-game.ts",
      "wordle/use-wordle-actions.ts",
      "wordle/playing-view.tsx",
      "wordle/wordle-keyboard.tsx",
      "wordle/setup-panel.tsx",
      "wordle/done-view.tsx",
    ];

    for (const rel of expectedModules) {
      const full = path.join(GAMES_ROOT, rel);
      assert.ok(fs.existsSync(full), `فایل ${rel} باید وجود داشته باشد`);
      const lines = fs.readFileSync(full, "utf8").replace(/\n$/, "").split("\n").length;
      assert.ok(lines <= 190, `فایل ${rel} دارای ${lines} خط است (سقف مجاز ۱۹۰ خط)`);
    }
  });
});

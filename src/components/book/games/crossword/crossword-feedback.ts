// ─── لایهٔ بازخورد صوتی، لمسی، SRS و افکت‌های حل/خطای واژه در جدول متقاطع ───

import { globalFeedbackBus, hudFlyCoords } from "@/lib/game-feel/feedback-bus";
import { recordSRS } from "@/lib/srs-store";
import { speak } from "@/lib/speak";
import { playSound } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import { cellKey, cellsOf, type Placement } from "./generator";

/** بازخورد کوتاه تایپ یا راهنما */
export function emitKeyTapFeedback(): void {
  playSound("click");
  buzz("light");
}

/** بازخورد خطای بررسی واژه */
export function emitWrongWordFeedback(): void {
  playSound("wrong");
  buzz("error");
  globalFeedbackBus.emit({ kind: "on_error", tier: "small", flashTone: "rose" });
}

/** ثبت SRS، تلفظ صوتی، افکت پروازی و پیام دسترس‌پذیر هنگام تکمیل یک یا چند واژه */
export function emitSolvedWordsFeedback(
  newlySolved: readonly Placement[],
  totalSolvedCount: number,
  totalPlacements: number,
  speed: number,
): string {
  for (const p of newlySolved) {
    recordSRS(p.raw, true);
    speak(p.word.toLowerCase(), { speed });
  }
  playSound("correct");
  buzz("success");

  const first = newlySolved[0]!;
  const cells = cellsOf(first);
  const mid = cells[Math.floor(cells.length / 2)] ?? cells[0]!;
  const allDone = totalSolvedCount >= totalPlacements;

  globalFeedbackBus.emit({
    kind: allDone ? "on_victory" : totalSolvedCount >= 2 ? "on_combo" : "on_correct",
    tier: allDone ? "large" : "medium",
    scoreDelta: newlySolved.length,
    comboCount: totalSolvedCount,
    ...hudFlyCoords(`[data-cw-cell="${cellKey(mid[0], mid[1])}"]`),
    flashTone: "emerald",
  });

  return `واژهٔ «${first.word}» کامل شد`;
}

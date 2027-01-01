"use client";

import { CheckCircle2, Compass, Eye, Lightbulb, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, faNum } from "@/lib/utils";
import { SquashStretchBox } from "../juice/squash-stretch-box";
import { VocabIllustration } from "../../atlas/vocab-illustration";
import { directionArrowOf, type Placement } from "./engine";

interface WordSearchCluesPanelProps {
  clues: Placement[];
  found: Set<string>;
  showWords: boolean;
  setShowWords: React.Dispatch<React.SetStateAction<boolean>>;
  hintTarget: Placement | null;
  hintTier: number;
  triggerProgressiveHint: () => void;
}

/**
 * پنل سرنخ‌ها + راهنمای مرحله‌ای ۴ لایه (جهت کلمه ↔ تصویر آموزشی واژه ↔ خانهٔ اول ↔ آشکارسازی کامل)
 */
export function WordSearchCluesPanel({
  clues,
  found,
  showWords,
  setShowWords,
  hintTarget,
  hintTier,
  triggerProgressiveHint,
}: WordSearchCluesPanelProps) {
  const dirInfo = hintTarget ? directionArrowOf(hintTarget.cells) : null;
  const firstCell = hintTarget?.cells[0];

  return (
    <div className="space-y-3">
      {/* نوار راهنمای مرحله‌ای ۴ لایه */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/8 p-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          {hintTarget && hintTier >= 2 && (
            <VocabIllustration
              word={hintTarget.raw}
              meaningFa={hintTarget.meaning}
              size="xs"
              enableZoom
            />
          )}
          <div className="min-w-0 flex-1 space-y-0.5 text-xs">
            {hintTarget && hintTier > 0 ? (
              <>
                <div className="flex flex-wrap items-center gap-1.5 font-bold text-amber-700 dark:text-amber-300">
                  <span>سرنخ واژهٔ «{hintTarget.meaning}»:</span>
                  {dirInfo && (
                    <Badge variant="outline" className="gap-1 border-amber-500/40 text-[10px]">
                      <Compass size={11} />
                      {dirInfo.arrow} {dirInfo.labelFa}
                    </Badge>
                  )}
                  {hintTier >= 3 && firstCell && (
                    <Badge variant="outline" className="gap-1 border-teal-500/40 text-[10px] text-teal-700 dark:text-teal-300">
                      <MapPin size={11} />
                      شروع: ردیف {faNum(firstCell[0] + 1)}، ستون {faNum(firstCell[1] + 1)}
                    </Badge>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {hintTier === 1 && "لایه ۱/۴: جهت قرارگیری واژه مشخص شد (برای تصویر و خانهٔ اول دوباره بزن)"}
                  {hintTier === 2 && "لایه ۲/۴: تصویر آموزشی و جهت واژه فعال شد"}
                  {hintTier === 3 && "لایه ۳/۴: خانهٔ اول واژه در جدول با کادر طلایی درخشان شد"}
                  {hintTier >= 4 && `لایه ۴/۴: مسیر کامل واژه (${hintTarget.base}) روی جدول روشن شد`}
                </p>
              </>
            ) : (
              <p className="text-[11px] text-muted-foreground">
                گیر کردی؟ از راهنمای مرحله‌ای ۴ لایه (جهت ← تصویر ← خانهٔ اول ← مسیر کامل) کمک بگیر.
              </p>
            )}
          </div>
        </div>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={triggerProgressiveHint}
          className="h-8 shrink-0 gap-1 border-amber-500/45 text-[11px] font-bold text-amber-700 hover:bg-amber-500/15 dark:text-amber-300"
        >
          <Lightbulb size={13} />
          {hintTier === 0 ? "راهنمای مرحله‌ای (۱/۴)" : hintTier < 4 ? `ارتقای راهنما (${faNum(hintTier + 1)}/۴)` : "سرنخ واژهٔ بعدی"}
        </Button>
      </div>

      {/* لیست سرنخ‌های معنی فارسی */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-[13px] font-bold">سرنخ‌ها (معنی فارسی)</p>
          <button
            type="button"
            aria-pressed={showWords}
            onClick={() => setShowWords((v) => !v)}
            className="flex items-center gap-1 text-[11px] font-bold text-muted-foreground transition-colors hover:text-foreground"
          >
            <Eye size={13} />
            {showWords ? "پنهان‌کردن واژه‌ها" : "نمایش واژه‌ها"}
          </button>
        </div>
        <div className="grid gap-1.5 sm:grid-cols-2">
          {clues.map((p, i) => {
            const done = found.has(p.base);
            const isHinted = hintTarget?.base === p.base && hintTier > 0 && !done;
            return (
              <SquashStretchBox key={p.base} tier="small" pulseKey={done || isHinted}>
                <div
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg border p-2 text-[11px] sm:text-xs",
                    done
                      ? "border-primary/30 bg-primary/5 text-muted-foreground line-through"
                      : isHinted
                        ? "border-amber-500/50 bg-amber-500/10 font-bold"
                        : "border-border bg-card",
                  )}
                >
                  <span className="shrink-0 font-black text-amber-600 dark:text-amber-400">{faNum(i + 1)}.</span>
                  <span className="min-w-0 flex-1 truncate">{p.meaning}</span>
                  {(showWords || (isHinted && hintTier >= 4)) && (
                    <span dir="ltr" className="shrink-0 font-en font-black text-teal-600 dark:text-teal-400">
                      {p.base}
                    </span>
                  )}
                  {done && <CheckCircle2 size={13} className="shrink-0 text-primary" />}
                </div>
              </SquashStretchBox>
            );
          })}
        </div>
      </div>
    </div>
  );
}

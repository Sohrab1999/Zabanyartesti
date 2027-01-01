"use client";

import { ArrowLeft, ArrowRight, Flag, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useBook, useBookData } from "@/lib/book-context";
import { faNum } from "@/components/book/games/shared";
import { useSpeakingStudioPrefs } from "./speaking-prefs-store";
import { useShadowingSession } from "./use-shadowing-session";
import { ShadowingDoneView, ShadowingPickView } from "./shadowing-pick-done";
import { ShadowingUnitCard } from "./shadowing-unit-card";

function ToggleRow({
  id, label, checked, onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <span className="flex items-center gap-1.5">
      <Switch id={id} checked={checked} onCheckedChange={onChange} aria-label={label} />
      <Label htmlFor={id} className="cursor-pointer text-xs font-bold">{label}</Label>
    </span>
  );
}

export function ShadowingPractice() {
  const { bookId } = useBook();
  const data = useBookData();
  const prefs = useSpeakingStudioPrefs(bookId);
  const sh = useShadowingSession();

  if (sh.phase === "pick") {
    return (
      <ShadowingPickView
        readings={data.readings}
        completedIds={prefs.completedShadowings}
        scenarioScores={prefs.scenarioScores}
        onStartReading={sh.startReading}
      />
    );
  }

  if (sh.phase === "done") {
    return (
      <ShadowingDoneView
        reading={sh.reading}
        practiced={sh.practiced}
        scores={sh.scores}
        totalUnits={sh.units.length}
        chunkMode={sh.chunkMode}
        onRestart={(r) => sh.startReading(r, sh.chunkMode)}
        onPickAnother={() => sh.setPhase("pick")}
      />
    );
  }

  const r = sh.reading;
  if (!r) return null;
  const m = sh.units.length;
  const pctPos = m > 0 ? Math.round(((sh.idx + 1) / m) * 100) : 0;
  const practicedCount = sh.practiced.filter(Boolean).length;
  const pctPracticed = m > 0 ? Math.round((practicedCount / m) * 100) : 0;
  const unitNoun = sh.chunkMode === "sentence" ? "جمله" : "پاراگراف";

  return (
    <div className="mx-auto max-w-2xl space-y-4 rise-in xl:max-w-3xl">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 dir="ltr" className="font-en text-left text-base font-black leading-6 text-primary">{r.title}</h2>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
            <span className="font-bold text-foreground">{r.titleFa}</span>
            <span aria-hidden="true">·</span>
            <span>درس {faNum(r.lesson)}</span>
          </div>
        </div>
        <Button variant="ghost" size="sm" className="min-h-11 shrink-0 gap-1.5 text-xs text-muted-foreground" onClick={sh.exitPractice}>
          <LogOut size={14} aria-hidden /> خروج
        </Button>
      </div>

      <div className="space-y-1.5">
        <Progress value={pctPos} aria-label={`پیشرفت — ${unitNoun} ${faNum(sh.idx + 1)} از ${faNum(m)}`} className="h-1.5" />
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] tabular-nums text-muted-foreground">
          <span>{unitNoun} {faNum(sh.idx + 1)} از {faNum(m)}</span>
          <span aria-hidden="true">·</span>
          <span>تمرین‌شده: {faNum(pctPracticed)}٪</span>
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border bg-card/60 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-muted-foreground">شیوهٔ نمایش متن:</span>
          <div className="inline-flex rounded-xl border bg-muted/60 p-0.5 text-xs" role="group" aria-label="شیوهٔ تفکیک متن سایه‌خوانی">
            <button
              type="button"
              onClick={() => sh.setChunkMode("sentence")}
              aria-pressed={sh.chunkMode === "sentence"}
              className={cn(
                "rounded-lg px-3 py-1 font-bold transition-colors",
                sh.chunkMode === "sentence" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              جمله‌به‌جمله (پیشنهادی)
            </button>
            <button
              type="button"
              onClick={() => sh.setChunkMode("paragraph")}
              aria-pressed={sh.chunkMode === "paragraph"}
              className={cn(
                "rounded-lg px-3 py-1 font-bold transition-colors",
                sh.chunkMode === "paragraph" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              پاراگراف کامل
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-2.5">
          <ToggleRow id="sh-slow" label="آهسته" checked={sh.slow} onChange={sh.setSlow} />
          <ToggleRow id="sh-fa" label="ترجمه" checked={sh.showFa} onChange={sh.setShowFa} />
          <ToggleRow id="sh-auto" label="پخش خودکار" checked={sh.auto} onChange={sh.toggleAuto} />
          <ToggleRow id="sh-rec" label="حالت ضبط" checked={sh.recMode} onChange={sh.toggleRecMode} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" className="min-h-11 gap-1.5" onClick={sh.goPrev} disabled={sh.idx === 0}>
          <ArrowRight size={15} aria-hidden /> قبلی
        </Button>
        <Button variant="outline" className="min-h-11 gap-1.5" onClick={sh.goNext}>
          بعدی <ArrowLeft size={15} aria-hidden />
        </Button>
        <div className="mr-auto">
          <Button variant="ghost" size="sm" className="min-h-11 gap-1.5 text-xs text-muted-foreground" onClick={sh.finishNow}>
            <Flag size={14} aria-hidden /> پایان تمرین
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        {sh.units.map((unit, i) => (
          <ShadowingUnitCard
            key={unit.id}
            unit={unit}
            index={i}
            active={i === sh.idx}
            isLast={i === m - 1}
            showFa={sh.showFa}
            speaking={sh.speaking}
            recState={sh.recState}
            elapsed={sh.elapsed}
            maxSeconds={sh.maxSeconds}
            audioBlobUrl={sh.audioBlobUrl}
            isFallback={sh.isFallback}
            fallbackMessage={sh.fallbackMessage}
            asrError={sh.asrError}
            score={sh.scores[i]}
            heard={i === sh.idx ? sh.heard : null}
            practiced={Boolean(sh.practiced[i])}
            typingMode={sh.typingMode}
            typedInput={sh.typedInput}
            onRef={(el) => { sh.lineElsRef.current[i] = el; }}
            onListen={sh.listenNow}
            onRecord={() => void sh.handleRecButton()}
            onToggleTyping={sh.toggleTypingMode}
            onTypedInputChange={sh.setTypedInput}
            onSubmitTyped={sh.submitTyped}
            onRetry={sh.retryCurrentUnit}
            onNext={sh.goNext}
          />
        ))}
      </div>
    </div>
  );
}

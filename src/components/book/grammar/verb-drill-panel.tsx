"use client";

import { useState } from "react";
import { ArrowLeft, CheckCircle2, Eye, RotateCcw, Target, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import { SpeakButton } from "../speak-button";
import { recordVerbMastery } from "./grammar-studio-store";
import { matchVerbFormInput, type IrregularVerbWithPattern } from "./verb-drill-logic";

interface VerbDrillPanelProps {
  queue: IrregularVerbWithPattern[];
  roundSize: 5 | 10;
  onChangeRoundSize: (size: 5 | 10) => void;
  onExitToTable: () => void;
}

export function VerbDrillPanel({ queue, roundSize, onChangeRoundSize, onExitToTable }: VerbDrillPanelProps) {
  const [activeQueue, setActiveQueue] = useState<IrregularVerbWithPattern[]>(queue);
  const [idx, setIdx] = useState(0);
  const [pastInput, setPastInput] = useState("");
  const [ppInput, setPpInput] = useState("");
  const [checked, setChecked] = useState<{ pastOk: boolean; ppOk: boolean } | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [missedVerbs, setMissedVerbs] = useState<IrregularVerbWithPattern[]>([]);
  const [finished, setFinished] = useState(false);

  const current = activeQueue[idx] ?? null;

  function restartWith(nextQueue: IrregularVerbWithPattern[]) {
    setActiveQueue(nextQueue);
    setIdx(0); setPastInput(""); setPpInput(""); setChecked(null);
    setCorrectCount(0); setMissedVerbs([]); setFinished(false);
  }

  function evaluate(gaveUp = false) {
    if (!current || checked) return;
    const pastOk = !gaveUp && matchVerbFormInput(pastInput, current.past);
    const ppOk = !gaveUp && matchVerbFormInput(ppInput, current.participle);
    setChecked({ pastOk, ppOk });
    if (pastOk && ppOk) {
      setCorrectCount((c) => c + 1);
      recordVerbMastery(current.base, "mastered");
    } else {
      setMissedVerbs((prev) => (prev.some((v) => v.base === current.base) ? prev : [...prev, current]));
      recordVerbMastery(current.base, "weak");
    }
  }

  function handleNext() {
    if (idx + 1 >= activeQueue.length) { setFinished(true); return; }
    setIdx((i) => i + 1); setPastInput(""); setPpInput(""); setChecked(null);
  }

  if (activeQueue.length === 0) {
    return (
      <Card>
        <CardContent className="space-y-3 p-6 text-center">
          <p className="text-sm font-bold text-foreground">فعلی در این فیلتر برای شروع تمرین پیدا نشد.</p>
          <Button type="button" variant="outline" size="sm" onClick={onExitToTable} className="min-h-10 rounded-lg text-xs font-bold sm:h-9 sm:min-h-0">بازگشت به جدول افعال</Button>
        </CardContent>
      </Card>
    );
  }

  if (finished) {
    return (
      <Card>
        <CardContent className="space-y-4 p-5 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 size={22} aria-hidden />
          </div>
          <div>
            <h2 className="text-base font-black text-foreground">پایان راند تمرین افعال</h2>
            <p className="mt-1 text-xs font-semibold text-muted-foreground tabular-nums">
              پاسخ کاملاً درست: {faNum(correctCount)} از {faNum(activeQueue.length)} فعل
              {missedVerbs.length > 0 && ` · ${faNum(missedVerbs.length)} فعل در «افعال سخت من» ثبت شد`}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {missedVerbs.length > 0 && (
              <Button type="button" size="sm" onClick={() => restartWith(missedVerbs)} className="min-h-10 gap-1.5 rounded-lg text-xs font-black sm:h-9 sm:min-h-0">
                <RotateCcw size={13} aria-hidden /> مرور اشتباه‌های همین راند ({faNum(missedVerbs.length)})
              </Button>
            )}
            <Button type="button" variant="outline" size="sm" onClick={() => restartWith(queue)} className="min-h-10 rounded-lg text-xs font-bold sm:h-9 sm:min-h-0">راند تازه</Button>
            <Button type="button" variant="ghost" size="sm" onClick={onExitToTable} className="min-h-10 rounded-lg text-xs font-bold sm:h-9 sm:min-h-0">بازگشت به جدول</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!current) return null;
  const bothOk = Boolean(checked && checked.pastOk && checked.ppOk);

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
          <div className="flex items-center gap-2 text-xs font-black text-primary tabular-nums">
            <Target size={15} aria-hidden /> <span>تمرین فعال تایپی</span>
            <span className="text-muted-foreground">· فعل {faNum(idx + 1)} از {faNum(activeQueue.length)}</span>
          </div>
          <div className="flex items-center gap-1" role="group" aria-label="تعداد افعال هر راند">
            {([5, 10] as const).map((sz) => (
              <button
                key={sz} type="button" onClick={() => onChangeRoundSize(sz)} aria-pressed={roundSize === sz}
                className={cn("min-h-9 rounded-lg px-2.5 text-xs font-bold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:h-8 sm:min-h-0", roundSize === sz ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground")}
              >
                {faNum(sz)} فعلی
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/40 p-3.5">
          <div>
            <p dir="ltr" className="font-en text-left text-xl font-black text-primary">{current.base}</p>
            <p className="mt-0.5 text-xs font-bold text-foreground">
              {current.meaning} <span className="font-en text-muted-foreground">· {current.pattern}</span>
            </p>
          </div>
          {checked && <SpeakButton text={`${current.base}, ${current.past}, ${current.participle}`} showSlow />}
        </div>

        <form onSubmit={(e) => { e.preventDefault(); evaluate(false); }} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              { label: "شکل دوم (گذشته — Past Simple)", val: pastInput, set: setPastInput, ph: "مثلاً went", ok: checked?.pastOk, ans: current.past },
              { label: "شکل سوم (اسم مفعول — Past Participle)", val: ppInput, set: setPpInput, ph: "مثلاً gone", ok: checked?.ppOk, ans: current.participle },
            ].map((field) => (
              <label key={field.label} className="space-y-1">
                <span className="block text-xs font-bold text-muted-foreground">{field.label}</span>
                <Input
                  dir="ltr" value={field.val} onChange={(e) => field.set(e.target.value)} disabled={checked !== null}
                  placeholder={field.ph} autoCapitalize="none" autoCorrect="off" spellCheck={false}
                  className={cn("font-en h-10 bg-background text-left text-sm font-semibold", checked && (field.ok ? "border-emerald-500 bg-emerald-500/10" : "border-amber-500 bg-amber-500/10"))}
                />
                {checked && !field.ok && (
                  <span dir="ltr" className="font-en block text-left text-xs font-black text-emerald-700 dark:text-emerald-300">
                    پاسخ درست: {field.ans}
                  </span>
                )}
              </label>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {checked ? (
              <>
                <span role="status" className={cn("inline-flex items-center gap-1.5 text-xs font-black", bothOk ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300")}>
                  {bothOk ? <CheckCircle2 size={15} aria-hidden /> : <XCircle size={15} aria-hidden />}
                  <span>{bothOk ? "کاملاً درست! در فهرست مسلط ثبت شد." : "در فهرست افعال سخت ثبت شد تا دوباره مرور شود."}</span>
                </span>
                <Button type="button" size="sm" onClick={handleNext} className="min-h-10 gap-1.5 rounded-lg px-4 text-xs font-black sm:h-9 sm:min-h-0">
                  <span>{idx + 1 >= activeQueue.length ? "مشاهدهٔ نتیجه" : "فعل بعدی"}</span>
                  <ArrowLeft size={14} aria-hidden />
                </Button>
              </>
            ) : (
              <>
                <Button type="button" variant="ghost" size="sm" onClick={() => evaluate(true)} className="min-h-10 gap-1.5 rounded-lg text-xs font-bold text-muted-foreground sm:h-9 sm:min-h-0">
                  <Eye size={14} aria-hidden /> نمی‌دانم (نمایش پاسخ)
                </Button>
                <Button type="submit" size="sm" disabled={!pastInput.trim() && !ppInput.trim()} className="min-h-10 rounded-lg px-4 text-xs font-black sm:h-9 sm:min-h-0">
                  بررسی پاسخ
                </Button>
              </>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

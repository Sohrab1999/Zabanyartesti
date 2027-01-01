"use client";

import { ArrowLeft, ArrowRight, Keyboard, Loader2, Mic, Sparkles, Volume1 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { speak } from "@/lib/speak";
import { faNum } from "@/components/book/games/shared";
import { ClickableEnText } from "@/components/book/word-lookup";
import { SpeakButton } from "../speak-button";
import { PronunciationFeedbackPanel } from "./pronunciation-feedback-panel";
import { useSayIt } from "./use-say-it";
import { useSayItKeyboardShortcuts } from "./use-say-it-context";
import { SayItWordGrid } from "./say-it-word-grid";

export function SayItPractice() {
  const {
    lessonTabs, effectiveLesson, lessonPool, pool, current, lessonShort, phase, elapsed,
    maxSeconds, audioBlobUrl, isFallback, fallbackMessage, result, asrError, micError,
    typed, setTyped, supported, targetMode, setTargetMode, hasSentence, targetText,
    targetMeaning, statusFilter, setStatusFilter, searchQuery, setSearchQuery, typingMode,
    toggleTypingMode, prefs, currentBestScore, tokenDiffs, dueCountInLesson, weakCountInLesson,
    startWeakPractice, typedInputRef, onMicClick, startRecordingFlow, selectWord, changeLesson,
    pickRandomWord, goNextWord, goPrevWord, checkTyped, sayAgain,
  } = useSayIt();

  useSayItKeyboardShortcuts({
    enabled: Boolean(current && phase !== "processing"),
    onMic: onMicClick,
    onSpeak: () => { if (targetText) void speak(targetText); },
    onNext: goNextWord,
    onPrev: goPrevWord,
  });

  const showTypedBox = !supported || Boolean(micError) || typingMode;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 xl:max-w-4xl">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="انتخاب درس">
        {lessonTabs.map((t) => (
          <button
            key={t.lesson} type="button" onClick={() => changeLesson(t.lesson)}
            aria-pressed={effectiveLesson === t.lesson} disabled={phase === "processing"}
            className={cn(
              "flex min-h-10 items-center whitespace-nowrap rounded-xl border px-3.5 text-xs font-bold transition-colors",
              effectiveLesson === t.lesson
                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                : "border-transparent bg-muted text-muted-foreground hover:text-foreground",
            )}
          >
            {t.short}
          </button>
        ))}
      </div>

      {current && (
        <Card className="border-primary/20 bg-card/85 shadow-sm">
          <CardContent className="space-y-4 p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs tabular-nums text-muted-foreground">
                <span className="font-bold text-foreground">{lessonShort}</span>
                {current.pos && (<><span aria-hidden="true">·</span><span>{current.pos}</span></>)}
                {currentBestScore !== null && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className={cn("font-bold", currentBestScore >= 80 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-700 dark:text-amber-300")}>
                      بهترین امتیاز: {faNum(currentBestScore)}٪
                    </span>
                  </>
                )}
              </div>

              {hasSentence && (
                <div className="inline-flex rounded-xl border bg-muted/60 p-0.5 text-xs" role="group" aria-label="حالت تمرین">
                  <button type="button" onClick={() => setTargetMode("word")} className={cn("rounded-lg px-3 py-1 font-bold transition-colors", targetMode === "word" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
                    تک‌واژه
                  </button>
                  <button type="button" onClick={() => setTargetMode("sentence")} className={cn("flex items-center gap-1 rounded-lg px-3 py-1 font-bold transition-colors", targetMode === "sentence" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
                    <Sparkles size={12} aria-hidden /> جمله نمونه
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-col items-center gap-1.5 text-center">
              <div dir="ltr" className={cn("font-en font-black text-primary", targetMode === "sentence" ? "text-xl leading-relaxed sm:text-2xl" : "text-4xl")}>
                <ClickableEnText text={targetText} />
              </div>
              {targetMode === "word" && current.phonetic && (
                <p dir="ltr" className="font-mono text-xs text-muted-foreground">{current.phonetic}</p>
              )}
              <p className="text-sm leading-6 text-muted-foreground">{targetMeaning}</p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <SpeakButton text={targetText} size="lg" className="h-11 w-11" label={`روخوانی الگو: ${targetText}`} />
                <button type="button" onClick={() => void speak(targetText, { speed: 0.7 })} aria-label="روخوانی آهسته" className="flex h-11 items-center gap-1.5 rounded-xl bg-muted px-4 text-xs font-bold text-foreground transition-colors hover:bg-muted/70">
                  <Volume1 size={15} aria-hidden /> آهسته (0.7x)
                </button>
                {supported && (
                  <button type="button" onClick={toggleTypingMode} className="flex h-11 items-center gap-1.5 rounded-xl border bg-background px-3.5 text-xs font-bold text-muted-foreground transition-colors hover:text-foreground">
                    <Keyboard size={14} aria-hidden /> {typingMode ? "بستن کادر تایپ" : "به‌جای گفتن، تایپ کن"}
                  </button>
                )}
              </div>
            </div>

            {supported && (
              <div className="flex flex-col items-center gap-2 pt-1">
                <div className="flex items-center gap-4">
                  <Button type="button" variant="outline" size="sm" className="h-10 rounded-xl px-3.5 text-xs" onClick={goPrevWord} disabled={phase === "processing" || pool.length < 2}>
                    <ArrowRight size={14} className="ml-1" aria-hidden /> قبلی
                  </Button>
                  <button
                    type="button" onClick={onMicClick} disabled={phase === "processing"}
                    aria-label={phase === "recording" ? "توقف ضبط" : "شروع ضبط"}
                    aria-pressed={phase === "recording"} aria-busy={phase === "processing"}
                    className={cn(
                      "flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/25 transition-all",
                      phase === "recording" ? "animate-pulse ring-8 ring-primary/25" : "ring-4 ring-primary/15 hover:scale-105",
                      phase === "processing" && "cursor-wait opacity-70",
                    )}
                  >
                    {phase === "recording" ? (
                      <span className="soundwave flex h-5 items-end gap-[3px]" aria-hidden><span /><span /><span /><span /><span /></span>
                    ) : phase === "processing" ? <Loader2 size={26} className="animate-spin" aria-hidden /> : <Mic size={26} aria-hidden />}
                  </button>
                  <Button type="button" variant="outline" size="sm" className="h-10 rounded-xl px-3.5 text-xs" onClick={goNextWord} disabled={phase === "processing" || pool.length < 2}>
                    بعدی <ArrowLeft size={14} className="mr-1" aria-hidden />
                  </Button>
                </div>
                <p className="text-xs tabular-nums text-muted-foreground">
                  {phase === "recording"
                    ? `دارم گوش می‌دهم… ${faNum(Math.min(elapsed, maxSeconds))} از ${faNum(maxSeconds)} ثانیه`
                    : phase === "processing" ? "دارم صدایت را بررسی می‌کنم…" : "دکمهٔ میکروفن را بزن و عبارت بالا را بلند بگو"}
                </p>
                <p className="hidden text-[11px] text-muted-foreground/80 sm:block">
                  میان‌برها: Space ضبط · S پخش الگو · فلش‌ها پیمایش
                </p>
              </div>
            )}

            {(micError || asrError) && (
              <div role="alert" className="flex flex-wrap items-center gap-2 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
                <span className="min-w-0 flex-1">{micError ?? asrError}</span>
                {supported && (
                  <Button type="button" variant="outline" size="sm" className="h-10 shrink-0 rounded-xl border-amber-500/50 px-4 text-xs" onClick={() => void startRecordingFlow()}>
                    تلاش دوباره
                  </Button>
                )}
              </div>
            )}

            {showTypedBox && (
              <div className="space-y-2 rounded-2xl border bg-muted/30 p-3.5">
                <Label htmlFor="sayit-typed" className="text-xs font-bold">تایپ عبارت انگلیسی (حالت محیط ساکت / بدون میکروفن)</Label>
                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    ref={typedInputRef} id="sayit-typed" dir="ltr" className="font-en min-h-10 flex-1 text-start"
                    placeholder={targetMode === "sentence" ? "type the example sentence…" : "type the word…"}
                    value={typed} onChange={(e) => setTyped(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); checkTyped(); } }}
                  />
                  <Button type="button" className="min-h-10 shrink-0 rounded-xl px-5 text-xs" onClick={checkTyped} disabled={!typed.trim()}>
                    بررسی
                  </Button>
                </div>
              </div>
            )}

            {result && (
              <PronunciationFeedbackPanel
                score={result.score} tone={result.tone} label={result.label} said={result.said}
                targetText={targetText} tokenDiffs={tokenDiffs} audioBlobUrl={audioBlobUrl}
                isFallback={isFallback} fallbackMessage={fallbackMessage}
                onRetry={sayAgain} onNext={goNextWord} nextLabel="واژهٔ بعدی"
              />
            )}
          </CardContent>
        </Card>
      )}

      <SayItWordGrid
        pool={pool} totalInLesson={lessonPool.length} currentWord={current?.word}
        wordScores={prefs.wordScores} statusFilter={statusFilter} onStatusFilterChange={setStatusFilter}
        searchQuery={searchQuery} onSearchQueryChange={setSearchQuery}
        dueCount={dueCountInLesson} weakCount={weakCountInLesson} onStartWeakPractice={startWeakPractice}
        onSelectWord={selectWord} onPickRandom={pickRandomWord} disabled={phase === "processing"}
      />
    </div>
  );
}

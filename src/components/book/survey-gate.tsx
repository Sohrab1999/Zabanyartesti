"use client";

import { useEffect, useState } from "react";
import { MessageSquareHeart, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { faNum } from "@/components/book/games/shared";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCombinedRounds } from "@/lib/round-counters";
import {
  OPEN_SURVEY_EVENT,
  appendSurveyQuickTag,
  getSurveyTagsForScore,
} from "./community-feedback-helpers";
import { claimFeedbackModal, releaseFeedbackModal } from "./feedback/feedback-modal-gate";
import { SurveyScorePicker } from "./feedback/survey-score-picker";
import {
  DONE_KEY,
  LAST_SCORE_KEY,
  POSTPONE_KEY,
  readLastSurveyScore,
  submitSurveyResponse,
} from "./feedback/survey-client";

export { DONE_KEY, LAST_SCORE_KEY, submitSurveyResponse };

const MIN_ROUNDS = 10;
const OPEN_DELAY_MS = 3000;
const POSTPONE_COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000;
const TEXT_MAX = 200;

let gateEvaluated = false;

export function SurveyGate() {
  const rounds = useCombinedRounds();
  const [open, setOpen] = useState(false);
  const [score, setScore] = useState(0);
  const [lastScore, setLastScore] = useState(0);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const eligible = rounds >= MIN_ROUNDS;

  useEffect(() => {
    const onOpenManual = () => {
      const prev = readLastSurveyScore();
      setLastScore(prev);
      if (prev > 0) setScore((cur) => (cur > 0 ? cur : prev));
      claimFeedbackModal("survey", true);
      setOpen(true);
    };
    window.addEventListener(OPEN_SURVEY_EVENT, onOpenManual);
    return () => window.removeEventListener(OPEN_SURVEY_EVENT, onOpenManual);
  }, []);

  useEffect(() => {
    if (gateEvaluated || !eligible) return;
    gateEvaluated = true;
    try {
      if (localStorage.getItem(DONE_KEY)) return;
      const postponedAt = Number(localStorage.getItem(POSTPONE_KEY) || "0");
      if (postponedAt && Date.now() - postponedAt < POSTPONE_COOLDOWN_MS) return;
    } catch { /* noop */ }
    const t = setTimeout(() => {
      if (claimFeedbackModal("survey")) setOpen(true);
    }, OPEN_DELAY_MS);
    return () => { clearTimeout(t); gateEvaluated = false; };
  }, [eligible]);

  function handlePostpone() {
    if (busy) return;
    try { localStorage.setItem(POSTPONE_KEY, String(Date.now())); } catch { /* noop */ }
    releaseFeedbackModal("survey");
    setOpen(false);
  }

  async function handleSubmit() {
    if (!score || busy) return;
    setBusy(true);
    try {
      const ok = await submitSurveyResponse(score, text);
      if (ok) {
        setLastScore(score);
        setText("");
        releaseFeedbackModal("survey");
        setOpen(false);
      }
    } finally { setBusy(false); }
  }

  const quickTags = getSurveyTagsForScore(score);
  const isConstructive = score >= 1 && score <= 3;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handlePostpone(); }}>
      <DialogContent className="gap-4 rounded-2xl p-5 sm:max-w-md sm:p-6" dir="rtl" onOpenAutoFocus={(e) => e.preventDefault()}>
        <DialogHeader className="text-right">
          <DialogTitle className="flex items-center gap-2 text-right text-base font-bold">
            <MessageSquareHeart size={18} className="text-amber-500" aria-hidden />
            تجربه‌ات با کتابخانه ویژن چطور بود؟
          </DialogTitle>
          <DialogDescription className="text-right text-xs leading-6">
            نظرت مسیر نسخهٔ بعدی کتابخانه ویژن را مشخص می‌کند — در چند ثانیه امتیازت را ثبت کن.
          </DialogDescription>
        </DialogHeader>

        {lastScore > 0 && (
          <p className="rounded-lg border border-primary/25 bg-primary/8 px-3 py-2 text-xs font-semibold text-primary">
            امتیاز قبلی تو: {faNum(lastScore)} از {faNum(5)} (قابل ویرایش)
          </p>
        )}

        <SurveyScorePicker score={score} onChange={setScore} disabled={busy} />

        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground">
            {isConstructive ? "کدام بخش نیاز به بهبود دارد؟" : "کدام بخش بیشتر به کارت آمد؟"}
          </p>
          <div className="flex flex-wrap gap-2">
            {quickTags.map((tag) => {
              const active = text.includes(tag);
              return (
                <button
                  key={tag} type="button" disabled={busy}
                  onClick={() => setText((prev) => appendSurveyQuickTag(prev, tag, TEXT_MAX))}
                  className={
                    "min-h-10 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring " +
                    (active
                      ? "border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300"
                      : "border-border bg-muted/35 text-muted-foreground hover:border-amber-400 hover:text-foreground")
                  }
                >
                  + {tag}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <Textarea
            value={text} onChange={(e) => setText(e.target.value)} maxLength={TEXT_MAX} rows={3}
            placeholder={isConstructive ? "بگو چه مشکلی دیدی یا چه چیزی بهتر شود؟ (اختیاری)" : "دوست داری چه چیزی اضافه یا بهتر شود؟ (اختیاری)"}
            aria-label="توضیح یا پیشنهاد برای بهبود کتابخانه ویژن (اختیاری)"
            className="resize-none text-sm"
          />
          <p className="text-left text-xs tabular-nums text-muted-foreground" aria-live="polite">
            {faNum(text.length)} / {faNum(TEXT_MAX)}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button onClick={handleSubmit} disabled={!score || busy} className="min-h-11 gap-1.5 bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700">
            <Send size={14} aria-hidden />
            {busy ? "در حال ارسال…" : lastScore > 0 ? "به‌روزرسانی امتیاز" : "ارسال نظر"}
          </Button>
          <Button variant="outline" onClick={handlePostpone} disabled={busy} className="min-h-11 text-xs font-bold">
            بعداً
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

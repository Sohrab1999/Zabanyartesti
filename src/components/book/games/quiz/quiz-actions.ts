import { toast } from "sonner";
import { globalFeedbackBus } from "@/lib/game-feel/feedback-bus";
import { touchStreak } from "@/lib/streak-store";
import { awardQuizActivity } from "@/lib/gamification";
import { getMistakeCount, recordMistake, resolveMistake } from "@/lib/mistakes-store";
import { recordStudySession } from "@/lib/goal-store";
import { recordDailyResult, todayKey } from "@/lib/daily-store";
import { recordWeeklyResult, weekKeyOf } from "@/lib/weekly-store";
import { recordCombinedRound } from "@/lib/round-counters";
import { seedReviewFromQuiz } from "@/lib/srs-store";
import { enqueueOffline } from "@/lib/offline-queue";
import { recordGuestAttemptIdLocal } from "@/lib/guest-attempts-store";
import { safeReadJson } from "@/lib/safe-json";
import { playSound } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import { isAiFallbackResponse } from "../../ai/ai-pipeline";
import { matchVocabWordForOption } from "./quiz-session-logic";
import type { AiExplanationResult, Mode, PoolMeta, Question, SimilarBonus } from "./types";

export interface QuizFeedbackOrigin {
  originX?: number; originY?: number; targetX?: number; targetY?: number; streak?: number;
}

export async function fetchQuizQuestions(
  query: string, emptyMsg: string, errorMsg: string, signal?: AbortSignal,
): Promise<Question[] | null> {
  try {
    const res = await fetch(`/api/questions?${query}`, { signal });
    const data = await safeReadJson<{ questions?: Question[] }>(res);
    if (signal?.aborted) return null;
    if (!res.ok || !data?.questions?.length) return (toast.error(emptyMsg), null);
    return data.questions;
  } catch (err) {
    if (signal?.aborted || (err instanceof Error && err.name === "AbortError")) return null;
    return (toast.error(errorMsg), null);
  }
}

export async function fetchQuestionPoolMeta(bookId: string | null, signal?: AbortSignal): Promise<PoolMeta | null> {
  try {
    const res = await fetch(`/api/questions?meta=1&book=${encodeURIComponent(String(bookId ?? ""))}`, { signal });
    if (!res.ok || signal?.aborted) return null;
    const data = await safeReadJson<PoolMeta>(res);
    return data && typeof data.total === "number" ? data : null;
  } catch { return null; }
}

export function seedVocabReviewFromOption(correctOption: string | undefined, vocabAll: { word: string }[] | undefined): void {
  const matched = matchVocabWordForOption(correctOption, vocabAll);
  if (matched) seedReviewFromQuiz(matched);
}

export function evaluateQuizChoice(
  current: Question | undefined, optIdx: number, _mode: Mode,
  vocabAll: { word: string }[] | undefined, origin?: QuizFeedbackOrigin,
): void {
  if (!current) return;
  if (optIdx === current.answer) {
    playSound("correct"); buzz("success");
    const streak = origin?.streak ?? 1;
    globalFeedbackBus.emit({
      kind: streak >= 3 ? "on_combo" : "on_correct",
      tier: streak >= 3 ? "large" : "medium",
      scoreDelta: 1, comboCount: streak, flashTone: "emerald",
      originX: origin?.originX, originY: origin?.originY, targetX: origin?.targetX, targetY: origin?.targetY,
    });
    resolveMistake(current.id);
  } else {
    playSound("wrong"); buzz("error");
    globalFeedbackBus.emit({ kind: "on_error", tier: "medium", flashTone: "rose" });
    recordMistake(current.id);
    if (current.category === "vocabulary") seedVocabReviewFromOption(current.options[current.answer], vocabAll);
  }
}

export async function requestAiExplanation(args: {
  question: Question; bookId: string | null; bookTitle: string; gradeLabel: string; signal?: AbortSignal;
}): Promise<AiExplanationResult | null> {
  try {
    const res = await fetch("/api/explain", {
      method: "POST", headers: { "Content-Type": "application/json" }, signal: args.signal,
      body: JSON.stringify({
        text: args.question.text, options: args.question.options, answer: args.question.answer,
        book: { id: args.bookId, title: args.bookTitle, grade: args.gradeLabel },
      }),
    });
    const data = await safeReadJson<{ explanation?: string; fallback?: boolean; error?: string }>(res);
    if (args.signal?.aborted) return null;
    if (res.ok && data && typeof data.explanation === "string") {
      return { text: data.explanation, fallback: isAiFallbackResponse(res, data) };
    }
    return (toast.error(data?.error ?? "خطا در توضیح هوشمند"), null);
  } catch (err) {
    if (args.signal?.aborted || (err instanceof Error && err.name === "AbortError")) return null;
    return (toast.error("خطا در ارتباط با هوش مصنوعی"), null);
  }
}

export async function requestSimilarQuestion(args: {
  source: { text: string; options: string[]; answer: number };
  category: Question["category"]; bookId: string | null; bookTitle: string; gradeLabel: string; signal?: AbortSignal;
}): Promise<SimilarBonus | null> {
  try {
    const res = await fetch("/api/similar-question", {
      method: "POST", headers: { "Content-Type": "application/json" }, signal: args.signal,
      body: JSON.stringify({
        text: args.source.text, options: args.source.options, answer: args.source.answer, category: args.category,
        book: { id: args.bookId, title: args.bookTitle, grade: args.gradeLabel },
      }),
    });
    const data = await safeReadJson<{ question?: SimilarBonus; fallback?: boolean; error?: string }>(res);
    if (args.signal?.aborted) return null;
    if (!res.ok || !data?.question) return (toast.error(data?.error ?? "سؤال مشابه ساخته نشد — دوباره تلاش کن"), null);
    return { ...data.question, fallback: isAiFallbackResponse(res, data) };
  } catch (err) {
    if (args.signal?.aborted || (err instanceof Error && err.name === "AbortError")) return null;
    return (toast.error("خطا در ارتباط با هوش مصنوعی"), null);
  }
}

export function persistQuizFinish(args: {
  mode: Mode; category: string; lesson: string; questions: Question[]; answers: (number | null)[];
  correctCount: number; scorePct: number; elapsed: number; userName: string; mistakeCount?: number; bookId: string | null;
}): void {
  const { mode, category, lesson, questions, answers, correctCount, scorePct, elapsed, userName, bookId } = args;
  recordStudySession();
  const streak = touchStreak();
  awardQuizActivity(correctCount, questions.length);
  if (mode === "daily") recordDailyResult(todayKey(), scorePct, questions.length);
  if (mode === "weekly") recordWeeklyResult(weekKeyOf(), scorePct, questions.length);
  if (mode === "combined") recordCombinedRound();

  const attemptBody = {
    category: mode === "normal" ? category : mode, lesson: lesson === "all" ? 0 : Number(lesson),
    total: questions.length, correct: correctCount, duration: elapsed, name: userName || undefined,
    detail: questions.map((q, i) => ({ id: q.id, chosen: answers[i], answer: q.answer })), book: bookId,
  };

  fetch("/api/attempts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(attemptBody) })
    .then(async (res) => {
      if (!res.ok && res.status >= 500) throw new Error("server");
      const data = await safeReadJson<{ id?: string }>(res);
      if (data?.id) recordGuestAttemptIdLocal(data.id);
      if (res.ok) window.dispatchEvent(new CustomEvent("visionone:attempt-saved"));
      const badge = scorePct >= 80 ? "🏆" : "💪", pctFa = scorePct.toLocaleString("fa-IR");
      const liveRemainingMistakes = getMistakeCount();
      return toast.success(
        mode === "daily" ? `چالش امروز ثبت شد — ${pctFa}٪ ${badge}`
        : mode === "weekly" ? `چالش هفتگی ثبت شد — ${pctFa}٪ 📅 ${badge}`
        : mode === "review" ? `دور مرور تمام شد! ${liveRemainingMistakes.toLocaleString("fa-IR")} سؤال دیگر در دفتر اشتباهات مانده`
        : mode === "starred" ? `تمرین ستاره‌دارها ثبت شد — ${pctFa}٪ ⭐`
        : mode === "combined" ? `مرور ترکیبی ثبت شد — ${pctFa}٪ 🧩`
        : `نتیجه آزمون ذخیره شد ${userName ? `— موفق باشی ${userName}!` : "🎉"}${streak.count > 1 ? ` 🔥 زنجیره ${streak.count.toLocaleString("fa-IR")} روزه` : ""}`,
      );
    })
    .catch(() => {
      enqueueOffline({ url: "/api/attempts", method: "POST", body: attemptBody });
      toast("آزمونت ذخیره شد — وقتی اینترنت برگشت ارسال می‌شود 📴→📡");
    });
}

export async function downloadMistakesCsv(bookId: string | null, mistakeIds: string[], signal?: AbortSignal): Promise<void> {
  try {
    const res = await fetch(`/api/questions?count=${mistakeIds.length}&ids=${encodeURIComponent(mistakeIds.join(","))}&book=${encodeURIComponent(String(bookId ?? ""))}`, { signal });
    const data = await safeReadJson<{ questions?: Question[]; error?: string }>(res);
    if (signal?.aborted) return;
    const qs = res.ok && Array.isArray(data?.questions) ? data.questions : [];
    if (!res.ok || !qs.length) return void toast.error(data?.error ?? "سؤالی برای خروجی یافت نشد.");
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const rows = [
      ["ردیف", "متن سؤال", "پاسخ صحیح", "دسته", "مبحث", "سطح"].join(","),
      ...qs.map((q, i) => [i + 1, esc(q.text), esc(q.options[q.answer] ?? ""), q.category === "grammar" ? "گرامر" : "واژگان", esc(q.scope), esc(q.level)].join(",")),
    ];
    const url = URL.createObjectURL(new Blob(["\uFEFF" + rows.join("\r\n")], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url; a.download = "vision-one-mistakes.csv";
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    toast.success(`فایل CSV با ${qs.length.toLocaleString("fa-IR")} سؤال دانلود شد.`);
  } catch (err) {
    if (signal?.aborted || (err instanceof Error && err.name === "AbortError")) return;
    toast.error("دانلود فایل CSV ناموفق بود — اتصال را بررسی کن");
  }
}

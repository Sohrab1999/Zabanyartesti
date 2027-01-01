"use client";

import { useState } from "react";
import { CheckCircle2, Gamepad2, Loader2, RefreshCw, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { requestView } from "@/lib/nav-store";
import { faNum, fmtJalaliDate, readApiError, toEnDigits, type ClassSession } from "@/lib/class-store";
import {
  CHALLENGE_GAMES, challengeGameTitle, useClassChallenge,
  type ClassChallengeInfo, type ClassChallengePayload, type ClassChallengeRow,
} from "./use-class-challenge";
import { ChallengeLeaderboard } from "./challenge-leaderboard";

export { CHALLENGE_GAMES, challengeGameTitle, useClassChallenge, type ClassChallengeInfo, type ClassChallengePayload, type ClassChallengeRow };

export function TeacherChallengeCard({ session }: { session: ClassSession }) {
  const { data, error, refresh } = useClassChallenge(session, 15000);
  const [category, setCategory] = useState("speed-quiz");
  const [minScoreStr, setMinScoreStr] = useState("100");
  const [busy, setBusy] = useState(false);

  const challenge = data?.challenge ?? null;
  const rows = data?.rows ?? [];

  async function submit() {
    const minScore = Math.round(Number(toEnDigits(minScoreStr) || "0"));
    if (!Number.isFinite(minScore) || minScore < 1 || minScore > 10000) return void toast.error("حداقل امتیاز باید عددی بین ۱ تا ۱۰۰۰۰ باشد");
    setBusy(true);
    try {
      const res = await fetch(
        `/api/class/${encodeURIComponent(session.code)}/challenge?key=${encodeURIComponent(session.key)}&role=teacher`,
        { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ category, minScore }) },
      );
      if (res.status === 201) { toast.success("چالش جدید کلاس ثبت شد"); await refresh(); }
      else toast.error(await readApiError(res, "تعیین چالش ممکن نشد"));
    } catch {
      toast.error("ارتباط با سرور برقرار نشد");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="rise-in">
      <CardContent className="space-y-4 p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-sm font-bold">
            <Target size={16} className="text-amber-600 dark:text-amber-400" aria-hidden /> چالش بازی
          </h2>
          <div className="flex items-center gap-2">
            {challenge && <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">چالش فعال</span>}
            <Button type="button" variant="ghost" size="sm" onClick={() => void refresh()} className="min-h-9 gap-1 rounded-lg px-2 text-xs font-semibold text-muted-foreground" aria-label="به‌روزرسانی رده‌بندی چالش">
              <RefreshCw size={13} aria-hidden /> به‌روزرسانی
            </Button>
          </div>
        </div>

        <div className="space-y-2.5 rounded-xl border bg-muted/20 p-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="challenge-game" className="text-[11px] text-muted-foreground">بازی</Label>
              <select id="challenge-game" value={category} onChange={(e) => setCategory(e.target.value)} className="min-h-11 w-full rounded-lg border border-input bg-card px-3 text-xs font-medium shadow-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-primary/30" aria-label="انتخاب بازی چالش">
                {CHALLENGE_GAMES.map((g) => <option key={g.key} value={g.key}>{g.title}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="challenge-min-score" className="text-[11px] text-muted-foreground">حداقل امتیاز هدف (۱ تا ۱۰۰۰۰)</Label>
              <Input id="challenge-min-score" value={minScoreStr} onChange={(e) => setMinScoreStr(toEnDigits(e.target.value).replace(/\D/g, "").slice(0, 5))} inputMode="numeric" autoComplete="off" placeholder="مثلاً ۱۰۰" className="min-h-11 tabular-nums" aria-label="حداقل امتیاز هدف چالش" />
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="button" disabled={busy} onClick={() => void submit()} className="min-h-10 gap-1.5 rounded-lg text-xs font-semibold" aria-label="تعیین چالش برای کلاس">
              {busy ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <Target size={15} aria-hidden />} تعیین چالش
            </Button>
          </div>
        </div>

        {challenge ? (
          <p className="rounded-xl border border-amber-500/25 bg-amber-500/5 px-3 py-2.5 text-xs leading-relaxed tabular-nums text-foreground/90">
            چالش فعلی: <strong>{challengeGameTitle(challenge.category)}</strong> · حداقل امتیاز: <strong>{faNum(challenge.minScore)}</strong> · شروع: {fmtJalaliDate(challenge.createdAt)}
          </p>
        ) : (
          <p className="rounded-xl bg-muted/45 p-3 text-center text-xs text-muted-foreground">هنوز چالشی تعیین نشده است — با فرم بالا اولین چالش کلاس را بساز.</p>
        )}

        {error && <p className="rounded-xl bg-muted/45 p-3 text-center text-xs text-muted-foreground" role="status">{error}</p>}

        {challenge && (
          <div aria-label="رده‌بندی چالش کلاس">
            {rows.length === 0 ? <p className="rounded-xl bg-muted/45 p-3 text-center text-xs text-muted-foreground">هنوز کسی در این چالش بازی نکرده است.</p> : <ChallengeLeaderboard rows={rows} />}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function StudentChallengeCard({ session }: { session: ClassSession }) {
  const { data, error } = useClassChallenge(session, 30000);
  const challenge = data?.challenge ?? null;
  const rows = data?.rows ?? [];
  const myNameNorm = (session.name ?? "").trim().replace(/\s+/g, " ").toLowerCase();
  const isMe = (name: string) => myNameNorm.length > 0 && name.trim().replace(/\s+/g, " ").toLowerCase() === myNameNorm;
  const mine = myNameNorm ? rows.find((r) => isMe(r.name)) : undefined;
  const top5 = rows.slice(0, 5);

  return (
    <Card className="rise-in">
      <CardContent className="space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-sm font-bold">
            <Target size={16} className="text-amber-600 dark:text-amber-400" aria-hidden /> چالش بازی کلاس
          </h2>
          {challenge && (
            <Button type="button" size="sm" variant="outline" onClick={() => requestView("games")} className="min-h-9 gap-1.5 rounded-lg border-amber-500/35 bg-amber-500/10 px-3 text-xs font-semibold text-amber-800 hover:bg-amber-500/20 dark:text-amber-300">
              <Gamepad2 size={14} aria-hidden /> ورود به آزمایشگاه بازی‌ها
            </Button>
          )}
        </div>
        {!challenge ? (
          <p className="rounded-xl bg-muted/45 p-3 text-center text-xs text-muted-foreground">معلم هنوز چالشی تعیین نکرده است.</p>
        ) : (
          <div className="space-y-3">
            <p className="rounded-xl border border-amber-500/25 bg-amber-500/5 px-3 py-2.5 text-xs leading-relaxed tabular-nums text-foreground/90">
              بازی <strong>{challengeGameTitle(challenge.category)}</strong> · حداقل امتیاز هدف: <strong>{faNum(challenge.minScore)}</strong>
            </p>
            <p role="status" className={cn("flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs leading-relaxed tabular-nums", mine?.reachedGoal ? "border border-emerald-500/25 bg-emerald-500/8 text-emerald-800 dark:text-emerald-300" : "bg-muted/45 text-muted-foreground")}>
              {mine?.reachedGoal ? <CheckCircle2 size={15} className="shrink-0" aria-hidden /> : <Target size={15} className="shrink-0" aria-hidden />}
              <span>
                {mine ? (mine.reachedGoal ? <>بهترین امتیاز تو <strong>{faNum(mine.bestScore)}</strong> — به هدف رسیدی.</> : <>بهترین امتیاز تو <strong>{faNum(mine.bestScore)}</strong> — برای رسیدن به هدف دوباره بازی کن.</>) : "هنوز در این چالش بازی نکردی — از دکمه بالا وارد آزمایشگاه بازی‌ها شو."}
              </span>
            </p>
            {top5.length > 0 && (
              <div aria-label="۵ نفر برتر چالش">
                <p className="mb-1.5 text-[11px] font-medium text-muted-foreground">۵ نفر برتر کلاس:</p>
                <ChallengeLeaderboard rows={top5} isMe={isMe} compact />
              </div>
            )}
          </div>
        )}
        {error && !challenge && <p className="rounded-xl bg-muted/45 p-3 text-center text-xs text-muted-foreground" role="status">{error}</p>}
      </CardContent>
    </Card>
  );
}

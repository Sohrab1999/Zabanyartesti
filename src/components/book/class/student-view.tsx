"use client";

import { useEffect, useState } from "react";
import { BookOpen, LogOut, RefreshCw, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { fmtClock, setClassSession, useClassSession, useClassStatePoll } from "@/lib/class-store";
import { consumeViewIntent, useViewIntent } from "@/lib/view-intent";
import { resolveClassBookLabel } from "./class-v2-helpers";
import { LivePlayer } from "./live-player";
import { StudentChallengeCard } from "./challenge";
import { NotificationsCard, StudentAssignmentsCard } from "./student-panels";
import { StudentLiveBanner } from "./student-live-banner";

export function StudentView() {
  const session = useClassSession();
  const { state, lastSync, liveEnded, connStatus, refresh } = useClassStatePoll();
  const currentCode = session?.code ?? null;
  const [playerState, setPlayerState] = useState<{ code: string | null; open: boolean }>({
    code: currentCode,
    open: false,
  });
  const [confirmLeave, setConfirmLeave] = useState(false);
  const playerOpen = currentCode !== null && playerState.code === currentCode && playerState.open;

  const viewIntent = useViewIntent();
  const liveActive = state?.live != null && state.live.status !== "finished";
  const liveFinished = liveEnded || state?.live?.status === "finished";
  const bookLabel = resolveClassBookLabel(state?.classroom.book);

  useEffect(() => {
    if (!session || viewIntent?.view !== "class") return;
    const t = setTimeout(() => {
      const c = consumeViewIntent("class");
      if (!c) return;
      if (c.section === "live" && liveActive && currentCode) {
        setPlayerState({ code: currentCode, open: true });
      } else {
        const id = c.section === "live" ? "class-live-section" : "class-assignments-section";
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 0);
    return () => clearTimeout(t);
  }, [session, viewIntent, liveActive, currentCode]);

  if (!session) return null;
  if (playerOpen) {
    return <LivePlayer onExit={() => setPlayerState({ code: currentCode, open: false })} />;
  }

  const liveBanner = (
    <StudentLiveBanner
      liveActive={liveActive}
      liveFinished={liveFinished}
      onEnter={() => setPlayerState({ code: currentCode, open: true })}
    />
  );

  return (
    <div className="mx-auto max-w-2xl space-y-4" aria-label="نمای دانش‌آموز">
      <div className="rise-in flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4">
        <div className="min-w-0 space-y-1">
          <h1 className="truncate text-lg font-bold">{state?.classroom.name ?? "کلاس"}</h1>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] text-muted-foreground">
            <span>معلم: {state?.classroom.teacherName ?? "—"}</span>
            <span className="inline-flex items-center gap-1 rounded-md border bg-muted/40 px-1.5 py-0.5 text-[11px] font-medium text-foreground/85">
              <BookOpen size={12} className="text-primary" aria-hidden /> {bookLabel}
            </span>
            {lastSync !== null && <span className="tabular-nums">به‌روزرسانی: {fmtClock(lastSync)}</span>}
            {connStatus !== "ok" && (
              <button
                type="button"
                onClick={refresh}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 hover:underline dark:text-amber-400"
              >
                <WifiOff size={12} aria-hidden /> تلاش مجدد <RefreshCw size={11} aria-hidden />
              </button>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            dir="ltr"
            className="font-en rounded-lg border border-primary/35 bg-primary/5 px-2.5 py-1 text-sm font-bold tracking-[0.2em] text-primary tabular-nums"
          >
            {session.code}
          </span>
          {confirmLeave ? (
            <div className="flex items-center gap-1">
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  setClassSession(null);
                  toast.success("از کلاس خارج شدی");
                }}
                className="min-h-10 px-2.5 text-[12px] font-bold"
              >
                تأیید خروج
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setConfirmLeave(false)} className="min-h-10 px-2 text-[12px]">
                انصراف
              </Button>
            </div>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmLeave(true)}
              className="min-h-10 gap-1.5 px-2.5 text-[12px] font-semibold text-muted-foreground"
              aria-label="ترک کلاس"
            >
              <LogOut size={15} aria-hidden /> ترک کلاس
            </Button>
          )}
        </div>
      </div>

      {liveActive && liveBanner}
      <NotificationsCard state={state} session={session} refresh={refresh} />
      <div id="class-assignments-section">
        <StudentAssignmentsCard state={state} session={session} refresh={refresh} />
      </div>
      <StudentChallengeCard session={session} />
      {!liveActive && liveBanner}
    </div>
  );
}

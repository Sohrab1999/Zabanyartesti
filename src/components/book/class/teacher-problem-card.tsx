"use client";

import { useState } from "react";
import { Lightbulb, Loader2, Megaphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { faNum, readApiError, type ClassSession, type ClassState } from "@/lib/class-store";
import { buildProblemReviewMessage } from "./class-v2-helpers";

export function ProblemCard({
  state,
  session,
  refresh,
}: {
  state: ClassState | null;
  session?: ClassSession;
  refresh?: () => void;
}) {
  const [sending, setSending] = useState(false);
  const problem = state?.problem;
  const ws = problem?.weekSummary;
  const liveWrong = problem?.liveWrong ?? [];

  async function sendReviewNotice() {
    if (!session || sending || liveWrong.length === 0) return;
    const text = buildProblemReviewMessage(liveWrong);
    if (!text) return;
    setSending(true);
    try {
      const res = await fetch(`/api/class/${encodeURIComponent(session.code)}/notifications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teacherKey: session.key, text }),
      });
      if (res.status === 201) {
        toast.success("اعلان مرور واژه‌های مشکل‌دار برای کلاس ارسال شد");
        refresh?.();
      } else {
        toast.error(await readApiError(res, "ارسال اعلان مرور ممکن نشد"));
      }
    } catch {
      toast.error("ارتباط با سرور برقرار نشد");
    } finally {
      setSending(false);
    }
  }

  return (
    <Card className="rise-in rise-in-2">
      <CardContent className="space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-sm font-bold">
            <Lightbulb size={16} className="text-amber-600 dark:text-amber-400" aria-hidden />
            واژه‌های مشکل‌دار و گزارش هفته
          </h2>
          {session && liveWrong.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={sending}
              onClick={() => void sendReviewNotice()}
              className="min-h-9 gap-1.5 rounded-lg border-amber-500/35 bg-amber-500/8 px-3 text-xs font-semibold text-amber-800 hover:bg-amber-500/15 dark:text-amber-300"
            >
              {sending ? <Loader2 size={13} className="animate-spin" aria-hidden /> : <Megaphone size={13} aria-hidden />}
              ارسال اعلان مرور این واژه‌ها
            </Button>
          )}
        </div>

        {liveWrong.length > 0 ? (
          <div className="flex flex-wrap gap-1.5" aria-label="واژه‌های مشکل‌دار">
            {liveWrong.map((w) => (
              <span
                key={w.content}
                className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/8 px-2.5 py-1 text-xs text-amber-800 dark:text-amber-300"
              >
                <span dir="ltr" className="font-en max-w-[190px] truncate font-semibold sm:max-w-[260px]">
                  {w.content}
                </span>
                <span aria-hidden className="text-amber-600/60">·</span>
                <span className="shrink-0 text-[11px] tabular-nums">{faNum(w.count)} خطا</span>
              </span>
            ))}
          </div>
        ) : (
          <p className="rounded-xl bg-muted/45 p-3 text-center text-xs text-muted-foreground">
            هنوز خطای پرتکراری در آزمون‌های زنده ثبت نشده است.
          </p>
        )}

        {ws && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-teal-500/25 bg-teal-500/5 px-3 py-2.5 text-xs tabular-nums text-foreground/90">
            <span>آزمون‌های ۷ روز اخیر: <strong>{faNum(ws.attempts)}</strong></span>
            <span aria-hidden className="text-muted-foreground">·</span>
            <span>میانگین کلاس: <strong>{ws.avgPercent != null ? `${faNum(Math.round(ws.avgPercent))}٪` : "—"}</strong></span>
            <span aria-hidden className="text-muted-foreground">·</span>
            <span>اعضای فعال: <strong>{faNum(ws.activeMembers)}</strong></span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { faNum, readApiError, type ClassSession, type ClassState } from "@/lib/class-store";

export function NotificationsCard({
  state, session, refresh,
}: {
  state: ClassState | null;
  session: ClassSession;
  refresh: () => void;
}) {
  const [markingCode, setMarkingCode] = useState<string | null>(null);
  const aliveRef = useRef(true);
  const activeCodeRef = useRef(session.code);
  const marking = markingCode === session.code;

  useEffect(() => {
    aliveRef.current = true;
    return () => { aliveRef.current = false; };
  }, []);

  useEffect(() => { activeCodeRef.current = session.code; }, [session.code]);

  const notifications = state?.notifications ?? [];
  const unread = state?.unreadCount ?? 0;

  async function markAll() {
    if (marking) return;
    const reqCode = session.code;
    const reqKey = session.key;
    setMarkingCode(reqCode);
    try {
      const res = await fetch(`/api/class/${encodeURIComponent(reqCode)}/notifications`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: reqKey }),
      });
      if (!aliveRef.current || activeCodeRef.current !== reqCode) return;
      if (res.ok) {
        refresh();
      } else {
        const msg = await readApiError(res, "علامت‌زدن ممکن نشد");
        if (aliveRef.current && activeCodeRef.current === reqCode) toast.error(msg);
      }
    } catch {
      if (aliveRef.current && activeCodeRef.current === reqCode) toast.error("ارتباط با سرور برقرار نشد");
    } finally {
      if (aliveRef.current && activeCodeRef.current === reqCode) setMarkingCode(null);
    }
  }

  return (
    <Card className="rise-in rise-in-1">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-sm font-bold">
            <Bell size={16} className="text-primary" aria-hidden /> اعلان‌ها
            {unread > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-amber-500/15 px-1.5 text-[11px] font-bold text-amber-700 tabular-nums dark:text-amber-400">
                {faNum(unread)}
              </span>
            )}
          </h2>
          {unread > 0 && (
            <Button variant="ghost" size="sm" disabled={marking} onClick={() => void markAll()} className="min-h-9 gap-1 px-2 text-[12px] font-semibold text-primary">
              {marking ? <Loader2 size={13} className="animate-spin" aria-hidden /> : <CheckCircle2 size={13} aria-hidden />}
              خواندم
            </Button>
          )}
        </div>
        {notifications.length === 0 ? (
          <p className="rounded-xl bg-muted/50 p-3 text-center text-[12px] text-muted-foreground">فعلاً اعلانی ثبت نشده است.</p>
        ) : (
          <ul className="max-h-96 space-y-2 overflow-y-auto pe-1" aria-label="فهرست اعلان‌ها">
            {notifications.map((n) => (
              <li
                key={n.id}
                className={cn(
                  "flex items-start gap-2 rounded-xl border px-3 py-2.5 text-[13px] leading-relaxed",
                  !n.read && "border-amber-500/30 bg-amber-500/5",
                  n.read && "bg-muted/20 text-foreground/75",
                )}
              >
                {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-sm bg-amber-500" aria-hidden />}
                <span className="min-w-0 flex-1">{n.text}</span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

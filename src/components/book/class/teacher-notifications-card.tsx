"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Megaphone, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { readApiError, type ClassSession } from "@/lib/class-store";
import { TEACHER_NOTIFICATION_PRESETS } from "./class-studio-helpers";

export function TeacherNotificationsCard({
  session,
  refresh,
}: {
  session: ClassSession;
  refresh: () => void;
}) {
  const [scopedCode, setScopedCode] = useState(session.code);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const aliveRef = useRef(true);
  const activeCodeRef = useRef(session.code);

  if (scopedCode !== session.code) {
    setScopedCode(session.code);
    setText("");
    setBusy(false);
  }

  useEffect(() => {
    aliveRef.current = true;
    return () => { aliveRef.current = false; };
  }, []);

  useEffect(() => {
    activeCodeRef.current = session.code;
  }, [session.code]);

  async function send() {
    if (busy) return;
    const t = text.trim();
    if (!t) { toast.error("متن اعلان را بنویس"); return; }
    const reqCode = session.code;
    const reqKey = session.key;
    setBusy(true);
    try {
      const res = await fetch(`/api/class/${encodeURIComponent(reqCode)}/notifications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teacherKey: reqKey, text: t }),
      });
      if (!aliveRef.current || activeCodeRef.current !== reqCode) return;
      if (res.status === 201) {
        toast.success("اعلان برای همه اعضای کلاس ارسال شد");
        setText("");
        refresh();
      } else {
        const msg = await readApiError(res, "ارسال اعلان ممکن نشد");
        if (aliveRef.current && activeCodeRef.current === reqCode) toast.error(msg);
      }
    } catch {
      if (aliveRef.current && activeCodeRef.current === reqCode) toast.error("ارتباط با سرور برقرار نشد");
    } finally {
      if (aliveRef.current && activeCodeRef.current === reqCode) setBusy(false);
    }
  }

  return (
    <Card className="rise-in">
      <CardContent className="space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-sm font-bold">
            <Megaphone size={16} className="text-primary" aria-hidden /> اعلان به کلاس
          </h2>
          <div className="flex flex-wrap gap-1.5" aria-label="الگوهای پیام سریع">
            {TEACHER_NOTIFICATION_PRESETS.map((np) => (
              <button
                key={np.id}
                type="button"
                onClick={() => setText(np.text)}
                className="min-h-8 rounded-lg border bg-muted/40 px-2.5 py-1 text-[11px] font-semibold text-foreground/85 transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {np.label}
              </button>
            ))}
          </div>
        </div>
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="مثلاً فردا آزمون درس ۳ داریم — واژگان و گرامر را مرور کنید."
          rows={2}
          maxLength={300}
          className="min-h-11 resize-none"
          aria-label="متن اعلان"
        />
        <div className="flex justify-end">
          <Button type="button" size="sm" disabled={busy} onClick={() => void send()} className="min-h-10 gap-1.5 rounded-lg px-4 text-xs font-semibold">
            {busy ? <Loader2 size={14} className="animate-spin" aria-hidden /> : <Send size={14} aria-hidden />}
            ارسال به همه
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

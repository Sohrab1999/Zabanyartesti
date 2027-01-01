"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { Download, Palette, Share2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { useBook } from "@/lib/book-context";
import { getActiveBookSnapshot } from "@/lib/book-storage";
import { useUserName } from "@/lib/name-store";
import { cn } from "@/lib/utils";
import { collectStats, drawCard, H, W } from "./progress-card/canvas-painter";
import {
  PROGRESS_CARD_THEMES,
  resolveProfileDisplayName,
  type ProgressCardThemeId,
} from "./profile/profile-studio-helpers";

export function getProgressCardFilename(bookId = getActiveBookSnapshot()): string {
  const slug = bookId && bookId.trim() ? bookId.trim() : "english-platform";
  return `${slug}-progress-card.png`;
}

export function ProgressCardGenerator({ activeVocabTotal }: { activeVocabTotal: number | null }) {
  const { bookId } = useBook();
  const { data: session, status } = useSession();
  const user = session?.user;
  const localName = useUserName();
  const displayName = resolveProfileDisplayName(user?.username, localName);
  const [themeId, setThemeId] = useState<ProgressCardThemeId>("emerald");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawnKeyRef = useRef<string | null>(null);

  const drawNow = useCallback(async () => {
    try {
      await document.fonts.load("bold 92px Estedad");
      await document.fonts.load("bold 46px Estedad");
    } catch {
      /* fallback sans-serif */
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawCard(canvas, collectStats(activeVocabTotal), displayName, user?.avatar ?? null, themeId);
  }, [displayName, user?.avatar, activeVocabTotal, themeId]);

  const drawKey = `${bookId ?? ""}:${displayName ?? ""}:${user?.avatar ?? ""}:${activeVocabTotal ?? ""}:${themeId}`;

  useEffect(() => {
    if (status === "loading") return;
    if (drawnKeyRef.current === drawKey) return;
    drawnKeyRef.current = drawKey;
    void drawNow();
  }, [status, drawKey, drawNow]);

  function toPngBlob(): Promise<Blob | null> {
    return new Promise((resolve) => {
      const canvas = canvasRef.current;
      if (!canvas) { resolve(null); return; }
      canvas.toBlob((b) => resolve(b), "image/png");
    });
  }

  function saveBlob(blob: Blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = getProgressCardFilename(bookId);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  async function handleDownload() {
    await drawNow();
    const blob = await toPngBlob();
    if (!blob) { toast.error("ساخت تصویر ممکن نشد"); return; }
    saveBlob(blob);
    toast.success("کارت پیشرفت دانلود شد 🖼️");
  }

  async function handleShare() {
    await drawNow();
    const blob = await toPngBlob();
    if (!blob) { toast.error("ساخت تصویر ممکن نشد"); return; }
    const file = new File([blob], getProgressCardFilename(), { type: "image/png" });
    const files = [file];
    if (typeof navigator !== "undefined" && navigator.canShare?.({ files })) {
      try {
        await navigator.share({
          files,
          title: "کارت پیشرفت من — ویژن‌وان",
          text: "پیشرفت یادگیری انگلیسی من در ویژن‌وان 🦉",
        });
        return;
      } catch {
        return;
      }
    }
    saveBlob(blob);
    toast.info("مرورگر اشتراک‌گذاری فایل را پشتیبانی نمی‌کند — تصویر دانلود شد");
  }

  return (
    <Card className="rise-in overflow-hidden border-primary/25">
      <CardContent className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <Sparkles size={19} />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-black">کارت پیشرفت من ✨</h2>
              <p className="text-[11px] leading-5 text-muted-foreground">
                آمارت یک‌جا روی یک کارت قشنگ — تم دلخواهت را انتخاب کن، دانلودش کن یا برای دوستانت بفرست.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-xl border bg-muted/40 p-1" role="group" aria-label="تم کارت پیشرفت">
            <Palette size={13} className="mx-1 text-muted-foreground" aria-hidden />
            {PROGRESS_CARD_THEMES.map((t) => {
              const active = themeId === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setThemeId(t.id)}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors",
                    active ? "bg-primary text-primary-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 flex justify-center overflow-hidden">
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            aria-label="پیش‌نمایش کارت پیشرفت من"
            className="h-auto w-full max-w-[540px] rounded-2xl border shadow-md"
          />
        </div>

        <div className="mx-auto mt-4 grid w-full max-w-[540px] grid-cols-2 gap-2">
          <Button className="gap-1.5" onClick={() => void handleDownload()}>
            <Download size={15} /> دانلود تصویر
          </Button>
          <Button variant="outline" className="gap-1.5" onClick={() => void handleShare()}>
            <Share2 size={15} /> اشتراک‌گذاری
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

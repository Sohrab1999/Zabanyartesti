"use client";

import { useState } from "react";
import { Bell, BookOpen, Heart, Library, Lightbulb, Scale, Smartphone, Star, Zap } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useBook } from "@/lib/book-context";
import { requestView } from "@/lib/nav-store";
import { triggerQuickInstall, usePwaState } from "@/lib/pwa-store";
import { setViewIntent } from "@/lib/view-intent";
import { OPEN_SURVEY_EVENT } from "./community-feedback-helpers";
import { OPEN_INSTALL_EVENT } from "./pwa-install-guide";
import { SourcesSheet } from "./sources-sheet";
import { SurveyGate } from "./survey-gate";
import { OPEN_WHATS_NEW_EVENT, useWhatsNewUnseen } from "./whats-new";

const BTN =
  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border bg-background/80 px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function AppFooter({ className }: { className?: string } = {}) {
  const { data, meta } = useBook();
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const hasUnseenNews = useWhatsNewUnseen();
  const { isStandalone, canPrompt } = usePwaState();

  function openSuggestions() {
    setViewIntent({ view: "rewards", section: "suggestions" });
    requestView("rewards");
  }

  async function handleInstallClick() {
    if (!canPrompt) {
      window.dispatchEvent(new CustomEvent(OPEN_INSTALL_EVENT));
      return;
    }
    const outcome = await triggerQuickInstall();
    if (outcome === "accepted") {
      toast.success("کتابخانه ویژن در حال نصب روی دستگاه شماست");
    } else if (outcome !== "dismissed") {
      window.dispatchEvent(new CustomEvent(OPEN_INSTALL_EVENT));
    }
  }

  return (
    <>
      <footer data-boot-footer className={cn("mt-auto w-full border-t bg-card/50", className)}>
        <div className="mx-auto max-w-6xl space-y-3.5 px-4 py-5 xl:max-w-[1440px]">
          <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-right">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                {data ? <BookOpen size={17} aria-hidden /> : <Library size={17} aria-hidden />}
              </span>
              <div className="leading-tight">
                <p className="text-sm font-bold">{data ? data.info.title : "کتابخانه ویژن — کتاب‌های زبان انگلیسی"}</p>
                <p className="text-xs text-muted-foreground">
                  {data ? data.info.edition : meta ? meta.gradeLabel : "یک کتاب را از قفسه انتخاب کن"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-muted-foreground">
              <p className="flex items-center gap-1.5">
                ساخته‌شده با <Heart size={13} className="fill-rose-500 text-rose-500" aria-hidden /> برای دانش‌آموزان ایران
              </p>
            </div>
          </div>

          <nav aria-label="دسترسی سریع بازخورد و منابع" className="grid grid-cols-2 gap-2 border-t border-border/50 pt-3.5 sm:flex sm:flex-wrap sm:items-center sm:justify-between">
            <div className="contents sm:flex sm:flex-wrap sm:items-center sm:gap-2">
              <button type="button" onClick={() => window.dispatchEvent(new CustomEvent(OPEN_WHATS_NEW_EVENT))} className={BTN}>
                <Bell size={14} className="text-amber-500" aria-hidden />
                <span>تازه‌ها</span>
                {hasUnseenNews && (
                  <span className="rounded-sm bg-amber-500/20 px-1.5 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">جدید</span>
                )}
              </button>
              <button type="button" onClick={openSuggestions} className={BTN}>
                <Lightbulb size={14} className="text-amber-500" aria-hidden />
                <span>پیشنهادها</span>
              </button>
              <button type="button" onClick={() => window.dispatchEvent(new CustomEvent(OPEN_SURVEY_EVENT))} className={BTN}>
                <Star size={14} className="text-amber-500" aria-hidden />
                <span>ثبت امتیاز</span>
              </button>
            </div>
            <div className="contents sm:flex sm:flex-wrap sm:items-center sm:gap-2">
              {!isStandalone && (
                <button type="button" onClick={() => void handleInstallClick()} className={BTN}>
                  {canPrompt ? <Zap size={14} className="text-primary" aria-hidden /> : <Smartphone size={14} className="text-primary" aria-hidden />}
                  <span>{canPrompt ? "نصب فوری اپ" : "نصب اپ"}</span>
                </button>
              )}
              <button type="button" onClick={() => setSourcesOpen(true)} className={isStandalone ? BTN : `${BTN} col-span-2 sm:col-span-1`}>
                <Scale size={14} className="text-primary" aria-hidden />
                <span>منابع</span>
              </button>
            </div>
          </nav>
        </div>
      </footer>

      <SourcesSheet open={sourcesOpen} onClose={() => setSourcesOpen(false)} />
      <SurveyGate />
    </>
  );
}

"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { ArrowLeft, Bell, Check, MessageSquarePlus } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getBookMeta } from "@/data/books/registry";
import { LATEST_WHATS_NEW_ID, WHATS_NEW, isWhatsNewEntryUnseen, isWhatsNewSeen } from "@/data/whats-new";
import { getActiveBookSnapshot, setActiveBookId } from "@/lib/book-storage";
import { wasDeepLinkUsed } from "@/lib/deep-link";
import { requestView } from "@/lib/nav-store";
import { setViewIntent } from "@/lib/view-intent";
import { resolveWhatsNewAction, resolveWhatsNewTarget, type WhatsNewTargetMeta } from "./community-feedback-helpers";
import { claimFeedbackModal, releaseFeedbackModal } from "./feedback/feedback-modal-gate";

const SEEN_KEY = "visionone:whats-new-seen";
const CHANGED_EVENT = "visionone:whats-new-changed";
export const OPEN_WHATS_NEW_EVENT = "visionone:open-whats-new";
let seenIdCache: string | null | undefined;

function readSeenId(): string | null {
  if (seenIdCache === undefined) {
    try { seenIdCache = localStorage.getItem(SEEN_KEY); } catch { seenIdCache = null; }
  }
  return seenIdCache;
}

function subscribeSeen(cb: () => void): () => void {
  window.addEventListener(CHANGED_EVENT, cb);
  return () => window.removeEventListener(CHANGED_EVENT, cb);
}

function markAllSeen(): void {
  seenIdCache = LATEST_WHATS_NEW_ID;
  try { localStorage.setItem(SEEN_KEY, LATEST_WHATS_NEW_ID); } catch { /* noop */ }
  window.dispatchEvent(new Event(CHANGED_EVENT));
}

export function useWhatsNewUnseen(): boolean {
  return useSyncExternalStore(subscribeSeen, () => !isWhatsNewSeen(readSeenId()), () => false);
}

export function WhatsNewDialog() {
  const [open, setOpen] = useState(false);
  const [seenOnOpen, setSeenOnOpen] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      const currentSeen = readSeenId();
      if (!wasDeepLinkUsed() && !isWhatsNewSeen(currentSeen) && claimFeedbackModal("whats-new")) {
        setSeenOnOpen(currentSeen);
        setOpen(true);
      }
    }, 1500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onOpen = () => {
      setSeenOnOpen(readSeenId());
      claimFeedbackModal("whats-new", true);
      setOpen(true);
    };
    window.addEventListener(OPEN_WHATS_NEW_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_WHATS_NEW_EVENT, onOpen);
  }, []);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      markAllSeen();
      releaseFeedbackModal("whats-new");
    }
  }

  function jumpToFeature(target: WhatsNewTargetMeta) {
    const prevBook = getActiveBookSnapshot();
    handleOpenChange(false);
    if (target.targetBookId && prevBook !== target.targetBookId) {
      setActiveBookId(target.targetBookId);
      const bookMeta = getBookMeta(target.targetBookId);
      if (bookMeta) toast.info(`باز شدن در «${bookMeta.title}» — از بالای صفحه قابل تغییر است`);
    }
    requestView(target.view);
  }

  function jumpToSuggestions() {
    handleOpenChange(false);
    setViewIntent({ view: "rewards", section: "suggestions" });
    requestView("rewards");
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="flex max-h-[85dvh] max-w-lg flex-col gap-3 rounded-2xl p-5 sm:p-6"
        dir="rtl"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <DialogHeader className="shrink-0 text-right">
          <DialogTitle className="flex items-center gap-2 text-base font-bold sm:text-lg">
            <Bell size={18} className="text-amber-500" aria-hidden />
            تازه‌های کتابخانه ویژن
          </DialogTitle>
          <DialogDescription className="text-xs leading-6">
            خلاصهٔ امکانات جدید کتابخانه ویژن — با یک لمس مستقیم وارد هر بخش شو.
          </DialogDescription>
        </DialogHeader>

        <div className="relative min-h-0 flex-1 overflow-y-auto pl-1">
          <div className="space-y-3 pb-4">
            {WHATS_NEW.map((entry) => {
              const unseen = isWhatsNewEntryUnseen(entry.id, seenOnOpen);
              const action = resolveWhatsNewTarget(entry.id, getActiveBookSnapshot()) ?? (() => {
                const legacy = resolveWhatsNewAction(entry.id);
                return legacy ? { ...legacy, targetBookId: getActiveBookSnapshot() } : null;
              })();
              return (
                <article key={entry.id} className={"rounded-xl border p-4 " + (unseen ? "border-amber-500/40 bg-amber-500/5" : "bg-card/60")}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">{entry.date}</span>
                    {unseen && (
                      <span className="rounded-md border border-amber-500/35 bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                        جدید
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-foreground">{entry.title}</h3>
                  <ul className="mt-2 space-y-1.5">
                    {entry.items.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs leading-6 text-muted-foreground">
                        <Check size={14} className="mt-1 shrink-0 text-primary" aria-hidden />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  {action && (
                    <div className="mt-3">
                      <button
                        type="button" onClick={() => jumpToFeature(action)}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-primary/35 bg-primary/10 px-3.5 py-2 text-xs font-bold text-primary transition-colors hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span>{action.label}</span>
                        <ArrowLeft size={14} aria-hidden />
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
          <div aria-hidden className="pointer-events-none sticky bottom-0 h-7 w-full bg-gradient-to-t from-background via-background/80 to-transparent" />
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-2 border-t pt-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button" onClick={jumpToSuggestions}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-bold text-foreground transition-colors hover:border-amber-500/40 hover:bg-amber-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <MessageSquarePlus size={14} className="text-amber-600 dark:text-amber-400" aria-hidden />
            <span>ایده‌ای برای نسخه بعدی داری؟</span>
          </button>
          <button
            type="button" onClick={() => handleOpenChange(false)}
            className="inline-flex min-h-10 items-center justify-center rounded-xl bg-primary px-5 py-2 text-xs font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            متوجه شدم
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default WhatsNewDialog;

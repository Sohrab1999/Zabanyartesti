"use client";

import { Bell, Lightbulb, Moon, MoreVertical, SlidersHorizontal, Smartphone, Star, Sun, Zap } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { requestView } from "@/lib/nav-store";
import { triggerQuickInstall, usePwaState } from "@/lib/pwa-store";
import { useIsDark, setDark } from "@/lib/theme-store";
import { setViewIntent } from "@/lib/view-intent";
import { OPEN_SURVEY_EVENT } from "../community-feedback-helpers";
import { GlobalSearchButton } from "../global-search";
import { ProfileButton } from "../profile-button";
import { OPEN_WHATS_NEW_EVENT, useWhatsNewUnseen } from "../whats-new";
import { OPEN_INSTALL_EVENT } from "../pwa-install-guide";
import { OPEN_VOICE_SETTINGS_EVENT } from "../audio/voice-settings-helpers";

export { BookSwitcherDropdown } from "./book-switcher-dropdown";

export function HeaderActionsBar() {
  const dark = useIsDark();
  const hasUnseenNews = useWhatsNewUnseen();
  const { isStandalone, canPrompt } = usePwaState();

  function openSuggestions() {
    setViewIntent({ view: "rewards", section: "suggestions" });
    requestView("rewards");
  }

  async function handleInstallAction() {
    if (!canPrompt) {
      window.dispatchEvent(new CustomEvent(OPEN_INSTALL_EVENT));
      return;
    }
    const outcome = await triggerQuickInstall();
    if (outcome === "accepted") {
      toast.success("کتابخانه ویژن در حال نصب روی دستگاه شماست");
    } else if (outcome === "dismissed") {
      toast.info("نصب لغو شد — هر زمان خواستی از منوی ابزارها در دسترس است");
    } else {
      window.dispatchEvent(new CustomEvent(OPEN_INSTALL_EVENT));
    }
  }

  return (
    <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
      <GlobalSearchButton />
      <ProfileButton />

      <Button
        variant="ghost"
        size="icon"
        onClick={() => setDark(!dark)}
        aria-label={dark ? "پوسته روشن" : "پوسته تیره"}
        title={dark ? "تغییر به پوسته روشن" : "تغییر به پوسته تیره"}
        className="h-9 w-9 shrink-0 rounded-lg"
      >
        {!dark ? <Moon size={16} aria-hidden /> : <Sun size={16} aria-hidden />}
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label={hasUnseenNews ? "ابزارها و راهنما (خبر جدید)" : "ابزارها و راهنما"}
            title="ابزارها، تازه‌ها، پیشنهادها و راهنمای نصب"
            className="relative h-9 w-9 shrink-0 rounded-lg"
          >
            <MoreVertical size={16} aria-hidden />
            {hasUnseenNews && (
              <span
                className="absolute left-1.5 top-1.5 h-2 w-2 rounded-sm bg-amber-500 ring-2 ring-background"
                aria-hidden
              />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem
            onClick={() => window.dispatchEvent(new CustomEvent(OPEN_WHATS_NEW_EVENT))}
            className="min-h-10 justify-between gap-2 text-xs font-bold"
          >
            <span className="flex items-center gap-2">
              <Bell size={14} className="text-primary" aria-hidden />
              تازه‌ها و امکانات جدید
            </span>
            {hasUnseenNews && (
              <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300">جدید</span>
            )}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={openSuggestions} className="min-h-10 gap-2 text-xs font-bold">
            <Lightbulb size={14} className="text-amber-500" aria-hidden />
            تخته پیشنهادها
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => window.dispatchEvent(new CustomEvent(OPEN_VOICE_SETTINGS_EVENT))}
            className="min-h-10 gap-2 text-xs font-bold"
          >
            <SlidersHorizontal size={14} className="text-primary" aria-hidden />
            تنظیمات صدا و لهجه
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => window.dispatchEvent(new CustomEvent(OPEN_SURVEY_EVENT))}
            className="min-h-10 gap-2 text-xs font-bold"
          >
            <Star size={14} className="text-amber-500" aria-hidden />
            ثبت امتیاز و نظر
          </DropdownMenuItem>
          {!isStandalone && (
            <DropdownMenuItem
              onClick={() => void handleInstallAction()}
              className="min-h-10 gap-2 text-xs font-bold"
            >
              {canPrompt ? (
                <Zap size={14} className="text-primary" aria-hidden />
              ) : (
                <Smartphone size={14} className="text-primary" aria-hidden />
              )}
              {canPrompt ? "نصب فوری اپ" : "راهنمای نصب اپ"}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

"use client";

import { Clock, Library, Moon, SlidersHorizontal, Smartphone, Sun, Zap } from "lucide-react";
import { toast } from "sonner";
import { DrawerTitle } from "@/components/ui/drawer";
import { cn } from "@/lib/utils";
import { triggerQuickInstall, usePwaState } from "@/lib/pwa-store";
import { setDark, useIsDark } from "@/lib/theme-store";
import { faNum } from "@/components/book/games/shared";
import type { NavGroupId, NavItem, ViewId } from "./nav-config";
import { OPEN_INSTALL_EVENT } from "../pwa-install-guide";
import { OPEN_VOICE_SETTINGS_EVENT } from "../audio/voice-settings-helpers";

export interface MobileNavGroup {
  id: NavGroupId;
  title: string;
  items: Array<NavItem & { supported: boolean; shortcutIndex: number }>;
}

interface MobileMoreDrawerProps {
  normalizedView: ViewId;
  recentItems: NavItem[];
  groups: MobileNavGroup[];
  badgesByView: Partial<Record<ViewId, number>>;
  onSelectView: (v: ViewId) => void;
  onCloseDrawer: () => void;
}

const ACTION_BTN_CLS =
  "flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-border/70 bg-muted/40 px-2 text-[12px] font-semibold active:scale-[0.98]";

export function MobileMoreDrawer({
  normalizedView,
  recentItems,
  groups,
  badgesByView,
  onSelectView,
  onCloseDrawer,
}: MobileMoreDrawerProps) {
  const dark = useIsDark();
  const { isStandalone, canPrompt } = usePwaState();

  async function handleInstallClick() {
    onCloseDrawer();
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
    <div className="mx-auto max-h-[75dvh] w-full max-w-md space-y-3.5 overflow-y-auto px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-1">
      <DrawerTitle className="text-center text-[13px] font-bold text-foreground">
        همهٔ بخش‌ها و ابزارهای یادگیری
      </DrawerTitle>

      {recentItems.length > 0 && (
        <div className="space-y-1.5 rounded-xl border border-primary/20 bg-primary/5 p-2.5">
          <p className="flex items-center gap-1.5 px-1 text-[11px] font-semibold text-primary">
            <Clock size={13} aria-hidden /> بخش‌های اخیر شما
          </p>
          <div className="grid grid-cols-3 gap-2">
            {recentItems.map((item) => (
              <button key={`recent-${item.id}`} type="button" onClick={() => onSelectView(item.id)} className="flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-primary/25 bg-card px-2 py-2 text-[11px] font-semibold text-foreground transition-transform active:scale-95">
                <item.icon size={15} className="shrink-0 text-primary" aria-hidden />
                <span className="truncate">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {groups.map((group) => (
        <div key={group.id} className="space-y-1.5">
          <p className="px-1 text-[11px] font-semibold text-muted-foreground">{group.title}</p>
          <div className="grid grid-cols-3 gap-2">
            {group.items.map((item) => {
              const active = normalizedView === item.id;
              const badgeCount = badgesByView[item.id] ?? 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectView(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-[11px] font-semibold leading-tight transition-colors active:scale-95",
                    active ? "border-primary/40 bg-primary/12 text-primary" : "border-border/65 bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  {badgeCount > 0 && (
                    <span className="absolute left-1.5 top-1.5 rounded-md bg-amber-500/18 px-1.5 py-0.5 text-[11px] font-bold leading-none tabular-nums text-amber-700 dark:text-amber-300">
                      {faNum(badgeCount)}
                    </span>
                  )}
                  <item.icon size={19} aria-hidden />
                  <span className="text-center">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <div className="grid grid-cols-2 gap-2 border-t border-border/70 pt-3">
        <button type="button" onClick={() => onSelectView("shelf")} className={ACTION_BTN_CLS}>
          <Library size={14} aria-hidden /> قفسه کتاب‌ها
        </button>
        <button
          type="button"
          onClick={() => { onCloseDrawer(); window.dispatchEvent(new CustomEvent(OPEN_VOICE_SETTINGS_EVENT)); }}
          className={ACTION_BTN_CLS}
        >
          <SlidersHorizontal size={14} className="text-primary" aria-hidden /> تنظیمات صدا و لهجه
        </button>
        {!isStandalone && (
          <button type="button" onClick={() => void handleInstallClick()} className={ACTION_BTN_CLS}>
            {canPrompt ? <Zap size={14} aria-hidden /> : <Smartphone size={14} aria-hidden />}
            {canPrompt ? "نصب فوری" : "نصب اپ"}
          </button>
        )}
        <button type="button" onClick={() => setDark(!dark)} className={ACTION_BTN_CLS}>
          {dark ? <Sun size={14} aria-hidden /> : <Moon size={14} aria-hidden />}
          {dark ? "پوسته روشن" : "پوسته تیره"}
        </button>
      </div>
    </div>
  );
}

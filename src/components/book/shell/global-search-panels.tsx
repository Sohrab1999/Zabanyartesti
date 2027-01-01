"use client";

import { Activity, ArrowLeft, Brain, Compass, History, Sparkles, Trash2, Trophy, X } from "lucide-react";
import { CommandGroup, CommandItem } from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { requestRewardsTab } from "@/lib/nav-store";
import { openKpiDashboard } from "../games/hub/hub-quick-actions";
import { NAV, type ViewId } from "./nav-config";
import { matchQuickNavCommands } from "./global-search-helpers";
import type { SmartSearchSuggestion } from "./global-search-suggestions";

export { SearchFilterBar } from "./global-search-filter-bar";
export { BookSearchResultsList } from "./global-search-results";

export function ZeroQueryCommandPanel({
  recentSearches,
  suggestions,
  onSelectQuery,
  onRemoveRecent,
  onClearRecent,
  onNavigateView,
  onCloseDialog,
}: {
  recentSearches: readonly string[];
  suggestions: readonly SmartSearchSuggestion[];
  onSelectQuery: (q: string) => void;
  onRemoveRecent: (q: string) => void;
  onClearRecent: () => void;
  onNavigateView: (v: ViewId) => void;
  onCloseDialog?: () => void;
}) {
  const quickStudios = matchQuickNavCommands("", 6);
  const hasSrs = suggestions.some((s) => s.source === "srs");

  return (
    <div className="space-y-2 p-2">
      {recentSearches.length > 0 && (
        <div className="rounded-xl border bg-card/50 p-2.5">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-muted-foreground">
              <History size={13} aria-hidden /> جست‌وجوهای اخیر
            </span>
            <button
              type="button"
              onClick={onClearRecent}
              className="inline-flex min-h-8 items-center gap-1 rounded-md px-2 text-[11px] font-bold text-muted-foreground hover:bg-muted hover:text-rose-600"
            >
              <Trash2 size={12} aria-hidden /> پاک‌سازی
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {recentSearches.map((item) => (
              <span key={item} className="inline-flex min-h-9 items-center overflow-hidden rounded-lg border bg-background transition-colors hover:border-primary/40">
                <button type="button" onClick={() => onSelectQuery(item)} dir="auto" className="h-full px-2.5 text-xs font-bold text-foreground hover:bg-primary/10">
                  {item}
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveRecent(item)}
                  aria-label={`حذف ${item} از جست‌وجوهای اخیر`}
                  className="flex h-full items-center border-r px-2 text-muted-foreground hover:bg-rose-500/10 hover:text-rose-600"
                >
                  <X size={12} aria-hidden />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-xl border bg-card/40 p-2.5">
        <span className="mb-1.5 inline-flex items-center gap-1.5 text-[11px] font-extrabold text-muted-foreground">
          {hasSrs ? <Brain size={13} className="text-primary" aria-hidden /> : <Sparkles size={13} className="text-amber-500" aria-hidden />}
          {hasSrs ? "واژگان نیازمند مرور و پیشنهادهای سریع" : "پیشنهادهای سریع جست‌وجو"}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {suggestions.map((item) => (
            <button
              key={item.query}
              type="button"
              onClick={() => onSelectQuery(item.query)}
              className={cn(
                "inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors hover:border-primary/40 hover:text-foreground",
                item.source === "srs" ? "border-primary/30 bg-primary/5 text-foreground" : "border-dashed bg-background text-muted-foreground",
              )}
            >
              <span dir="ltr">{item.query}</span>
              {item.source === "srs" && <span className="text-[11px] font-bold text-primary">مرور</span>}
            </button>
          ))}
        </div>
      </div>

      <CommandGroup heading={<span className="flex items-center gap-1.5 text-xs font-bold"><Compass size={13} aria-hidden /> پرش سریع به استودیوها و ابزارها</span>}>
        <CommandItem value="tool-kpi-health" onSelect={() => { onCloseDialog?.(); openKpiDashboard(); }} className="gap-2.5 py-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"><Activity size={15} /></span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12.5px] font-bold">داشبورد سلامت بازی‌ها</span>
            <span className="block truncate text-[11px] text-muted-foreground">نمای معلم/خانواده — روند روزانه و درس‌های نیازمند تمرین</span>
          </span>
          <ArrowLeft size={13} className="shrink-0 text-muted-foreground" aria-hidden />
        </CommandItem>
        <CommandItem value="tool-game-leaderboard" onSelect={() => { onCloseDialog?.(); requestRewardsTab("games"); }} className="gap-2.5 py-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400"><Trophy size={15} /></span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12.5px] font-bold">رده‌بندی هفتگی بازی‌ها</span>
            <span className="block truncate text-[11px] text-muted-foreground">تاپ ۱۰ هر بازی در هفتهٔ جاری</span>
          </span>
          <ArrowLeft size={13} className="shrink-0 text-muted-foreground" aria-hidden />
        </CommandItem>
        {quickStudios.map((cmd) => {
          const Icon = NAV.find((n) => n.id === cmd.id)?.icon ?? Compass;
          return (
            <CommandItem key={cmd.id} value={`studio-${cmd.id}`} onSelect={() => onNavigateView(cmd.id)} className="gap-2.5 py-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon size={15} /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] font-bold">{cmd.label}</span>
                <span className="block truncate text-[11px] text-muted-foreground">{cmd.subtitle}</span>
              </span>
              <ArrowLeft size={13} className="shrink-0 text-muted-foreground" aria-hidden />
            </CommandItem>
          );
        })}
      </CommandGroup>
    </div>
  );
}

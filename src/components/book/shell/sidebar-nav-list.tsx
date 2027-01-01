"use client";

import { cn } from "@/lib/utils";
import { faNum } from "@/components/book/games/shared";
import type { NavGroupId, NavItem, ViewId } from "./nav-config";

export interface SidebarNavGroup {
  id: NavGroupId;
  title: string;
  items: Array<NavItem & { supported: boolean; shortcutIndex: number }>;
}

export interface SidebarItemMeta {
  showUnsupportedTag: boolean;
  showBadge: boolean;
  shortcutLabel: string | null;
}

/** محاسبهٔ خالص متادیتای هر ردیف؛ شمارندهٔ زنده و میان‌بر ⌥ هم‌زمان نمایش داده می‌شوند */
export function resolveSidebarItemMeta(
  supported: boolean,
  badgeCount: number,
  shortcutIndex: number,
): SidebarItemMeta {
  if (!supported) {
    return { showUnsupportedTag: true, showBadge: false, shortcutLabel: null };
  }
  return {
    showUnsupportedTag: false,
    showBadge: badgeCount > 0,
    shortcutLabel: shortcutIndex >= 0 ? `⌥${shortcutIndex + 1}` : null,
  };
}

interface SidebarNavListProps {
  groups: SidebarNavGroup[];
  view: ViewId;
  pinned: boolean;
  badgesByView: Partial<Record<ViewId, number>>;
  onNavigate: (v: ViewId) => void;
}

export function SidebarNavList({ groups, view, pinned, badgesByView, onNavigate }: SidebarNavListProps) {
  return (
    <div className="space-y-2 px-2">
      {groups.map((group, gi) => (
        <div key={group.id} className={cn(gi > 0 && "border-t border-border/45 pt-2")}>
          {pinned && (
            <p className="mb-1 px-2 text-[11px] font-semibold text-muted-foreground/85">{group.title}</p>
          )}
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const active = view === item.id || (view === "chapter" && item.id === "contents");
              const badgeCount = badgesByView[item.id] ?? 0;
              const meta = resolveSidebarItemMeta(item.supported, badgeCount, item.shortcutIndex);
              const shortcutHint = meta.shortcutLabel ? ` — میان‌بر: Alt+${item.shortcutIndex + 1}` : "";
              const badgeHint = meta.showBadge ? ` (${faNum(badgeCount)} مورد منتظر)` : "";
              const titleText = item.supported
                ? `${item.label}${badgeHint}${shortcutHint}`
                : `${item.label} (مختص کتاب‌های درسی پایه ۷ تا ۱۲)`;

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={!item.supported}
                    onClick={() => item.supported && onNavigate(item.id)}
                    aria-current={active ? "page" : undefined}
                    title={titleText}
                    className={cn(
                      "relative flex h-8 w-full items-center gap-2 overflow-hidden rounded-lg border px-2 text-right text-[12.5px] transition-colors",
                      !pinned && "mx-auto h-9 w-10 justify-center px-0",
                      !item.supported
                        ? "cursor-not-allowed border-transparent opacity-40"
                        : active
                          ? "border-primary/25 bg-primary/12 font-bold text-primary"
                          : "border-transparent font-medium text-muted-foreground hover:bg-muted/80 hover:text-foreground focus-visible:bg-muted focus-visible:text-foreground focus-visible:outline-none",
                    )}
                  >
                    <item.icon size={15} className="shrink-0" aria-hidden />
                    {!pinned && meta.showBadge && (
                      <span className="absolute left-1.5 top-1.5 h-2 w-2 rounded-sm bg-amber-500 ring-2 ring-background" aria-hidden />
                    )}
                    {pinned ? (
                      <span className="flex min-w-0 flex-1 items-center justify-between gap-1.5">
                        <span className="min-w-0 truncate whitespace-nowrap">{item.label}</span>
                        <span className="flex shrink-0 items-center gap-1">
                          {meta.showUnsupportedTag && (
                            <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">درسی</span>
                          )}
                          {meta.showBadge && (
                            <span
                              className={cn(
                                "rounded-md px-1.5 py-0.5 text-[11px] font-bold leading-none tabular-nums",
                                active ? "bg-primary/20 text-primary" : "bg-amber-500/15 text-amber-700 dark:text-amber-300",
                              )}
                            >
                              {faNum(badgeCount)}
                            </span>
                          )}
                          {meta.shortcutLabel && (
                            <kbd
                              className={cn(
                                "rounded-md border px-1 py-0.5 font-sans text-[11px] leading-none tabular-nums",
                                active ? "border-primary/30 bg-primary/15 text-primary" : "border-border/60 bg-muted/80 text-muted-foreground",
                              )}
                            >
                              {meta.shortcutLabel}
                            </kbd>
                          )}
                        </span>
                      </span>
                    ) : (
                      <span className="sr-only">{item.label}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

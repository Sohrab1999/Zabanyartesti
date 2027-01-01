"use client";

import { Activity, AlertCircle, ArrowLeft, Compass, Gamepad2, Moon, RefreshCw, Sun, Terminal, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CommandGroup, CommandItem } from "@/components/ui/command";
import { NAV } from "./nav-config";
import type { PaletteCommand } from "./global-search-commands";

function CommandIcon({ cmd }: { cmd: PaletteCommand }) {
  if (cmd.kind === "studio") {
    const Icon = NAV.find((n) => n.id === cmd.view)?.icon ?? Compass;
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon size={15} />
      </span>
    );
  }
  if (cmd.kind === "game") {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-violet-600 dark:text-violet-400">
        <Gamepad2 size={15} />
      </span>
    );
  }
  if (cmd.kind === "book") {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-base" aria-hidden>
        {cmd.emoji}
      </span>
    );
  }
  const ToolIcon =
    cmd.toolId === "theme-dark"
      ? Moon
      : cmd.toolId === "theme-light"
        ? Sun
        : cmd.toolId === "kpi-dashboard"
          ? Activity
          : Trophy;
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
      <ToolIcon size={15} />
    </span>
  );
}

export function LiveCommandPaletteGroup({
  commands,
  isCommandMode,
  onExecute,
}: {
  commands: readonly PaletteCommand[];
  isCommandMode: boolean;
  onExecute: (cmd: PaletteCommand) => void;
}) {
  if (commands.length === 0) return null;

  return (
    <CommandGroup
      heading={
        <span className="flex items-center justify-between gap-1.5 text-xs font-bold">
          <span className="inline-flex items-center gap-1.5">
            <Terminal size={13} aria-hidden />
            {isCommandMode ? "پالت فرمان سریع (>)" : "فرمان‌ها و پرش سریع"}
          </span>
          <span className="text-[11px] font-normal text-muted-foreground">اجرا با Enter</span>
        </span>
      }
    >
      {commands.map((cmd) => (
        <CommandItem
          key={cmd.id}
          value={cmd.id}
          onSelect={() => onExecute(cmd)}
          className="gap-2.5 py-2"
        >
          <CommandIcon cmd={cmd} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-bold" dir="auto">{cmd.label}</span>
            <span className="block truncate text-[11px] text-muted-foreground" dir="auto">{cmd.subtitle}</span>
          </span>
          <span className="shrink-0 text-[11px] font-medium text-muted-foreground">{cmd.badge}</span>
          <ArrowLeft size={13} className="shrink-0 text-muted-foreground" aria-hidden />
        </CommandItem>
      ))}
    </CommandGroup>
  );
}

export function GlobalSearchErrorBanner({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-4 py-8 text-center" role="alert">
      <AlertCircle size={22} className="text-amber-500" aria-hidden />
      <p className="text-xs font-bold text-foreground">ارتباط با سرویس جست‌وجو برقرار نشد</p>
      <p className="text-[11px] text-muted-foreground">اتصال اینترنت را بررسی کن و دوباره تلاش کن.</p>
      <Button type="button" size="sm" variant="outline" onClick={onRetry} className="mt-1 min-h-9 gap-1.5 text-xs">
        <RefreshCw size={13} aria-hidden /> تلاش دوباره
      </Button>
    </div>
  );
}

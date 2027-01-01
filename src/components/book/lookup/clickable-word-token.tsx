"use client";

import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Segment } from "@/lib/word-tokenizer";
import type { TextSelectionSnapshot } from "./selection-manager";

export function ClickableWordToken({
  seg, index, isActive, isStarred, isKeyVocab, onClick,
}: {
  seg: Segment; index: number; isActive: boolean; isStarred: boolean; isKeyVocab: boolean;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      type="button" data-norm={seg.norm} data-seg-idx={index}
      data-active-lookup={isActive ? "true" : undefined}
      data-target-word={isStarred ? "starred" : isKeyVocab ? "vocab" : undefined}
      onClick={onClick}
      className={cn(
        "lookup-word cursor-pointer rounded px-[2px] -mx-[2px] py-0.5 -my-0.5 transition-colors hover:bg-primary/15 hover:text-primary",
        isKeyVocab && "bg-primary/12 decoration-primary/80 underline decoration-dotted decoration-2 underline-offset-4",
        isStarred && "bg-amber-500/18 decoration-amber-500 underline decoration-dotted decoration-2 underline-offset-4",
        isActive && "bg-primary/20 font-bold text-primary ring-1 ring-primary/45",
      )}
      title={isStarred ? "واژهٔ ستاره‌دار شما — کلیک برای معنی" : isKeyVocab ? "واژهٔ کلیدی درس — کلیک برای معنی" : "معنی این واژه را ببین"}
    >
      {seg.raw}
    </button>
  );
}

export function SelectionSearchFloatingButton({
  selection, onOpen,
}: {
  selection: TextSelectionSnapshot; onOpen: () => void;
}) {
  const pillLeft = Math.min(Math.max(selection.x, 105), (typeof window !== "undefined" ? window.innerWidth : 400) - 105);
  return (
    <button
      type="button" data-sel-search onClick={onOpen}
      className="lookup-pop fixed z-[105] flex max-w-[210px] items-center gap-1.5 rounded-xl border border-primary/50 bg-card px-3.5 py-2 text-[11.5px] font-black text-primary shadow-xl shadow-black/20 transition-transform hover:scale-105 active:scale-95"
      style={{ left: pillLeft, top: selection.y + 8, transform: "translateX(-50%)" }}
    >
      <Search size={13} className="shrink-0" />
      <span className="truncate">جست‌وجوی «{selection.raw}»</span>
    </button>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { Check, FolderPlus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWordLists } from "@/lib/dictionary/word-lists-store";
import { cn, faNum } from "@/lib/utils";

interface WordListPickerProps {
  word: string;
}

/** منوی انتخاب و مدیریت «دفترچهٔ شخصی موضوعی» روی کارت مدخل جامع (استاندارد Zero-Pill) */
export function WordListPicker({ word }: WordListPickerProps) {
  const { lists, isInFolder, getFoldersForWord, toggleWord, createList, deleteList } = useWordLists();
  const [open, setOpen] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const assigned = getFoldersForWord(word);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setErrorMsg(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); setErrorMsg(null); }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const created = createList(draftName);
    if (!created) {
      setErrorMsg("نام پوشه تکراری یا خالی است.");
      return;
    }
    toggleWord(created.id, word);
    setDraftName("");
    setErrorMsg(null);
  };

  return (
    <div ref={containerRef} className="relative">
      <Button
        type="button"
        variant={assigned.length > 0 ? "secondary" : "outline"}
        size="sm"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((prev) => !prev)}
        className="min-h-10 gap-1.5 rounded-md text-xs font-semibold sm:min-h-8"
      >
        <FolderPlus size={13} className={assigned.length > 0 ? "text-primary" : ""} aria-hidden />
        <span>
          {assigned.length > 0 ? `دفترچه (${faNum(assigned.length)})` : "افزودن به دفترچه"}
        </span>
      </Button>

      {open && (
        <div
          role="menu"
          aria-label="دفترچه‌های شخصی موضوعی"
          className="absolute right-0 z-30 mt-1.5 w-64 space-y-2 rounded-xl border bg-popover p-2.5 text-xs shadow-lg"
        >
          <p className="text-[11px] font-bold text-muted-foreground">ذخیره در دفترچهٔ شخصی:</p>

          <div className="max-h-48 space-y-1 overflow-y-auto">
            {lists.map((folder) => {
              const checked = isInFolder(folder.id, word);
              return (
                <div key={folder.id} className="flex items-center gap-1">
                  <button
                    type="button"
                    role="menuitemcheckbox"
                    aria-checked={checked}
                    onClick={() => toggleWord(folder.id, word)}
                    className={cn(
                      "flex min-h-8 flex-1 items-center justify-between gap-2 rounded-md border px-2 py-1 text-right transition-colors",
                      checked
                        ? "border-primary/40 bg-primary/10 font-bold text-primary"
                        : "border-transparent hover:bg-muted/70 text-foreground",
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span
                        className={cn(
                          "flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border",
                          checked ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background",
                        )}
                      >
                        {checked && <Check size={11} aria-hidden />}
                      </span>
                      <span className="truncate">{folder.name}</span>
                    </span>
                    <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
                      {faNum(folder.words.length)}
                    </span>
                  </button>
                  {!folder.isDefault && (
                    <button
                      type="button"
                      onClick={() => deleteList(folder.id)}
                      aria-label={`حذف پوشه ${folder.name}`}
                      title="حذف پوشه"
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-600"
                    >
                      <Trash2 size={12} aria-hidden />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <form onSubmit={handleCreate} className="flex items-center gap-1 border-t border-border/60 pt-2">
            <input
              type="text"
              value={draftName}
              onChange={(e) => { setDraftName(e.target.value); if (errorMsg) setErrorMsg(null); }}
              placeholder="نام پوشهٔ جدید…"
              maxLength={40}
              aria-label="نام پوشه جدید"
              className="h-8 min-w-0 flex-1 rounded-md border bg-background px-2 text-[11.5px] text-foreground focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              disabled={!draftName.trim()}
              aria-label="ساخت پوشه جدید"
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md bg-primary px-2 text-[11px] font-bold text-primary-foreground disabled:opacity-45"
            >
              <Plus size={12} aria-hidden />
              <span>ساخت</span>
            </button>
          </form>
          {errorMsg && <p className="text-[11px] font-medium text-amber-700 dark:text-amber-300">{errorMsg}</p>}
        </div>
      )}
    </div>
  );
}

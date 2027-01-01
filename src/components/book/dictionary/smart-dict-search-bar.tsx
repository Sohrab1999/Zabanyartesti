"use client";

import { useEffect, useRef, useState } from "react";
import { Clock, Loader2, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { clearRecentDictSearches, pushRecentDictSearch, recentDictStore } from "./dict-recent-store";
import { DictSuggestionsListbox } from "./dict-suggestions-listbox";
import { stepSuggestionIndex } from "./dictionary-helpers";
import { VoiceLookupButton, type VoiceNoticeState } from "./voice-lookup-button";
import { fetchDictSuggestionsWithOffline as fetchDictSuggestions } from "@/lib/dictionary/offline-dict-client";
import { resolveVoiceLookupTranscript, type VoiceLookupLang } from "@/lib/dictionary/voice-lookup";
import type { DictSuggestionItem } from "@/lib/dictionary/types";

export { pushRecentDictSearch };

const PERSIAN_RE = /[\u0600-\u06FF]/;
const FALLBACK_SAMPLE_WORDS = ["protect", "nature", "healthy", "future", "محافظت"];
const LISTBOX_ID = "smart-dict-suggestions";

interface SmartDictSearchBarProps {
  activeQuery: string;
  loading: boolean;
  sampleWords?: readonly string[];
  onSubmitWord: (word: string) => void;
}

export function SmartDictSearchBar({ activeQuery, loading, sampleWords, onSubmitWord }: SmartDictSearchBarProps) {
  const [draftState, setDraftState] = useState<{
    baseQuery: string; value: string; suggestions: DictSuggestionItem[]; openDropdown: boolean; activeIndex: number;
  }>({ baseQuery: activeQuery, value: activeQuery, suggestions: [], openDropdown: false, activeIndex: -1 });
  const [voiceNotice, setVoiceNotice] = useState<VoiceNoticeState | null>(null);
  const recentSearches = recentDictStore.useValue();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suggestAbortRef = useRef<AbortController | null>(null);
  const seqRef = useRef(0);

  const isSameQuery = draftState.baseQuery === activeQuery;
  const inputVal = isSameQuery ? draftState.value : activeQuery;
  const suggestions = isSameQuery ? draftState.suggestions : [];
  const openDropdown = isSameQuery ? draftState.openDropdown : false;
  const activeIndex = isSameQuery ? draftState.activeIndex : -1;
  const isListboxOpen = openDropdown && suggestions.length > 0;
  const activeOptionId = isListboxOpen && activeIndex >= 0 && suggestions[activeIndex] ? `smart-dict-opt-${activeIndex}` : undefined;
  const quickWords = recentSearches.length > 0 ? recentSearches : sampleWords && sampleWords.length > 0 ? sampleWords : FALLBACK_SAMPLE_WORDS;

  const cancelPendingSuggest = () => {
    seqRef.current += 1;
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
    if (suggestAbortRef.current) { suggestAbortRef.current.abort(); suggestAbortRef.current = null; }
  };

  useEffect(() => () => cancelPendingSuggest(), [activeQuery]);

  useEffect(() => {
    if (!isListboxOpen) return;
    const handleOutside = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setDraftState((prev) => ({ ...prev, openDropdown: false, activeIndex: -1 }));
      }
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [isListboxOpen]);

  const handleInputChange = (val: string) => {
    cancelPendingSuggest();
    setVoiceNotice(null);
    const trimmed = val.trim();
    if (trimmed.length < 2) {
      setDraftState({ baseQuery: activeQuery, value: val, suggestions: [], openDropdown: false, activeIndex: -1 });
      return;
    }
    setDraftState((prev) => ({
      baseQuery: activeQuery, value: val,
      suggestions: prev.baseQuery === activeQuery ? prev.suggestions : [],
      openDropdown: prev.baseQuery === activeQuery ? prev.openDropdown : false,
      activeIndex: -1,
    }));
    const targetQuery = activeQuery;
    const reqSeq = seqRef.current;
    timerRef.current = setTimeout(async () => {
      const ctrl = new AbortController();
      suggestAbortRef.current = ctrl;
      try {
        const list = await fetchDictSuggestions(trimmed, ctrl.signal);
        if (ctrl.signal.aborted || reqSeq !== seqRef.current) return;
        setDraftState((prev) => prev.baseQuery === targetQuery ? { ...prev, suggestions: list, openDropdown: true, activeIndex: -1 } : prev);
      } catch {
        if (!ctrl.signal.aborted && reqSeq === seqRef.current) {
          setDraftState((prev) => (prev.baseQuery === targetQuery ? { ...prev, suggestions: [], activeIndex: -1 } : prev));
        }
      }
    }, 180);
  };

  const triggerSelect = (word: string) => {
    const clean = word.trim();
    if (!clean) return;
    cancelPendingSuggest();
    setVoiceNotice(null);
    setDraftState({ baseQuery: clean, value: clean, suggestions: [], openDropdown: false, activeIndex: -1 });
    pushRecentDictSearch(clean);
    onSubmitWord(clean);
  };

  const handleVoiceTranscript = async (rawTranscript: string, lang: VoiceLookupLang) => {
    cancelPendingSuggest();
    const res = await resolveVoiceLookupTranscript(rawTranscript, lang, (q) => fetchDictSuggestions(q).catch(() => []));
    if (res.autoSelectWord) { triggerSelect(res.autoSelectWord); return; }
    setDraftState({
      baseQuery: activeQuery, value: res.normalized, suggestions: res.suggestions,
      openDropdown: res.suggestions.length > 0, activeIndex: res.suggestions.length > 0 ? 0 : -1,
    });
    setVoiceNotice(res.noticeFa ? { tone: res.ok ? "info" : "warning", text: res.noticeFa } : null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isListboxOpen) {
      if (e.key === "Escape") setDraftState((prev) => ({ ...prev, openDropdown: false, activeIndex: -1 }));
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setDraftState((prev) => ({ ...prev, activeIndex: stepSuggestionIndex(prev.activeIndex, suggestions.length, 1) }));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setDraftState((prev) => ({ ...prev, activeIndex: stepSuggestionIndex(prev.activeIndex, suggestions.length, -1) }));
    } else if (e.key === "Enter" && activeIndex >= 0 && suggestions[activeIndex]) {
      e.preventDefault();
      triggerSelect(suggestions[activeIndex].headword);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setDraftState((prev) => ({ ...prev, openDropdown: false, activeIndex: -1 }));
    }
  };

  return (
    <div ref={containerRef} className="relative space-y-2">
      <form onSubmit={(e) => { e.preventDefault(); triggerSelect(inputVal); }} className="relative flex items-center gap-1.5 sm:gap-2">
        <div className="relative min-w-0 flex-1">
          <Search size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground sm:right-3.5" aria-hidden />
          <Input
            id="smart-dict-search-input" role="combobox" aria-autocomplete="list" aria-expanded={isListboxOpen} aria-controls={LISTBOX_ID} aria-activedescendant={activeOptionId}
            value={inputVal} onChange={(e) => handleInputChange(e.target.value)} onKeyDown={handleKeyDown}
            onFocus={() => { if (suggestions.length > 0) setDraftState((prev) => ({ ...prev, baseQuery: activeQuery, value: inputVal, openDropdown: true })); }}
            dir={!inputVal.trim() || PERSIAN_RE.test(inputVal) ? "rtl" : "ltr"}
            placeholder="جست‌وجوی واژه یا جمله (انگلیسی / فارسی)…"
            className="h-10 rounded-xl border-primary/30 bg-card pr-9 pl-8 text-sm shadow-xs sm:h-11 sm:pr-10 sm:pl-9"
            aria-label="جست‌وجوی هوشمند دیکشنری جامع" autoCapitalize="none" autoCorrect="off" spellCheck={false}
          />
          {inputVal && (
            <button type="button" onClick={() => { cancelPendingSuggest(); setDraftState({ baseQuery: activeQuery, value: "", suggestions: [], openDropdown: false, activeIndex: -1 }); }} className="absolute left-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:left-2 sm:h-8 sm:w-8" aria-label="پاک کردن">
              <X size={15} />
            </button>
          )}
        </div>
        <VoiceLookupButton disabled={loading} onNotice={setVoiceNotice} onTranscript={handleVoiceTranscript} />
        <Button type="submit" disabled={loading || !inputVal.trim()} aria-label="جست‌وجو در دیکشنری" className="h-10 w-10 shrink-0 rounded-xl px-0 font-bold sm:h-11 sm:w-auto sm:px-4">
          {loading ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Search size={16} aria-hidden />}
          <span className="mr-1.5 hidden sm:inline">واژه‌یاب جامع</span>
        </Button>
      </form>

      {voiceNotice && (
        <div role="status" className={`flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-[11.5px] font-medium ${voiceNotice.tone === "warning" ? "border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-200" : "border-primary/30 bg-primary/8 text-primary"}`}>
          <span>{voiceNotice.text}</span>
          <button type="button" onClick={() => setVoiceNotice(null)} aria-label="بستن پیام صوتی" className="rounded-md p-0.5 hover:bg-muted"><X size={13} /></button>
        </div>
      )}

      {isListboxOpen && (
        <DictSuggestionsListbox id={LISTBOX_ID} suggestions={suggestions} activeIndex={activeIndex} onSelect={triggerSelect} />
      )}

      <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs">
        <span className="flex items-center gap-1 text-muted-foreground">
          <Clock size={12} aria-hidden /> {recentSearches.length > 0 ? "اخیر:" : "نمونه:"}
        </span>
        {quickWords.map((w) => (
          <button key={w} type="button" onClick={() => triggerSelect(w)} dir={PERSIAN_RE.test(w) ? "rtl" : "ltr"} className="min-h-7 rounded-md border bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-8 sm:px-2.5 sm:py-1">{w}</button>
        ))}
        {recentSearches.length > 0 && (
          <button type="button" onClick={clearRecentDictSearches} className="inline-flex min-h-7 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-bold text-muted-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-8 sm:px-2" title="پاک کردن تاریخچه جستجو">
            <Trash2 size={11} aria-hidden /> پاک کردن
          </button>
        )}
      </div>
    </div>
  );
}

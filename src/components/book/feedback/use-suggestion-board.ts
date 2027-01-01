"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type MutableRefObject } from "react";
import { toast } from "sonner";
import {
  SURVEY_UPDATED_EVENT,
  fetchSuggestionsList,
  fetchSurveySummary,
  getServerVotes,
  getVotesSnapshot,
  postSuggestionItem,
  subscribeVotes,
  unvoteSuggestionItem,
  voteSuggestionItem,
  type PostSuggestionResult,
  type SuggestionItem,
  type SurveyStats,
} from "@/lib/suggestion-votes-store";

export type SuggestionBoardStatus = "loading" | "ready" | "error";

export function useSuggestionBoard(votingRef: MutableRefObject<Set<string>>) {
  const [status, setStatus] = useState<SuggestionBoardStatus>("loading");
  const [items, setItems] = useState<SuggestionItem[]>([]);
  const [stats, setStats] = useState<SurveyStats | null>(null);
  const [busy, setBusy] = useState(false);
  const [votingIds, setVotingIds] = useState<ReadonlySet<string>>(() => new Set());
  const acRef = useRef<AbortController | null>(null);
  const myVotes = useSyncExternalStore(subscribeVotes, getVotesSnapshot, getServerVotes);

  const loadAll = useCallback(async (showSpinner = false) => {
    acRef.current?.abort();
    const ac = new AbortController();
    acRef.current = ac;
    if (showSpinner) setStatus("loading");
    const [nextItems, nextStats] = await Promise.all([
      fetchSuggestionsList(ac.signal),
      fetchSurveySummary(ac.signal),
    ]);
    if (ac.signal.aborted) return;
    if (nextStats) setStats(nextStats);
    if (nextItems === null) {
      setStatus("error");
    } else {
      setItems(nextItems);
      setStatus("ready");
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => { void loadAll(false); }, 0);
    return () => {
      clearTimeout(t);
      acRef.current?.abort();
      acRef.current = null;
    };
  }, [loadAll]);

  useEffect(() => {
    const onSurveyUpdated = () => {
      void fetchSurveySummary(acRef.current?.signal).then((nextStats) => {
        if (nextStats) setStats(nextStats);
      });
    };
    window.addEventListener(SURVEY_UPDATED_EVENT, onSurveyUpdated);
    return () => window.removeEventListener(SURVEY_UPDATED_EVENT, onSurveyUpdated);
  }, []);

  const refreshItems = useCallback(() => {
    void fetchSuggestionsList(acRef.current?.signal).then((next) => {
      if (next) {
        setItems(next);
        setStatus("ready");
      }
    });
  }, []);

  const submitSuggestion = useCallback(async (cleanText: string): Promise<PostSuggestionResult> => {
    setBusy(true);
    try {
      const res = await postSuggestionItem(cleanText);
      if (res.ok && res.item) {
        const saved = res.item;
        setItems((prev) =>
          [saved, ...prev.filter((p) => p.id !== saved.id)]
            .sort((a, b) => b.votes - a.votes)
            .slice(0, 30),
        );
        setStatus("ready");
      }
      if (res.ok && !res.queued) refreshItems();
      return res;
    } catch {
      return { ok: false, errorMessage: "اینترنت در دسترس نیست — وقتی برگشت دوباره بفرست" };
    } finally {
      setBusy(false);
    }
  }, [refreshItems]);

  const toggleVote = useCallback(async (item: SuggestionItem) => {
    if (votingRef.current.has(item.id)) return;
    const alreadyVoted = getVotesSnapshot().includes(item.id);
    if (alreadyVoted && item.isMine) {
      toast.info("رأی ثبت‌کنندهٔ پیشنهاد قابل لغو نیست");
      return;
    }
    votingRef.current.add(item.id);
    setVotingIds(new Set(votingRef.current));
    try {
      const res = alreadyVoted ? await unvoteSuggestionItem(item) : await voteSuggestionItem(item);
      if (!res.ok) {
        toast.error(res.errorMessage ?? "عملیات رأی انجام نشد — کمی بعد دوباره امتحان کن");
      } else if (res.lockedOwner) {
        toast.info("رأی ثبت‌کنندهٔ پیشنهاد قابل لغو نیست");
      } else {
        if (typeof res.votes === "number") {
          setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, votes: res.votes! } : p)));
        }
        if (res.queued) toast.info("رأیت در صف آفلاین ذخیره شد");
        else if (alreadyVoted) toast.info("رأی تو برداشته شد");
      }
    } catch {
      toast.error("اینترنت در دسترس نیست — عملیات رأی ثبت نشد");
    } finally {
      votingRef.current.delete(item.id);
      setVotingIds(new Set(votingRef.current));
    }
  }, [votingRef]);

  return {
    status,
    items,
    stats,
    busy,
    votingIds,
    myVotes,
    retry: () => { void loadAll(true); },
    submitSuggestion,
    toggleVote,
  };
}

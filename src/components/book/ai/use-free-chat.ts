"use client";

import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { toast } from "sonner";
import { useBook, useBookData } from "@/lib/book-context";
import { notifyActivity } from "@/lib/gamification";
import { consumeTutorSeed } from "@/lib/tutor-seed";
import { safeReadJson } from "@/lib/safe-json";
import { isAiFallbackResponse } from "./ai-pipeline";
import { recordTabQuotaFromResponse } from "./ai-quota-store";
import { buildRetryPayload, markLastUserFailed, type ChatTurnMsg } from "./chat-message-parser";
import { clearFreeChatHistory, readFreeChatHistory, writeFreeChatHistory } from "./tutor-storage";

export const TUTOR_STARTER_EVENT = "visionone:tutor-starter";
export const STARTERS = [
  "Hi! I want to practice English about endangered animals.",
  "Can you teach me the difference between will and be going to?",
  "Let's talk about my travel plans for summer!",
  "چطور می‌توانم واژه‌های درس اول را بهتر حفظ کنم؟",
];
export type Msg = ChatTurnMsg;

export const buildWelcomeMessage = (subtitle: string): Msg => ({
  role: "assistant",
  content: `Hi there! I'm your English tutor from ${subtitle}.\n(سلام! من دستیار زبان انگلیسی تو از کتاب «${subtitle}» هستم.)\n\nLet's practice English together — just start chatting with me!\n(بیا با هم تمرین انگلیسی کنیم — فقط شروع کن به حرف زدن!)`,
});

export function scrollBehaviorForMotion(): ScrollBehavior {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}

export function useFreeChat(
  abortRef: MutableRefObject<AbortController | null>,
  scrollRef: MutableRefObject<HTMLDivElement | null>,
  inputRef: MutableRefObject<HTMLTextAreaElement | null>,
) {
  const { bookId, meta } = useBook();
  const data = useBookData();
  const welcomeMsg = useMemo(() => buildWelcomeMessage(data.info.subtitle), [data.info.subtitle]);
  const [messagesRaw, setMessages] = useState<Msg[]>(() => [welcomeMsg, ...readFreeChatHistory(bookId)]);
  const [initialSeed] = useState<string>(() => consumeTutorSeed() ?? "");
  const [inputRaw, setInput] = useState<string>(initialSeed);
  const [sending, setSending] = useState(false);
  const [isFallbackMode, setIsFallbackMode] = useState(false);
  const aliveRef = useRef(true);

  useEffect(() => {
    aliveRef.current = true;
    return () => { aliveRef.current = false; abortRef.current?.abort(); };
  }, [abortRef]);

  function resetForBookSwitch() {
    setMessages([welcomeMsg, ...readFreeChatHistory(bookId)]);
    setInput("");
    setSending(false);
    setIsFallbackMode(false);
  }

  function clearHistory() {
    abortRef.current?.abort();
    abortRef.current = null;
    clearFreeChatHistory(bookId);
    setMessages([welcomeMsg]);
    setInput("");
    setSending(false);
    setIsFallbackMode(false);
  }

  function appendTranscript(text: string) {
    setInput((prev) => (prev.trim() ? `${prev.trim()} ${text}` : text));
    inputRef.current?.focus();
  }

  useEffect(() => {
    if (!initialSeed) return;
    inputRef.current?.focus();
    toast.info("گزارش بازی آماده شد — «ارسال» را بزن تا دستیار تمرین بسازد");
  }, [initialSeed, inputRef]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: scrollBehaviorForMotion() });
  }, [messagesRaw, sending, scrollRef]);

  function failTurn(list: Msg[], errMsg: string) {
    const failed = markLastUserFailed(list);
    setMessages(failed);
    writeFreeChatHistory(bookId, failed.slice(1));
    toast.error(errMsg);
  }

  async function dispatch(next: Msg[], clearInput: boolean) {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setMessages(next);
    writeFreeChatHistory(bookId, next.slice(1));
    if (clearInput) setInput("");
    setSending(true);
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ctrl.signal,
        body: JSON.stringify({
          messages: next.slice(1).map((m) => ({ role: m.role, content: m.content })),
          book: { id: bookId, title: data.info.title, grade: meta?.gradeLabel ?? "" },
        }),
      });
      recordTabQuotaFromResponse("chat", res);
      const resData = await safeReadJson<{ reply?: unknown; error?: string; fallback?: boolean }>(res);
      if (ctrl.signal.aborted || !aliveRef.current) return;
      if (res.ok && resData && typeof resData.reply === "string" && resData.reply.trim()) {
        setIsFallbackMode(isAiFallbackResponse(res, resData));
        const updated: Msg[] = [...next, { role: "assistant", content: resData.reply }];
        setMessages(updated);
        writeFreeChatHistory(bookId, updated.slice(1));
        notifyActivity();
      } else {
        failTurn(next, resData?.error ?? "خطا در ارتباط با دستیار");
      }
    } catch {
      if (aliveRef.current && !ctrl.signal.aborted) failTurn(next, "خطا در ارتباط با سرور");
    } finally {
      if (abortRef.current === ctrl) abortRef.current = null;
      if (aliveRef.current && !ctrl.signal.aborted) setSending(false);
    }
  }

  async function send(text?: string) {
    const content = (text ?? inputRaw).trim();
    if (!content || sending) return;
    await dispatch([...messagesRaw, { role: "user", content }], true);
  }

  function cancelSending() {
    if (!sending) return;
    abortRef.current?.abort();
    abortRef.current = null;
    setSending(false);
    setMessages((prev) => {
      const next = markLastUserFailed(prev);
      writeFreeChatHistory(bookId, next.slice(1));
      return next;
    });
    toast.info("دریافت پاسخ متوقف شد");
  }

  function retryLast() {
    if (sending) return;
    const payload = buildRetryPayload(messagesRaw);
    if (payload) void dispatch(payload, false);
  }

  const sendRef = useRef(send);
  useEffect(() => { sendRef.current = send; });

  useEffect(() => {
    const onStarter = (e: Event) => {
      const text = (e as CustomEvent<string>).detail;
      if (typeof text === "string" && text.trim()) void sendRef.current(text);
    };
    window.addEventListener(TUTOR_STARTER_EVENT, onStarter);
    return () => window.removeEventListener(TUTOR_STARTER_EVENT, onStarter);
  }, []);

  return {
    welcomeMsg, messagesRaw, inputRaw, setInput, sending, isFallbackMode,
    resetForBookSwitch, clearHistory, appendTranscript, send, cancelSending, retryLast,
  };
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useBook, useBookData } from "@/lib/book-context";
import { readUserName } from "@/lib/name-store";
import { notifyActivity } from "@/lib/gamification";
import { safeReadJson } from "@/lib/safe-json";
import { isAiFallbackResponse } from "./ai-pipeline";
import { recordTabQuotaFromResponse } from "./ai-quota-store";
import { buildRetryPayload, markLastUserFailed, type ChatTurnMsg } from "./chat-message-parser";
import { enLineOf, PERSONAS, type Level, type PersonaDef, type PersonaIconKey, type PersonaId } from "./persona-catalog";
import { clearPersonaHistory, readPersonaHistory, writePersonaHistory } from "./tutor-storage";
import { scrollBehaviorForMotion } from "./use-free-chat";

export { enLineOf, PERSONAS };
export type { Level, PersonaDef, PersonaIconKey, PersonaId };
export type Msg = ChatTurnMsg;

export function usePersonaChat() {
  const { bookId, meta } = useBook();
  const data = useBookData();
  const [scopedBook, setScopedBook] = useState<string | null>(bookId);
  const [level, setLevel] = useState<Level>("A2");
  const [phaseRaw, setPhase] = useState<"pick" | "chat">("pick");
  const [personaRaw, setPersona] = useState<PersonaId | null>(null);
  const [messagesRaw, setMessages] = useState<Msg[]>([]);
  const [inputRaw, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [isFallback, setIsFallback] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const aliveRef = useRef(true);

  if (scopedBook !== bookId) {
    setScopedBook(bookId);
    setPhase("pick");
    setPersona(null);
    setMessages([]);
    setInput("");
    setSending(false);
    setIsFallback(false);
  }

  useEffect(() => { abortRef.current?.abort(); }, [bookId]);

  useEffect(() => {
    aliveRef.current = true;
    return () => { aliveRef.current = false; abortRef.current?.abort(); };
  }, []);

  const sameBook = scopedBook === bookId;
  const phase: "pick" | "chat" = sameBook ? phaseRaw : "pick";
  const persona = sameBook ? personaRaw : null;
  const messages = useMemo(() => (sameBook ? messagesRaw : []), [sameBook, messagesRaw]);
  const input = sameBook ? inputRaw : "";

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: scrollBehaviorForMotion() });
  }, [messages, sending]);

  const personaDef = PERSONAS.find((p) => p.id === persona) ?? null;

  function pickPersona(id: PersonaId) {
    abortRef.current?.abort();
    const def = PERSONAS.find((p) => p.id === id);
    if (!def) return;
    setScopedBook(bookId);
    setPersona(id);
    setMessages([{ role: "assistant", content: def.welcome }, ...readPersonaHistory(bookId, id)]);
    setInput("");
    setSending(false);
    setIsFallback(false);
    setPhase("chat");
  }

  function backToPick() {
    abortRef.current?.abort();
    abortRef.current = null;
    setSending(false);
    setPhase("pick");
  }

  function clearConversation() {
    if (!personaDef) return;
    abortRef.current?.abort();
    abortRef.current = null;
    clearPersonaHistory(bookId, personaDef.id);
    setMessages([{ role: "assistant", content: personaDef.welcome }]);
    setInput("");
    setSending(false);
    setIsFallback(false);
  }

  function appendTranscript(text: string) {
    setInput((prev) => (prev.trim() ? `${prev.trim()} ${text}` : text));
  }

  function failTurn(personaId: PersonaId, list: Msg[], errMsg: string) {
    const failed = markLastUserFailed(list);
    setMessages(failed);
    writePersonaHistory(bookId, personaId, failed.slice(1));
    toast.error(errMsg);
  }

  async function dispatch(next: Msg[], clearInput: boolean) {
    if (!personaDef) return;
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setMessages(next);
    writePersonaHistory(bookId, personaDef.id, next.slice(1));
    if (clearInput) setInput("");
    setSending(true);
    try {
      const guest = readUserName();
      const res = await fetch("/api/persona-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(guest ? { "x-visionone-name": guest } : {}) },
        signal: ctrl.signal,
        body: JSON.stringify({
          persona: personaDef.id, level,
          messages: next.slice(1).map((m) => ({ role: m.role, content: m.content })),
          book: { id: bookId, title: data.info.title, grade: meta?.gradeLabel ?? "" },
        }),
      });
      recordTabQuotaFromResponse("persona", res);
      const json = await safeReadJson<{ reply?: string; fallback?: boolean; error?: string }>(res);
      if (ctrl.signal.aborted || !aliveRef.current) return;
      if (res.ok && json && typeof json.reply === "string" && json.reply.trim()) {
        setIsFallback(isAiFallbackResponse(res, json));
        const updated: Msg[] = [...next, { role: "assistant", content: json.reply }];
        setMessages(updated);
        writePersonaHistory(bookId, personaDef.id, updated.slice(1));
        notifyActivity();
      } else {
        failTurn(personaDef.id, next, json?.error ?? "شخصیت جواب نداد — دوباره تلاش کن");
      }
    } catch {
      if (aliveRef.current && !ctrl.signal.aborted) failTurn(personaDef.id, next, "خطا در ارتباط با سرور");
    } finally {
      if (abortRef.current === ctrl) abortRef.current = null;
      if (aliveRef.current && !ctrl.signal.aborted) setSending(false);
    }
  }

  async function send(text?: string) {
    const content = (text ?? input).trim();
    if (!content || sending || !personaDef) return;
    await dispatch([...messages, { role: "user", content }], true);
  }

  function cancelSending() {
    if (!sending || !personaDef) return;
    abortRef.current?.abort();
    abortRef.current = null;
    setSending(false);
    setMessages((prev) => {
      const next = markLastUserFailed(prev);
      writePersonaHistory(bookId, personaDef.id, next.slice(1));
      return next;
    });
    toast.info("دریافت پاسخ متوقف شد");
  }

  function retryLast() {
    if (sending || !personaDef) return;
    const payload = buildRetryPayload(messages);
    if (payload) void dispatch(payload, false);
  }

  return {
    level, setLevel, phase, personaDef, messages, input, setInput,
    sending, isFallback, scrollRef, pickPersona, backToPick, clearConversation,
    appendTranscript, send, cancelSending, retryLast,
  };
}



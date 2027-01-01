"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Bot } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useBook, useBookData } from "@/lib/book-context";
import { resolveAiEngineBadgeLabel } from "./ai-pipeline";
import {
  ChatClearConfirmButton,
  ChatComposerBar,
  ChatSendingStatus,
} from "./chat-controls";
import { ChatMessageBubble } from "./chat-message-bubble";
import { buildContextualStarters } from "./tutor-helpers";
import { resolveGrammarTopics } from "./use-teacher-panel";
import {
  buildWelcomeMessage,
  STARTERS,
  TUTOR_STARTER_EVENT,
  useFreeChat,
} from "./use-free-chat";

export { buildWelcomeMessage, STARTERS, TUTOR_STARTER_EVENT };

export function FreeChat() {
  const { bookId } = useBook();
  const data = useBookData();
  const [scopedBook, setScopedBook] = useState<string | null>(bookId);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const {
    welcomeMsg,
    messagesRaw,
    inputRaw,
    setInput,
    sending,
    isFallbackMode,
    resetForBookSwitch,
    clearHistory,
    appendTranscript,
    send,
    cancelSending,
    retryLast,
  } = useFreeChat(abortRef, scrollRef, inputRef);

  if (scopedBook !== bookId) {
    setScopedBook(bookId);
    resetForBookSwitch();
  }

  useEffect(() => {
    abortRef.current?.abort();
    return () => {
      abortRef.current?.abort();
    };
  }, [bookId]);

  const sameBook = scopedBook === bookId;
  const messages = useMemo(
    () => (sameBook ? messagesRaw : [welcomeMsg]),
    [sameBook, messagesRaw, welcomeMsg],
  );
  const input = sameBook ? inputRaw : "";
  const contextualStarters = useMemo(
    () =>
      buildContextualStarters(
        data.info.subtitle,
        data.vocab.all.slice(0, 4),
        resolveGrammarTopics(bookId, data.grammar.lessons),
      ),
    [bookId, data.info.subtitle, data.vocab.all, data.grammar.lessons],
  );

  return (
    <Card className="flex h-[calc(100dvh-260px)] min-h-[460px] flex-col border-primary/25">
      <CardContent className="flex h-full flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-2 border-b pb-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Bot size={19} aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-black">دستیار هوشمند زبان</p>
              <p className="truncate text-xs text-muted-foreground">
                {resolveAiEngineBadgeLabel(isFallbackMode)}
              </p>
            </div>
          </div>

          <ChatClearConfirmButton
            key={bookId}
            visible={messages.length > 1}
            disabled={sending}
            ariaLabel="شروع گفتگوی تازه"
            onConfirm={clearHistory}
          />
        </div>

        <ScrollArea className="flex-1 pr-2">
          <div ref={scrollRef} className="space-y-3 py-2" aria-live="polite">
            {messages.map((m, i) => (
              <ChatMessageBubble
                key={`${i}-${m.role}`}
                role={m.role}
                content={m.content}
                failed={m.failed}
                sending={sending}
                assistantLabel="دستیار زبان"
                onRetry={retryLast}
              />
            ))}
            {sending && (
              <ChatSendingStatus
                statusLabel="دستیار در حال آماده‌سازی پاسخ است…"
                onCancel={cancelSending}
              />
            )}
          </div>
        </ScrollArea>

        {messages.length <= 1 && (
          <div className="flex flex-wrap gap-1.5 xl:hidden">
            {contextualStarters.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => void send(s)}
                className="rounded-lg border bg-card px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        <ChatComposerBar
          inputRef={inputRef}
          value={input}
          onChange={setInput}
          onSend={() => void send()}
          onTranscript={appendTranscript}
          sending={sending}
          placeholder="پیامت را بنویس یا با میکروفون بگو… (فارسی یا انگلیسی)"
          inputAriaLabel="پیام به دستیار"
        />
      </CardContent>
    </Card>
  );
}



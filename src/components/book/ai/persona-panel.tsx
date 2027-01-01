"use client";

import { ArrowRight, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { AI_FALLBACK_LABEL } from "./ai-pipeline";
import {
  ChatClearConfirmButton,
  ChatComposerBar,
  ChatSendingStatus,
} from "./chat-controls";
import { ChatMessageBubble } from "./chat-message-bubble";
import { PersonaIcon, PersonaPicker } from "./persona-picker";
import { usePersonaChat } from "./use-persona-chat";

export function PersonaPanel() {
  const {
    phase, personaDef, level, setLevel, messages, input, setInput,
    sending, isFallback, scrollRef, pickPersona, backToPick, clearConversation,
    appendTranscript, send, cancelSending, retryLast,
  } = usePersonaChat();

  if (phase === "pick" || !personaDef) {
    return (
      <PersonaPicker
        level={level}
        onSelectLevel={setLevel}
        onPick={pickPersona}
      />
    );
  }

  return (
    <Card className="flex h-[calc(100dvh-260px)] min-h-[460px] flex-col border-primary/25">
      <CardContent className="flex h-full flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                personaDef.accentClass,
              )}
            >
              <PersonaIcon iconKey={personaDef.iconKey} size={20} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-black">{personaDef.nameFa}</p>
              <p className="truncate text-xs text-muted-foreground">
                {level === "A2" ? "سطح ساده (A2)" : "سطح سخت‌تر (B1)"}
                {isFallback ? ` · ${AI_FALLBACK_LABEL}` : ""}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <ChatClearConfirmButton
              key={personaDef.id}
              visible={messages.length > 1}
              disabled={sending}
              ariaLabel="پاک‌سازی گفتگو با شخصیت"
              onConfirm={clearConversation}
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:text-primary"
              onClick={backToPick}
              aria-label="بازگشت به انتخاب شخصیت"
            >
              <ArrowRight size={14} aria-hidden />
              <span className="whitespace-nowrap">شخصیت‌ها</span>
            </Button>
          </div>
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
                assistantLabel={personaDef.nameFa}
                assistantAvatar={<PersonaIcon iconKey={personaDef.iconKey} size={15} />}
                assistantAvatarClass={personaDef.accentClass}
                onRetry={retryLast}
              />
            ))}
            {sending && (
              <ChatSendingStatus
                statusLabel="شخصیت در حال آماده‌سازی پاسخ است…"
                onCancel={cancelSending}
              />
            )}
          </div>
        </ScrollArea>

        {messages.length <= 1 && (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="پیشنهاد شروع گفتگو">
            {personaDef.starters.map((s) => (
              <button
                key={s}
                type="button"
                dir="ltr"
                onClick={() => void send(s)}
                disabled={sending}
                className="min-h-9 rounded-lg border bg-card px-3 py-1.5 text-left font-en text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary disabled:opacity-50"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        <ChatComposerBar
          value={input}
          onChange={setInput}
          onSend={() => void send()}
          onTranscript={appendTranscript}
          sending={sending}
          placeholder="به انگلیسی جوابش را بنویس یا با میکروفون بگو…"
          inputAriaLabel="پیام به شخصیت"
          sendAriaLabel="ارسال پیام"
        />

        <p className="flex items-center justify-center gap-1.5 text-center text-xs leading-5 text-muted-foreground">
          <Lightbulb size={13} aria-hidden className="shrink-0 text-amber-500" />
          <span>اگر اشتباه گرامری یا واژگانی داشته باشی، کارت اصلاح فارسی کنار پاسخ نمایش داده می‌شود.</span>
        </p>
      </CardContent>
    </Card>
  );
}



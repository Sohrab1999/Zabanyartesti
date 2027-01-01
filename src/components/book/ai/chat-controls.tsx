"use client";

import { useState, type RefObject } from "react";
import { Loader2, RotateCcw, Send, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { VoiceChatInput } from "./voice-chat-input";

export function ChatClearConfirmButton({
  visible,
  disabled,
  ariaLabel,
  onConfirm,
}: {
  visible: boolean;
  disabled: boolean;
  ariaLabel: string;
  onConfirm: () => void;
}) {
  const [confirming, setConfirming] = useState(false);

  if (!visible) return null;

  if (!confirming) {
    return (
      <Button
        type="button" variant="ghost" size="sm"
        className="h-8 gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:text-primary"
        onClick={() => setConfirming(true)}
        disabled={disabled} aria-label={ariaLabel}
      >
        <RotateCcw size={13} aria-hidden />
        گفتگوی تازه
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-1" role="group" aria-label="تأیید پاک‌سازی گفتگو">
      <Button
        type="button" variant="destructive" size="sm"
        className="h-8 rounded-lg px-2.5 text-xs"
        onClick={() => { onConfirm(); setConfirming(false); }}
      >
        پاک‌سازی
      </Button>
      <Button
        type="button" variant="ghost" size="sm"
        className="h-8 rounded-lg px-2 text-xs"
        onClick={() => setConfirming(false)}
      >
        انصراف
      </Button>
    </div>
  );
}

export function ChatSendingStatus({
  statusLabel,
  onCancel,
}: {
  statusLabel: string;
  onCancel: () => void;
}) {
  return (
    <div
      className="flex items-center justify-between gap-2 rounded-xl border bg-card px-3.5 py-2.5"
      role="status" aria-label={statusLabel}
    >
      <span className="flex items-center gap-2 text-xs text-muted-foreground">
        <Loader2 size={14} className="animate-spin text-primary" aria-hidden />
        {statusLabel}
      </span>
      <Button
        type="button" variant="ghost" size="sm" onClick={onCancel}
        className="h-7 gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:text-destructive"
      >
        <Square size={12} aria-hidden />
        توقف پاسخ
      </Button>
    </div>
  );
}

export function ChatComposerBar({
  inputRef, value, onChange, onSend, onTranscript, sending,
  placeholder, inputAriaLabel, sendAriaLabel = "ارسال",
}: {
  inputRef?: RefObject<HTMLTextAreaElement | null>;
  value: string;
  onChange: (next: string) => void;
  onSend: () => void;
  onTranscript: (text: string) => void;
  sending: boolean;
  placeholder: string;
  inputAriaLabel: string;
  sendAriaLabel?: string;
}) {
  return (
    <div className="flex items-end gap-2 border-t pt-3">
      <VoiceChatInput disabled={sending} onTranscript={onTranscript} />
      <Textarea
        ref={inputRef} value={value} onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onSend(); } }}
        placeholder={placeholder} rows={1}
        className="min-h-[46px] flex-1 resize-none bg-card text-[13px]"
        aria-label={inputAriaLabel} enterKeyHint="send"
      />
      <Button
        type="button" size="icon" className="h-[46px] w-[46px] shrink-0 rounded-xl"
        onClick={onSend} disabled={sending || !value.trim()}
        aria-label={sendAriaLabel} aria-busy={sending}
      >
        {sending ? (
          <Loader2 size={18} className="animate-spin" aria-hidden />
        ) : (
          <Send size={17} className="-scale-x-100" aria-hidden />
        )}
      </Button>
    </div>
  );
}

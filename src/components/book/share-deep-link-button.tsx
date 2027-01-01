"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useBook } from "@/lib/book-context";
import { buildDeepLinkUrl, type DeepLink } from "@/lib/deep-link";
import { cn } from "@/lib/utils";

export interface ShareDeepLinkButtonProps {
  link: DeepLink;
  label?: string;
  shareTitle: string;
  shareText?: string;
  ariaLabel: string;
  variant?: "outline" | "ghost" | "secondary";
  className?: string;
}

export function ShareDeepLinkButton({
  link,
  label = "اشتراک لینک",
  shareTitle,
  shareText,
  ariaLabel,
  variant = "outline",
  className,
}: ShareDeepLinkButtonProps) {
  const { bookId } = useBook();
  const [copied, setCopied] = useState(false);

  const origin = typeof window !== "undefined" ? window.location.origin : "https://visionone.app";
  const resolvedLink: DeepLink = { ...link, book: link.book ?? bookId ?? undefined };
  const url = buildDeepLinkUrl(origin, resolvedLink);

  async function handleShare() {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: shareTitle, text: shareText ?? shareTitle, url });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("لینک مستقیم کپی شد — آمادهٔ ارسال در شاد، ایتا یا تلگرام");
      setTimeout(() => setCopied(false), 2200);
    } catch {
      toast.error("کپی لینک انجام نشد");
    }
  }

  return (
    <Button
      type="button"
      variant={variant}
      onClick={() => void handleShare()}
      aria-label={ariaLabel}
      data-share-url={url}
      className={cn("min-h-10 gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-semibold", className)}
    >
      {copied ? <Check size={14} className="text-emerald-600" aria-hidden /> : <Share2 size={14} aria-hidden />}
      <span>{copied ? "کپی شد" : label}</span>
    </Button>
  );
}

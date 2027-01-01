"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { CheckCircle2, Coins, Eye, Info, Palette, UserRoundCheck, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { faNum } from "@/lib/utils";
import { ACCENTS, accentOwned, applyAccent, equipAvatar, PREMIUM_AVATARS, previewAccent } from "@/lib/accent-store";
import { AvatarCard, FREEZE_MAX, FREEZE_PRICE, FreezeShopCard, ThemeCard } from "./rewards-shop-cards";
import { BadgeCard, RewardsBadgesTab } from "./rewards-badges-tab";

export { deriveRewardsBadgesSummary, deriveShopAffordability, filterRewardBadges } from "./rewards-studio-helpers";
export { AvatarCard, BadgeCard, FREEZE_MAX, FREEZE_PRICE, FreezeShopCard, RewardsBadgesTab, ThemeCard };

const PREVIEW_MS = 5000;

interface RewardsShopTabProps {
  accent: string; shop: { owned: string[]; equippedAvatar: string | null }; freezes: number; coins?: number;
  onBuyTheme: (id: string, price: number) => void; onBuyAvatar: (id: string, price: number) => void;
  onEquipAvatar?: (id: string) => void; onBuyFreeze: () => void;
}

export function RewardsShopTab({ accent, shop, freezes, coins = 0, onBuyTheme, onBuyAvatar, onEquipAvatar, onBuyFreeze }: RewardsShopTabProps) {
  const { status } = useSession();
  const isAuth = status === "authenticated";
  const [previewId, setPreviewId] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopPreview = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    setPreviewId(null);
    previewAccent(null);
  };

  const startPreview = (id: string) => {
    if (previewId === id) { stopPreview(); return; }
    if (timerRef.current) clearTimeout(timerRef.current);
    previewAccent(id);
    setPreviewId(id);
    timerRef.current = setTimeout(() => { previewAccent(null); setPreviewId(null); timerRef.current = null; }, PREVIEW_MS);
  };

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); previewAccent(null); }, []);

  const previewTitle = previewId ? ACCENTS.find((a) => a.id === previewId)?.title ?? previewId : null;

  return (
    <Card className="border-border/60 bg-card/60">
      <CardContent className="space-y-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold tabular-nums text-amber-800 dark:text-amber-300">
            <Coins className="size-4 shrink-0" aria-hidden />
            موجودی فعلی کیف پول تو: {faNum(coins)} سکه
          </span>
          <span className="text-[11px] text-muted-foreground">با انجام مأموریت‌های روزانه و باز کردن نشان‌ها سکه جمع کن</span>
        </div>

        {previewTitle && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/35 bg-primary/10 px-3 py-2 text-xs text-primary">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Eye className="size-4 shrink-0" aria-hidden />
              پیش‌نمایش زندهٔ تم «{previewTitle}» فعال است (بازگشت خودکار پس از ۵ ثانیه)
            </span>
            <Button type="button" size="sm" variant="outline" onClick={stopPreview} className="h-8 gap-1 rounded-lg px-2.5 text-[11px] font-semibold">
              <X className="size-3" aria-hidden /> لغو پیش‌نمایش
            </Button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <h3 className="flex items-center gap-2 text-sm font-bold text-foreground"><Palette className="size-4 text-primary" aria-hidden /> تم‌های رنگی</h3>
          <span className="ms-auto text-[11px] text-muted-foreground">پیش‌نمایش زنده قبل از خرید در دسترس است</span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ACCENTS.map((a) => (
            <ThemeCard
              key={a.id} theme={a} active={accent === a.id} owned={accentOwned(a.id)}
              previewing={previewId === a.id} coins={coins}
              onPreview={() => startPreview(a.id)}
              onBuy={() => { stopPreview(); onBuyTheme(a.id, a.price); }}
              onApply={() => { stopPreview(); applyAccent(a.id); }}
            />
          ))}
        </div>

        <Separator />

        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="flex items-center gap-2 text-sm font-bold text-foreground"><UserRoundCheck className="size-4 text-primary" aria-hidden /> آواتارهای ویژه</h3>
            <span className="ms-auto text-[11px] text-muted-foreground">نمایش در هدر و رده‌بندی هفتگی</span>
          </div>
          <div className="flex items-start gap-2 rounded-xl border bg-background/50 px-3 py-2 text-[11px] text-muted-foreground">
            {isAuth
              ? <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
              : <Info className="mt-0.5 size-3.5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />}
            <span>
              {isAuth
                ? "حساب تو متصل است: هر آواتاری که انتخاب کنی خودکار روی پروفایل و جدول رده‌بندی هفتگی همگام می‌شود."
                : "در حالت مهمان آواتار انتخابی فقط روی این دستگاه و ردیف خودت نمایش داده می‌شود؛ برای ذخیره در پروفایل وارد حساب کاربری شو."}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {PREMIUM_AVATARS.map((av) => (
              <AvatarCard
                key={av.id} av={av} owned={shop.owned.includes(av.id)} equipped={shop.equippedAvatar === av.id}
                coins={coins} onBuy={() => onBuyAvatar(av.id, av.price)}
                onEquip={() => (onEquipAvatar ? onEquipAvatar(av.id) : equipAvatar(av.id))}
              />
            ))}
          </div>
        </div>

        <Separator />
        <FreezeShopCard freezes={freezes} coins={coins} onBuy={onBuyFreeze} />
      </CardContent>
    </Card>
  );
}

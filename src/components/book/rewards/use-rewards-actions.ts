"use client";

import { useCallback } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { spendCoins } from "@/lib/xp-store";
import { grantFreeze } from "@/lib/streak-store";
import { applyAccent, equipAvatar, markOwned, PREMIUM_AVATARS } from "@/lib/accent-store";
import { patchProfileRequest } from "../profile/profile-requests";
import { FREEZE_MAX, FREEZE_PRICE } from "./rewards-shop-and-badges";

export function useRewardsActions(freezes: number) {
  const { status, update } = useSession();
  const isAuthed = status === "authenticated";

  const syncAvatarToProfile = useCallback(
    async (avatarId: string) => {
      const emoji = PREMIUM_AVATARS.find((a) => a.id === avatarId)?.emoji;
      if (!emoji) return;
      if (!isAuthed) {
        toast.success("آواتار روی همین دستگاه انتخاب شد", {
          description: "برای نمایش دائمی در رده‌بندی هفتگی، وارد حساب کاربری شو.",
        });
        return;
      }
      try {
        const res = await patchProfileRequest({ avatar: emoji });
        if (res.ok && res.user) {
          await update({ avatar: res.user.avatar, grade: res.user.grade });
          toast.success("آواتار انتخاب و در پروفایل و رده‌بندی ثبت شد");
        } else {
          toast.info("آواتار روی این دستگاه انتخاب شد — همگام‌سازی پروفایل در تلاش بعد انجام می‌شود");
        }
      } catch {
        toast.info("آواتار روی این دستگاه انتخاب شد — اتصال سرور برقرار نشد");
      }
    },
    [isAuthed, update],
  );

  const buyTheme = useCallback((id: string, price: number) => {
    const ok = spendCoins(price, `theme:${id}`);
    if (ok) {
      markOwned(`theme:${id}`);
      applyAccent(id);
      toast.success("تم تازه خریداری و فعال شد");
    } else {
      toast.error("سکه کافی نداری");
    }
  }, []);

  const buyAvatar = useCallback(
    (id: string, price: number) => {
      const ok = spendCoins(price, id);
      if (ok) {
        markOwned(id);
        equipAvatar(id);
        void syncAvatarToProfile(id);
      } else {
        toast.error("سکه کافی نداری");
      }
    },
    [syncAvatarToProfile],
  );

  const equipShopAvatar = useCallback(
    (id: string) => {
      equipAvatar(id);
      void syncAvatarToProfile(id);
    },
    [syncAvatarToProfile],
  );

  const buyFreeze = useCallback(() => {
    if (freezes >= FREEZE_MAX) return;
    const ok = spendCoins(FREEZE_PRICE, "streak-freeze");
    if (ok) {
      grantFreeze();
      toast.success("یخ محافظ به انبار زنجیره اضافه شد", {
        description: "یک روز غیبت را به‌صورت خودکار جبران می‌کند.",
      });
    } else {
      toast.error("سکه کافی نداری");
    }
  }, [freezes]);

  return { isAuthed, buyTheme, buyAvatar, equipShopAvatar, buyFreeze };
}

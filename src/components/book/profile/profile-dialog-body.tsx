"use client";

import { useState } from "react";
import { BarChart3, Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { setName } from "@/lib/name-store";
import { requestView } from "@/lib/nav-store";
import { cn } from "@/lib/utils";
import { ProfileProgressSummary, type ProfileUserSummary } from "./profile-trigger";
import { AuthPanel } from "./auth-panel";
import { DangerZonePanel } from "./danger-zone-panel";
import { BackupRestorePanel } from "./backup-restore-panel";
import { PROFILE_DIALOG_TABS, type ProfileDialogTabId } from "./profile-studio-helpers";

export interface ProfileDialogBodyProps {
  name: string;
  status: "authenticated" | "loading" | "unauthenticated";
  user?: ProfileUserSummary;
  updateSession: (data: { avatar?: string | null; grade?: string | null }) => Promise<unknown>;
  onClose: () => void;
}

export function ProfileDialogBody({
  name,
  status,
  user,
  updateSession,
  onClose,
}: ProfileDialogBodyProps) {
  const [value, setValue] = useState(name);
  const [activeTab, setActiveTab] = useState<ProfileDialogTabId>("overview");

  function save() {
    setName(value);
    onClose();
  }

  function openProgressCardAndStats() {
    if (value.trim() !== name.trim()) setName(value);
    onClose();
    requestView("stats");
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-right">
          {user ? `سلام ${user.avatar ?? ""} ${user.username}!` : "پروفایل و پیشرفت من"}
        </DialogTitle>
        <DialogDescription className="text-right text-[12px] leading-6">
          {user
            ? `حسابت فعاله — پیشرفتت خودکار با سرور همگام می‌شود${user.grade ? ` · پایه ${user.grade}` : ""}`
            : "نامت برای نمایش در کارنامه‌ها و کارت پیشرفت استفاده می‌شود و روی همین دستگاه ذخیره می‌ماند."}
        </DialogDescription>
      </DialogHeader>

      <div className="grid grid-cols-3 gap-1 rounded-xl border bg-muted/40 p-1" role="tablist" aria-label="بخش‌های پروفایل">
        {PROFILE_DIALOG_TABS.map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(t.id)}
              className={cn(
                "rounded-lg px-2 py-1.5 text-[11px] font-bold transition-colors",
                active ? "bg-primary text-primary-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {activeTab === "overview" && (
        <>
          <ProfileProgressSummary
            value={value}
            onChangeValue={setValue}
            onEnterSave={save}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={openProgressCardAndStats}
            className="w-full gap-1.5 border-amber-500/35 bg-amber-500/10 text-xs font-bold text-amber-800 hover:bg-amber-500/20 dark:text-amber-300"
          >
            <Sparkles size={14} aria-hidden />
            مشاهده کارنامه و ساخت کارت پیشرفت ✨
            <BarChart3 size={13} aria-hidden />
          </Button>
          <DialogFooter className="gap-2 sm:justify-start">
            <Button onClick={save} className="gap-1.5">
              <Check size={15} />
              ذخیره نام
            </Button>
            {name && (
              <Button
                variant="outline"
                onClick={() => {
                  setName("");
                  setValue("");
                }}
              >
                پاک کردن
              </Button>
            )}
          </DialogFooter>
        </>
      )}

      {activeTab === "cloud" && (status === "unauthenticated" || (status === "authenticated" && user)) && (
        <div className="space-y-3">
          <AuthPanel
            status={status}
            user={user}
            updateSession={updateSession}
            onSuccessClose={onClose}
          />
          {status === "authenticated" && user && (
            <DangerZonePanel onDeleted={onClose} />
          )}
        </div>
      )}

      {activeTab === "backup" && (
        <BackupRestorePanel status={status} />
      )}
    </>
  );
}

export default ProfileDialogBody;

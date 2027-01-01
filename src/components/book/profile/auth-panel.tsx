"use client";

import { useEffect, useRef, useState } from "react";
import { signIn, signOut } from "next-auth/react";
import { LogOut, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pushSnapshot, getLastSyncAt, subscribeSync } from "@/lib/account-sync";
import { toast } from "sonner";
import { AvatarAndGradePicker } from "./avatar-picker";
import { AuthCredentialsForm, type AuthMode } from "./auth-credentials-form";
import { patchProfileRequest, registerAccountRequest } from "./profile-requests";
import type { ProfileUserSummary } from "./profile-trigger";

export function AuthPanel({
  status, user, updateSession, onSuccessClose,
}: {
  status: "authenticated" | "loading" | "unauthenticated";
  user?: ProfileUserSummary;
  updateSession: (data: { avatar?: string | null; grade?: string | null }) => Promise<unknown>;
  onSuccessClose: () => void;
}) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [username, setUsername] = useState("");
  const [pin, setPin] = useState("");
  const [grade, setGrade] = useState<string>("دهم");
  const [avatar, setAvatar] = useState<string>("🦁");
  const [busy, setBusy] = useState(false);
  const [attemptsCount, setAttemptsCount] = useState<number | null>(null);
  const [syncAt, setSyncAt] = useState<number | null>(() => getLastSyncAt());
  const aliveRef = useRef(true);
  const busyRef = useRef(false);

  useEffect(() => {
    aliveRef.current = true;
    return () => { aliveRef.current = false; };
  }, []);

  useEffect(() => subscribeSync(() => setSyncAt(getLastSyncAt())), []);

  useEffect(() => {
    if (status !== "authenticated") return;
    const ctrl = new AbortController();
    fetch("/api/profile", { cache: "no-store", signal: ctrl.signal })
      .then((r) => (r.ok ? r.json().catch(() => null) : null))
      .then((j) => {
        if (!ctrl.signal.aborted && aliveRef.current) setAttemptsCount(j?.attempts ?? 0);
      })
      .catch(() => {
        if (!ctrl.signal.aborted && aliveRef.current) setAttemptsCount(null);
      });
    return () => { ctrl.abort(); };
  }, [status]);

  async function submitAuth() {
    if (busyRef.current) return;
    const u = username.trim();
    if (u.length < 3 || u.length > 20) { toast.error("نام کاربری باید ۳ تا ۲۰ نویسه باشد"); return; }
    if (!/^\d{4}$/.test(pin)) { toast.error("کد باید دقیقاً ۴ رقم باشد"); return; }
    busyRef.current = true;
    setBusy(true);
    try {
      if (mode === "register") {
        const reg = await registerAccountRequest({ username: u, pin, grade, avatar });
        if (!aliveRef.current) return;
        if (!reg.ok) { toast.error(reg.error ?? "ساخت حساب ممکن نشد"); return; }
        toast.success("حسابت ساخته شد! در حال ورود…");
      }
      const res = await signIn("credentials", { username: u, pin, redirect: false });
      if (!aliveRef.current) return;
      if (res?.error) { toast.error("نام کاربری یا کد اشتباه است"); return; }
      setUsername("");
      setPin("");
      onSuccessClose();
    } catch {
      if (aliveRef.current) toast.error("اتصال ممکن نشد — اینترنت را چک کن");
    } finally {
      busyRef.current = false;
      if (aliveRef.current) setBusy(false);
    }
  }

  async function syncNow() {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      const ok = await pushSnapshot();
      if (!aliveRef.current) return;
      if (ok) toast.success("پیشرفت با سرور همگام شد ☁️");
      else toast.error("همگام‌سازی ممکن نشد");
    } finally {
      busyRef.current = false;
      if (aliveRef.current) setBusy(false);
    }
  }

  async function saveProfile(nextAvatar?: string, nextGrade?: string) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      const res = await patchProfileRequest({ avatar: nextAvatar, grade: nextGrade });
      if (!aliveRef.current) return;
      if (res.ok && res.user) {
        await updateSession({ avatar: res.user.avatar, grade: res.user.grade });
        if (aliveRef.current) toast.success("پروفایل به‌روز شد");
      } else {
        toast.error("ذخیره پروفایل ممکن نشد");
      }
    } catch {
      if (aliveRef.current) toast.error("اتصال ممکن نشد — اینترنت را چک کن");
    } finally {
      busyRef.current = false;
      if (aliveRef.current) setBusy(false);
    }
  }

  function logout() {
    void signOut({ redirect: false }).then(() => {
      toast.success("از حساب خارج شدی — پیشرفتت روی همین دستگاه می‌ماند");
      if (aliveRef.current) onSuccessClose();
    });
  }

  if (status === "unauthenticated") {
    return (
      <AuthCredentialsForm
        mode={mode} setMode={setMode} username={username} setUsername={setUsername}
        pin={pin} setPin={setPin} grade={grade} setGrade={setGrade}
        avatar={avatar} setAvatar={setAvatar} busy={busy} onSubmit={() => void submitAuth()}
      />
    );
  }

  if (status === "authenticated" && user) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between rounded-xl border bg-muted/40 px-3 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/15 text-[18px]">{user.avatar ?? "🙂"}</span>
            <div>
              <p className="text-[13px] font-black" dir="auto">{user.username}</p>
              <p className="text-[10px] text-muted-foreground">
                {syncAt ? `آخرین همگام‌سازی: ${new Date(syncAt).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" })}` : "همگام‌سازی خودکار فعاله"}
                {attemptsCount !== null ? ` · ${attemptsCount.toLocaleString("fa-IR")} آزمون` : ""}
              </p>
            </div>
          </div>
          <Button size="sm" variant="outline" onClick={() => void syncNow()} disabled={busy} className="gap-1 h-8">
            <RefreshCw size={12} className={busy ? "animate-spin" : ""} /> همگام کن
          </Button>
        </div>
        <AvatarAndGradePicker
          selectedAvatar={user.avatar}
          selectedGrade={user.grade}
          onSelectAvatar={(a) => void saveProfile(a, undefined)}
          onSelectGrade={(g) => void saveProfile(undefined, g)}
          avatarAriaPrefix="تغییر آواتار به"
        />
        <Button variant="outline" onClick={logout} className="w-full gap-1.5">
          <LogOut size={14} /> خروج از حساب
        </Button>
      </div>
    );
  }

  return null;
}

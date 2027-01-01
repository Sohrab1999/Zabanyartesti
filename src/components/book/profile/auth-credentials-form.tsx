"use client";

import { CloudCheck, LogIn, RefreshCw, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AvatarAndGradePicker } from "./avatar-picker";

export type AuthMode = "login" | "register";

export function AuthCredentialsForm({
  mode, setMode, username, setUsername, pin, setPin,
  grade, setGrade, avatar, setAvatar, busy, onSubmit,
}: {
  mode: AuthMode;
  setMode: (m: AuthMode) => void;
  username: string;
  setUsername: (v: string) => void;
  pin: string;
  setPin: (v: string) => void;
  grade: string;
  setGrade: (g: string) => void;
  avatar: string;
  setAvatar: (a: string) => void;
  busy: boolean;
  onSubmit: () => void;
}) {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <CloudCheck size={15} />
        </span>
        <div>
          <p className="text-[13px] font-black">حساب کاربری — پیشرفت همه‌جا</p>
          <p className="text-[11px] leading-5 text-muted-foreground">
            با نام کاربری و کد ۴ رقمی وارد شو تا واژه‌ها، ستاره‌ها و آمارت روی هر دستگاهی باشه.
          </p>
        </div>
      </div>
      <div className="mb-3 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
        <Button size="sm" variant={mode === "login" ? "default" : "ghost"} onClick={() => setMode("login")} className="gap-1.5 h-8 text-[12px]">
          <LogIn size={13} /> ورود
        </Button>
        <Button size="sm" variant={mode === "register" ? "default" : "ghost"} onClick={() => setMode("register")} className="gap-1.5 h-8 text-[12px]">
          <UserPlus size={13} /> ساخت حساب
        </Button>
      </div>
      <div className="space-y-2.5">
        <div className="space-y-1">
          <Label htmlFor="auth-username" className="text-[11px]">نام کاربری</Label>
          <Input id="auth-username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="مثلاً: arash_2000 یا آرش" autoComplete="username" dir="ltr" className="text-left" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="auth-pin" className="text-[11px]">کد ۴ رقمی (مثل رمز)</Label>
          <Input
            id="auth-pin" value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
            onKeyDown={(e) => e.key === "Enter" && onSubmit()}
            placeholder="••••" type="password" inputMode="numeric"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            dir="ltr" className="text-left tracking-[0.4em]"
          />
        </div>
        {mode === "register" && (
          <AvatarAndGradePicker selectedAvatar={avatar} selectedGrade={grade} onSelectAvatar={setAvatar} onSelectGrade={setGrade} avatarLabel="آواتارت" gradeLabel="پایه‌ات" avatarAriaPrefix="آواتار" gradeFirst />
        )}
        <Button onClick={onSubmit} disabled={busy} className="w-full gap-1.5">
          {busy ? <RefreshCw size={14} className="animate-spin" /> : mode === "login" ? <LogIn size={14} /> : <UserPlus size={14} />}
          {mode === "login" ? "ورود" : "ساخت حساب و ورود"}
        </Button>
      </div>
    </div>
  );
}

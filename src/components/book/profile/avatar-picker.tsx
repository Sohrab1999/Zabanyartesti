"use client";

import { Label } from "@/components/ui/label";

export const AVATARS = ["🦁", "🐼", "🦊", "🐧", "🐢", "🦉", "🐬", "🌟", "⚡", "🎯", "📚", "🚀"] as const;
export const GRADES = ["هفتم", "هشتم", "نهم", "دهم", "یازدهم", "دوازدهم", "آزاد"] as const;

export interface AvatarAndGradePickerProps {
  selectedAvatar?: string | null;
  selectedGrade?: string | null;
  onSelectAvatar: (avatar: string) => void;
  onSelectGrade: (grade: string) => void;
  avatarLabel?: string;
  gradeLabel?: string;
  avatarAriaPrefix?: string;
  gradeFirst?: boolean;
}

export function AvatarAndGradePicker({
  selectedAvatar,
  selectedGrade,
  onSelectAvatar,
  onSelectGrade,
  avatarLabel = "آواتار",
  gradeLabel = "پایه",
  avatarAriaPrefix = "آواتار",
  gradeFirst = false,
}: AvatarAndGradePickerProps) {
  const avatarBlock = (
    <div className="space-y-1.5">
      <Label className="text-[11px]">{avatarLabel}</Label>
      <div className="flex flex-wrap gap-1">
        {AVATARS.map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => onSelectAvatar(a)}
            aria-label={`${avatarAriaPrefix} ${a}`}
            className={`flex h-8 w-8 items-center justify-center rounded-lg border text-[16px] transition ${
              selectedAvatar === a ? "border-primary bg-primary/10" : "hover:bg-muted"
            }`}
          >
            {a}
          </button>
        ))}
      </div>
    </div>
  );

  const gradeBlock = (
    <div className="space-y-1.5">
      <Label className="text-[11px]">{gradeLabel}</Label>
      <div className="flex flex-wrap gap-1">
        {GRADES.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => onSelectGrade(g)}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
              selectedGrade === g
                ? "border-primary bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted"
            }`}
          >
            {g}
          </button>
        ))}
      </div>
    </div>
  );

  return gradeFirst ? (
    <>
      {gradeBlock}
      {avatarBlock}
    </>
  ) : (
    <>
      {avatarBlock}
      {gradeBlock}
    </>
  );
}

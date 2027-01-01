import type { ComponentType } from "react";
import { BookOpen, ClipboardList, FileText, GraduationCap, Library, Repeat } from "lucide-react";
import type { BookId } from "@/data/books/types";

export type SearchHitType = "vocab" | "verb" | "dict" | "grammar" | "text" | "quiz";
export type SearchHitView = "vocab" | "verbs" | "dict" | "grammar" | "texts" | "quiz";

export interface SearchHit {
  type: SearchHitType;
  title: string;
  subtitle: string;
  view: SearchHitView;
  /** متادیتای اختیاری مقصد برای پرش عمیق (`CrossBookJump`) — سازگار عقب‌رو */
  targetWord?: string;
  lesson?: number;
  lessonLabel?: string;
  refId?: string;
  refKind?: "reading" | "conversation";
}

export interface BookSearchResult {
  id: BookId;
  title: string;
  emoji: string;
  gradeLabel: string;
  hits: SearchHit[];
}

export const TYPE_ICON: Record<SearchHitType, ComponentType<{ size?: number; className?: string }>> = {
  vocab: BookOpen,
  verb: Repeat,
  dict: Library,
  grammar: GraduationCap,
  text: FileText,
  quiz: ClipboardList,
};

export const TYPE_LABEL: Record<SearchHitType, string> = {
  vocab: "واژه",
  verb: "فعل",
  dict: "دیکشنری",
  grammar: "گرامر",
  text: "متن و مکالمه",
  quiz: "تست",
};

export type TutorTab = "chat" | "teacher" | "story" | "persona" | "errors";

export const TUTOR_TABS: readonly TutorTab[] = ["chat", "teacher", "story", "persona", "errors"];
export const MAX_CHAT_HISTORY = 20;
export const MAX_PERSONA_HISTORY = 20;
export const MAX_TEACHER_ARCHIVE = 6;
export const MAX_STORY_ARCHIVE = 6;

export interface StoredChatMsg {
  role: "user" | "assistant";
  content: string;
  failed?: boolean;
}

export interface StoredTeacherEntry {
  id: string;
  topic: string;
  words: string[];
  level: "A2" | "B1";
  reply: string;
  cached?: boolean;
  fallback?: boolean;
  createdAt: number;
}

export interface StoredStoryEntry {
  id: string;
  lesson: number;
  words: string[];
  story: string;
  question: string;
  options: string[];
  answer: number;
  cached?: boolean;
  fallback?: boolean;
  createdAt: number;
}

export interface StoredErrorAnalysis {
  pattern: string;
  summary: string;
  tip: string;
  drill: Array<{ text: string; options: string[]; answer: number; explain: string }>;
  cached?: boolean;
  fallback?: boolean;
  updatedAt: number;
}

import type { ClassRole } from "./class-store";

export interface ClassroomInfo {
  code: string;
  name: string;
  teacherName: string;
  book?: string | null;
  createdAt: string;
}

export interface ClassMember {
  studentKey: string;
  displayName: string;
  joinedAt: string;
  lastActiveAt: string;
  attempts7d: number;
  avgScore7d: number | null;
  assignmentsDone: number;
}

export interface ClassAssignment {
  id: string;
  title: string;
  kind: "review" | "quiz";
  lesson?: number | null;
  questionCount?: number | null;
  dueAt?: string | null;
  createdAt: string;
  doneCount: number;
  done: boolean;
  myScore?: number | null;
  avgScore?: number | null;
}

export interface ClassNotification {
  id: string;
  text: string;
  createdAt: string;
  read: boolean;
}

export interface ClassProblem {
  liveWrong: { content: string; count: number }[];
  weekSummary: { attempts: number; avgPercent: number | null; activeMembers: number };
}

export interface LiveInfo {
  id: string;
  status: string;
  currentIndex: number;
  questionCount: number;
}

export interface ClassState {
  classroom: ClassroomInfo;
  role: ClassRole;
  members?: ClassMember[];
  assignments: ClassAssignment[];
  notifications: ClassNotification[];
  unreadCount: number;
  problem?: ClassProblem;
  live?: LiveInfo | null;
}

export interface LiveQuestion {
  text: string;
  options: string[];
}

export interface LiveAnswered {
  index: number;
  choice: number;
  correct: boolean;
}

export interface StudentLivePayload {
  live: LiveInfo | null;
  question?: LiveQuestion | null;
  answered?: LiveAnswered | null;
  me?: { displayName: string } | null;
  stateHash?: string;
  unchanged?: boolean;
}

export interface LiveLeaderRow {
  displayName: string;
  correct: number;
  answered: number;
  totalMs: number;
}

export interface TeacherLivePayload {
  live: LiveInfo | null;
  question?: (LiveQuestion & { answer: number }) | null;
  answeredCount: number;
  leaderboard: LiveLeaderRow[];
  stateHash?: string;
  unchanged?: boolean;
}

export type ClassConnStatus = "ok" | "reconnecting" | "offline";


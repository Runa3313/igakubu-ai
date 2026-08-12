// ── 共通カラー定数 ──────────────────────────
export const C = {
  orange: "#F58220",
  gold: "#a68d60",
  goldDark: "#8f7950",
  red: "#EF413D",
  text: "#333333",
  sub: "#494949",
  muted: "#666666",
  light: "#999999",
  bg: "#ffffff",
  bgGray: "#f5f5f5",
  bgCard: "#fafafa",
  bgOrange: "#FFF8F0",
  border: "#e8e8e8",
} as const;

// ── GD用 ────────────────────────────────────
export type Character = {
  id: string;
  name: string;
  personality: string;
  emoji: string;
  color: string;
};

export type CharacterSettings = {
  characterId: string;
  smartness: number;
  stance: "賛成" | "反対" | "中立";
  quirks: string[];
};

export type Theme = {
  id: string;
  title: string;
  category: "医療" | "社会" | "倫理" | "政策";
  description: string;
  points: string[];
  duration: number;
  turns: number;
};

// ── 個別面接用 ──────────────────────────────
export type University = {
  id: string;
  name: string;
  type: "私立" | "国公立";
  format: string;
  duration: number;
  turns: number;
  adpoli: string;
  emphasis: string;
  commonQuestions: string[];
  closingQuestion: string;
};

// ── 共通 ────────────────────────────────────
export type PracticeMode = "time" | "turns";

export type Feedback = {
  score: number;
  good_points: string[];
  improve_points: string[];
  better_answer: string;
  adpoli_match: number;
  _question?: string;
  _answer?: string;
};
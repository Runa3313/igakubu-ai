import type { Character, CharacterSettings } from "@/types";

export type Scores = {
  listening: number;
  logic: number;
  empathy: number;
  redirect: number;
  timing: number;
  specificity: number;
};

export type ParsedTurn = {
  speaker: string;
  characterId: string;
  emoji: string;
  color: string;
  stance: string;
  message: string;
  innerVoice: string;
};

/** "KEY: value" 形式の行から値を取り出す。無ければ空文字 */
export function getField(text: string, key: string): string {
  const m = text.match(new RegExp(`^\\s*${key}:[ \\t]*(.*)$`, "m"));
  return m?.[1]?.trim() ?? "";
}

export const noneToEmpty = (v: string) => (v === "NONE" ? "" : v);

/** 0〜100に丸める。数字でなければfallback（0は有効な点数として扱る） */
export function clampScore(raw: string | undefined, fallback = 50): number {
  const n = parseInt(raw ?? "", 10);
  if (Number.isNaN(n)) return fallback;
  return Math.min(100, Math.max(0, n));
}

export function parseTurns(
  text: string,
  characters: Character[],
  settings: CharacterSettings[],
): ParsedTurn[] {
  return [1, 2, 3].flatMap((n) => {
    const speaker = getField(text, `TURN_${n}_SPEAKER`);
    const message = getField(text, `TURN_${n}_MESSAGE`);
    const innerVoice = getField(text, `TURN_${n}_INNER_VOICE`);
    if (!speaker || speaker === "NONE" || !message || message === "NONE") return [];
    const character = characters.find((c) => c.name === speaker);
    const s = settings.find((s) => s.characterId === character?.id);
    return [{
      speaker,
      characterId: character?.id ?? "serious",
      emoji: character?.emoji ?? "🎓",
      color: character?.color ?? "blue",
      stance: s?.stance ?? "中立",
      message,
      innerVoice: noneToEmpty(innerVoice),
    }];
  });
}

export function parseScores(text: string, prev?: Partial<Scores>): Scores {
  return {
    listening: clampScore(getField(text, "SCORE_LISTENING"), prev?.listening ?? 50),
    logic: clampScore(getField(text, "SCORE_LOGIC"), prev?.logic ?? 50),
    empathy: clampScore(getField(text, "SCORE_EMPATHY"), prev?.empathy ?? 50),
    redirect: clampScore(getField(text, "SCORE_REDIRECT"), prev?.redirect ?? 50),
    timing: clampScore(getField(text, "SCORE_TIMING"), prev?.timing ?? 50),
    specificity: clampScore(getField(text, "SCORE_SPECIFICITY"), prev?.specificity ?? 50),
  };
}

/** 文章やコードブロックに包まれたJSONを取り出す。失敗したらnull */
export function extractJson<T = unknown>(raw: string): T | null {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(raw.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}

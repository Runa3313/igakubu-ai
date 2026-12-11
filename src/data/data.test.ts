import { describe, it, expect } from "vitest";
import { universities } from "./universities";
import { themes } from "./themes";
import { characters, defaultSettings } from "./characters";

const hasAsciiLetters = (s: string) => /[A-Za-z]/.test(s);

describe("universities", () => {
  it("idが重複しない", () => { const ids = universities.map((u) => u.id); expect(new Set(ids).size).toBe(ids.length); });
  it.each(universities.map((u) => [u.name, u] as const))("%s: 面接時間と質問数が正しい", (_n, u) => { expect(u.duration).toBeGreaterThan(0); expect(u.turns).toBeGreaterThan(0); expect(u.commonQuestions.length).toBeGreaterThanOrEqual(u.turns - 1); });
  it.each(universities.map((u) => [u.name, u] as const))("%s: 質問文が自然（誤字・英字混入なし）", (_n, u) => { expect(u.closingQuestion.endsWith("？")).toBe(true); expect(hasAsciiLetters(u.closingQuestion)).toBe(false); for (const q of u.commonQuestions) expect(hasAsciiLetters(q)).toBe(false); });
});

describe("themes", () => {
  it("idが重複しない", () => { const ids = themes.map((t) => t.id); expect(new Set(ids).size).toBe(ids.length); });
  it.each(themes.map((t) => [t.title, t] as const))("%s: 必須項目が揃っている", (_n, t) => { expect(t.points.length).toBeGreaterThan(0); expect(t.duration).toBeGreaterThan(0); expect(t.turns).toBeGreaterThan(0); });
});

describe("characters", () => {
  it("全キャラにデフォルト設定があり、賢さは1〜5", () => { for (const c of characters) { const s = defaultSettings.find((s) => s.characterId === c.id); expect(s, `${c.name} の設定がありません`).toBeDefined(); expect(s!.smartness).toBeGreaterThanOrEqual(1); expect(s!.smartness).toBeLessThanOrEqual(5); } });
});

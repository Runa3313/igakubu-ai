import { describe, it, expect } from "vitest";
import { getField, clampScore, noneToEmpty, parseTurns, parseScores, extractJson } from "./parse";
import { characters, defaultSettings } from "@/data/characters";

describe("getField", () => {
  const text = "TURN_1_SPEAKER: 田中くん\nSCORE_LOGIC:  72 \nINNER:\nUSER_TURN: YES";
  it("値を取り出し、前後の空白を除く", () => { expect(getField(text, "TURN_1_SPEAKER")).toBe("田中くん"); expect(getField(text, "SCORE_LOGIC")).toBe("72"); });
  it("キーが無ければ空文字", () => { expect(getField(text, "SCORE_TIMING")).toBe(""); });
  it("値が空のとき、次の行を飲み込まない", () => { expect(getField(text, "INNER")).toBe(""); });
});

describe("clampScore", () => {
  it("100超は100、負数は0に丸める", () => { expect(clampScore("150")).toBe(100); expect(clampScore("-5")).toBe(0); });
  it("0は有効な点数として扱う", () => { expect(clampScore("0", 50)).toBe(0); });
  it("数字でなければfallback", () => { expect(clampScore("abc", 42)).toBe(42); expect(clampScore(undefined)).toBe(50); });
});

describe("noneToEmpty", () => {
  it("NONEだけ空文字にする", () => { expect(noneToEmpty("NONE")).toBe(""); expect(noneToEmpty("良い点")).toBe("良い点"); });
});

describe("parseTurns", () => {
  const text = ["TURN_1_SPEAKER: 佐藤さん","TURN_1_MESSAGE: 結論から言うと賛成です。","TURN_1_INNER_VOICE: 決まりでしょ","TURN_2_SPEAKER: 田中くん","TURN_2_MESSAGE: データを見ましょう。","TURN_2_INNER_VOICE: NONE","TURN_3_SPEAKER: NONE","TURN_3_MESSAGE: NONE","TURN_3_INNER_VOICE: NONE"].join("\n");
  it("NONEのターンを除き、発言順に返す", () => { expect(parseTurns(text, characters, defaultSettings).map((t) => t.speaker)).toEqual(["佐藤さん", "田中くん"]); });
  it("キャラ情報とスタンスを設定から引く", () => { const [t] = parseTurns(text, characters, defaultSettings); expect(t.characterId).toBe("assertive"); expect(t.emoji).toBe("💪"); expect(t.stance).toBe("賛成"); });
  it("innerVoiceのNONEは空文字になる", () => { expect(parseTurns(text, characters, defaultSettings)[1].innerVoice).toBe(""); });
  it("未知の話者はデフォルトキャラにフォールバック", () => { expect(parseTurns("TURN_1_SPEAKER: 誰か\nTURN_1_MESSAGE: こんにちは", characters, defaultSettings)[0].characterId).toBe("serious"); });
  it("形式が崩れた応答でも例外を投げず空配列", () => { expect(parseTurns("意味のない文章", characters, defaultSettings)).toEqual([]); });
});

describe("parseScores", () => {
  it("範囲外は丸め、欠けた項目は直前の値を引き継ぐ", () => { const s = parseScores("SCORE_LISTENING: 62\nSCORE_LOGIC: 150", { empathy: 70 }); expect(s.listening).toBe(62); expect(s.logic).toBe(100); expect(s.empathy).toBe(70); expect(s.timing).toBe(50); });
});

describe("extractJson", () => {
  it("説明文やコードブロックに包まれたJSONを取り出す", () => { expect(extractJson<{ score: number }>("採点結果です\n```json\n{\"score\": 80}\n```")).toEqual({ score: 80 }); });
  it("壊れたJSONや、JSONが無い文字列はnull", () => { expect(extractJson("{score: 80")).toBeNull(); expect(extractJson("JSONなし")).toBeNull(); });
});

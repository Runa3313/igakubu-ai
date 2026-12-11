import { describe, it, expect, vi, beforeEach } from "vitest";
import type { NextRequest } from "next/server";

const { create } = vi.hoisted(() => ({ create: vi.fn() }));
vi.mock("@anthropic-ai/sdk", () => ({ default: class { messages = { create }; } }));

import { POST } from "./route";

const post = (body: unknown) => POST(new Request("http://localhost/api/gd", { method: "POST", body: JSON.stringify(body) }) as unknown as NextRequest);
const reply = (text: string) => ({ content: [{ type: "text", text }] });
const GOOD = ["TURN_1_SPEAKER: 田中くん","TURN_1_MESSAGE: データを見ると必要な改革です。","TURN_1_INNER_VOICE: 数字は強い","TURN_2_SPEAKER: NONE","TURN_2_MESSAGE: NONE","TURN_2_INNER_VOICE: NONE","TURN_3_SPEAKER: NONE","TURN_3_MESSAGE: NONE","TURN_3_INNER_VOICE: NONE","USER_TURN: YES","NEXT_PROMPT: あなたはどう思いますか？","SCORE_LISTENING: 62","SCORE_LOGIC: 150","FEEDBACK_GOOD: NONE","FEEDBACK_IMPROVE: 根拠を足すとさらに良いです。"].join("\n");

beforeEach(() => create.mockReset());

describe("POST /api/gd", () => {
  it("存在しないテーマは400", async () => { const res = await post({ themeId: "999", messages: [] }); expect(res.status).toBe(400); expect(create).not.toHaveBeenCalled(); });
  it("モデルの返答をturns・scores・feedbackに構造化して返す", async () => { create.mockResolvedValue(reply(GOOD)); const data = await (await post({ themeId: "1", messages: [], scores: { empathy: 70 } })).json(); expect(data.turns).toHaveLength(1); expect(data.turns[0].speaker).toBe("田中くん"); expect(data.userTurn).toBe(true); expect(data.nextPrompt).toBe("あなたはどう思いますか？"); expect(data.scores.listening).toBe(62); expect(data.scores.logic).toBe(100); expect(data.scores.empathy).toBe(70); expect(data.feedback.good).toBe(""); expect(data.feedback.improve).toContain("根拠"); });
  it("形式が崩れた返答でも落ちず、スコアは前回値のまま", async () => { create.mockResolvedValue(reply("すみません、うまく答えられません")); const res = await post({ themeId: "1", messages: [], scores: { logic: 55 } }); const data = await res.json(); expect(res.status).toBe(200); expect(data.turns).toEqual([]); expect(data.scores.logic).toBe(55); });
  it("時間制で残り2分未満のとき、まとめを促す指示がプロンプトに入る", async () => { create.mockResolvedValue(reply(GOOD)); await post({ themeId: "1", messages: [], mode: "time", secondsLeft: 60 }); expect(create.mock.calls[0][0].system).toContain("必ずUSER_TURN: YESにしてまとめを促す"); create.mockClear(); await post({ themeId: "1", messages: [], mode: "time", secondsLeft: 600 }); expect(create.mock.calls[0][0].system).not.toContain("必ずUSER_TURN: YESにしてまとめを促す"); });
});

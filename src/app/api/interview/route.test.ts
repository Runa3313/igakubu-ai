import { describe, it, expect, vi, beforeEach } from "vitest";
import type { NextRequest } from "next/server";

const { create } = vi.hoisted(() => ({ create: vi.fn() }));
vi.mock("@anthropic-ai/sdk", () => ({ default: class { messages = { create }; } }));

import { POST } from "./route";

const post = (body: unknown) => POST(new Request("http://localhost/api/interview", { method: "POST", body: JSON.stringify(body) }) as unknown as NextRequest);
const reply = (text: string) => ({ content: [{ type: "text", text }] });
const FB = '{"score":72,"good_points":["具体的"],"improve_points":["根拠"],"better_answer":"例","adpoli_match":65}';
const history = [{ role: "interviewer", content: "医師を志したきっかけは？" }, { role: "student", content: "祖母の介護です。" }];

beforeEach(() => create.mockReset());

describe("POST /api/interview", () => {
  it("存在しない大学は400", async () => { const res = await post({ univId: "nope", messages: [], studentText: "a", turnCount: 0 }); expect(res.status).toBe(400); });
  it("次の質問と構造化フィードバックを返し、採点対象の質問は面接官の発言になる", async () => { create.mockResolvedValueOnce(reply("具体的にどんな場面でしたか？")).mockResolvedValueOnce(reply(FB)); const data = await (await post({ univId: "keio", messages: history, studentText: "祖母の介護です。", turnCount: 1, mode: "turns" })).json(); expect(data.nextQuestion).toBe("具体的にどんな場面でしたか？"); expect(data.feedback.score).toBe(72); expect(data.feedback._question).toBe("医師を志したきっかけは？"); expect(data.feedback._answer).toBe("祖母の介護です。"); });
  it("面接官AIに渡す会話で、生徒の回答が二重にならない", async () => { create.mockResolvedValueOnce(reply("次の質問")).mockResolvedValueOnce(reply(FB)); await post({ univId: "keio", messages: history, studentText: "祖母の介護です。", turnCount: 1, mode: "turns" }); const sent = create.mock.calls[0][0].messages as { content: string }[]; expect(sent.filter((m) => m.content === "祖母の介護です。")).toHaveLength(1); });
  it("往復制では規定回数で、時間制では残り2分未満で終了フラグが立つ", async () => { create.mockResolvedValue(reply(FB)); let data = await (await post({ univId: "nihon", messages: history, studentText: "a", turnCount: 5, mode: "turns" })).json(); expect(data.isLastTurn).toBe(true); data = await (await post({ univId: "nihon", messages: history, studentText: "a", turnCount: 1, mode: "turns" })).json(); expect(data.isLastTurn).toBe(false); data = await (await post({ univId: "nihon", messages: history, studentText: "a", turnCount: 1, mode: "time", secondsLeft: 60 })).json(); expect(data.isLastTurn).toBe(true); });
  it("フィードバックがJSONでなければfeedbackはnull", async () => { create.mockResolvedValueOnce(reply("次の質問")).mockResolvedValueOnce(reply("採点できませんでした")); const data = await (await post({ univId: "keio", messages: history, studentText: "a", turnCount: 1, mode: "turns" })).json(); expect(data.feedback).toBeNull(); });
  it("API呼び出しが失敗したら500を返す", async () => { create.mockResolvedValueOnce(reply("次の質問")).mockRejectedValueOnce(new Error("rate limited")); const res = await post({ univId: "keio", messages: history, studentText: "a", turnCount: 1, mode: "turns" }); expect(res.status).toBe(500); });
});

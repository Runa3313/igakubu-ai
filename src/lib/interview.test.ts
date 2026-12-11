import { describe, it, expect } from "vitest";
import { lastInterviewerQuestion, prepareInterviewTurn, type ChatMsg } from "./interview";

const history: ChatMsg[] = [
  { role: "interviewer", content: "志望理由は？" },
  { role: "student", content: "患者さんに寄り添いたいからです。" },
  { role: "interviewer", content: "具体的には？" },
];

describe("lastInterviewerQuestion", () => {
  it("直近の面接官の発言を返す", () => { expect(lastInterviewerQuestion(history)).toBe("具体的には？"); });
  it("履歴が空なら空文字", () => { expect(lastInterviewerQuestion([])).toBe(""); });
});

describe("prepareInterviewTurn", () => {
  it("面接官はassistant、生徒はuserに変換し、今回の回答を末尾に足す", () => { const { anthropicMessages } = prepareInterviewTurn(history, "祖母の介護経験です。"); expect(anthropicMessages.map((m) => m.role)).toEqual(["assistant", "user", "assistant", "user"]); expect(anthropicMessages.at(-1)?.content).toBe("祖母の介護経験です。"); });
  it("回答が履歴に含まれていても、質問を取り違えず二重にもならない", () => { const withAnswer: ChatMsg[] = [...history, { role: "student", content: "祖母の介護経験です。" }]; const { lastQuestion, anthropicMessages } = prepareInterviewTurn(withAnswer, "祖母の介護経験です。"); expect(lastQuestion).toBe("具体的には？"); expect(anthropicMessages.filter((m) => m.content === "祖母の介護経験です。")).toHaveLength(1); });
});

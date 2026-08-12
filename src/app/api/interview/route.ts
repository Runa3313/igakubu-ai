import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { universities } from "@/data/universities";

const client = new Anthropic();

export async function POST(req: NextRequest) {
  const { univId, messages, studentText, turnCount, mode, secondsLeft } = await req.json();

  const univ = universities.find(u => u.id === univId);
  if (!univ) return NextResponse.json({ error: "University not found" }, { status: 400 });

  const newTurn = turnCount + 1;
  const isLastTurn = mode === "turns" && newTurn >= univ.turns;
  const nearEnd = mode === "time" && (secondsLeft ?? 0) < 120;
  const timeInfo = mode === "time" ? `残り時間: ${Math.floor((secondsLeft ?? 0) / 60)}分${(secondsLeft ?? 0) % 60}秒` : "";

  const interviewerSys = `あなたは${univ.name}医学部の面接官です。
【大学情報】
- アドミッションポリシー: ${univ.adpoli}
- 重視ポイント: ${univ.emphasis}
- 面接形式: ${univ.format}（${univ.duration}分）
【よく聞かれる質問リスト】
${univ.commonQuestions.map((q, i) => `${i + 1}. ${q}`).join("\n")}
【厳守ルール】
- 今まで${newTurn}問答えてもらいました。${mode === "turns" ? `残り${univ.turns - newTurn}ターンです。` : timeInfo}
- 学生の回答にツッコミどころがあれば深掘りしてください。
- ${isLastTurn || nearEnd ? `これが最後の質問です。必ず「${univ.closingQuestion}」と聞いてください。` : ""}
- 出力は面接官の質問文のみ（1〜2文）。終了の挨拶は最後のターン以外絶対禁止。`;

  const feedbackSys = `あなたは医学部面接の専門コーチです。
【大学情報】
- 大学名: ${univ.name}
- アドミッションポリシー: ${univ.adpoli}
- 重視ポイント: ${univ.emphasis}
以下のJSON形式のみで返してください:
{"score":0〜100,"good_points":["良かった点1〜2つ"],"improve_points":["改善点1〜2つ"],"better_answer":"より良い回答例2〜3文","adpoli_match":0〜100}`;

  const lastQuestion = messages[messages.length - 1]?.content || "";
  const interviewerMessages = messages.map((m: { role: string; content: string }) => ({
    role: m.role === "interviewer" ? "assistant" as const : "user" as const,
    content: m.content,
  }));
  interviewerMessages.push({ role: "user", content: studentText });

  try {
    const [interviewerRes, feedbackRes] = await Promise.all([
      client.messages.create({ model: "claude-sonnet-4-6", max_tokens: 300, system: interviewerSys, messages: interviewerMessages }),
      client.messages.create({ model: "claude-sonnet-4-6", max_tokens: 800, system: feedbackSys, messages: [{ role: "user", content: `質問：${lastQuestion}\n\n学生の回答：${studentText}` }] }),
    ]);

    const nextQ = interviewerRes.content[0].type === "text" ? interviewerRes.content[0].text : "";
    const rawFb = feedbackRes.content[0].type === "text" ? feedbackRes.content[0].text : "";

    let parsedFb = null;
    try {
      const start = rawFb.indexOf("{"); const end = rawFb.lastIndexOf("}");
      if (start !== -1 && end !== -1) parsedFb = JSON.parse(rawFb.slice(start, end + 1));
    } catch { parsedFb = null; }

    if (parsedFb) { parsedFb._question = lastQuestion; parsedFb._answer = studentText; }

    return NextResponse.json({ nextQuestion: nextQ, feedback: parsedFb, isLastTurn: isLastTurn || nearEnd });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
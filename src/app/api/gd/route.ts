import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { characters } from "@/data/characters";
import { themes } from "@/data/themes";
import { CharacterSettings } from "@/types";
import { getField, noneToEmpty, parseScores, parseTurns } from "@/lib/parse";

const client = new Anthropic();

export async function POST(req: NextRequest) {
  const { themeId, messages, userMessage, scores, characterSettings, mode, secondsLeft } = await req.json();

  const theme = themes.find((t) => t.id === themeId);
  if (!theme) return NextResponse.json({ error: "Theme not found" }, { status: 400 });

  const settings: CharacterSettings[] = characterSettings ?? [];
  const nearEnd = mode === "time" && (secondsLeft ?? 0) < 120;
  const timeInfo = mode === "time" ? `残り${Math.floor((secondsLeft ?? 0) / 60)}分${(secondsLeft ?? 0) % 60}秒` : "";

  const characterList = characters.map((c) => {
    const s = settings.find((s) => s.characterId === c.id);
    return `・${c.name}（${c.emoji}）: ${c.personality} 賢さ${"★".repeat(s?.smartness ?? 3)} スタンス:${s?.stance ?? "中立"} 癖:${s?.quirks?.join("・") ?? "なし"}`;
  }).join("\n");

  const systemPrompt = `あなたはグループディスカッション練習のシミュレーターです。

## テーマ: 「${theme.title}」
${theme.description}
議論のポイント: ${theme.points.join("・")}

## キャラクター
${characterList}

## 返答フォーマット
TURN_1_SPEAKER: [名前]
TURN_1_MESSAGE: [発言2〜3文]
TURN_1_INNER_VOICE: [本音1文]
TURN_2_SPEAKER: [名前 or NONE]
TURN_2_MESSAGE: [発言 or NONE]
TURN_2_INNER_VOICE: [本音 or NONE]
TURN_3_SPEAKER: [名前 or NONE]
TURN_3_MESSAGE: [発言 or NONE]
TURN_3_INNER_VOICE: [本音 or NONE]
USER_TURN: [YES or NO]
NEXT_PROMPT: [問いかけ or NONE]
SCORE_LISTENING: [0-100]
SCORE_LOGIC: [0-100]
SCORE_EMPATHY: [0-100]
SCORE_REDIRECT: [0-100]
SCORE_TIMING: [0-100]
SCORE_SPECIFICITY: [0-100]
FEEDBACK_GOOD: [良かった点 or NONE]
FEEDBACK_IMPROVE: [改善提案 or NONE]
FEEDBACK_TIP: [ヒント or NONE]

## ルール
- 最初は田中くんから発言しUSER_TURN: YES
- ${nearEnd ? "残り時間が少ないため必ずUSER_TURN: YESにしてまとめを促す" : "2〜3ターンに1回USER_TURN: YES"}
- ${timeInfo}
- ユーザー発言なし時はスコアを現在値のまま返す
- 日本語で返答`;

  const formattedMessages = messages.map((m: { role: string; content: string }) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));
  if (userMessage) formattedMessages.push({ role: "user", content: userMessage });

  const response = await client.messages.create({
    model: "claude-opus-4-5",
    max_tokens: 1800,
    system: systemPrompt,
    messages: formattedMessages.length > 0 ? formattedMessages : [{ role: "user", content: "GDを始めてください。田中くんから発言してください。" }],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";
  const userTurn = getField(text, "USER_TURN") === "YES";

  return NextResponse.json({
    turns: parseTurns(text, characters, settings),
    userTurn,
    nextPrompt: userTurn ? noneToEmpty(getField(text, "NEXT_PROMPT")) : "",
    scores: parseScores(text, scores),
    feedback: {
      good: noneToEmpty(getField(text, "FEEDBACK_GOOD")),
      improve: noneToEmpty(getField(text, "FEEDBACK_IMPROVE")),
      tip: noneToEmpty(getField(text, "FEEDBACK_TIP")),
    },
    rawMessages: [...formattedMessages, { role: "assistant", content: text }],
  });
}
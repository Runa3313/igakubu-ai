import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { characters } from "@/data/characters";
import { themes } from "@/data/themes";
import { CharacterSettings } from "@/types";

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
  const get = (key: string) => text.match(new RegExp(`${key}:\\s*(.+)`))?.[1]?.trim() ?? "";

  const turns = [1,2,3].map((n) => {
    const speaker = get(`TURN_${n}_SPEAKER`);
    const message = get(`TURN_${n}_MESSAGE`);
    const innerVoice = get(`TURN_${n}_INNER_VOICE`);
    if (!speaker || speaker === "NONE" || !message || message === "NONE") return null;
    const character = characters.find((c) => c.name === speaker);
    const s = settings.find((s) => s.characterId === character?.id);
    return { speaker, characterId: character?.id ?? "serious", emoji: character?.emoji ?? "🎓", color: character?.color ?? "blue", stance: s?.stance ?? "中立", message, innerVoice: innerVoice === "NONE" ? "" : innerVoice };
  }).filter(Boolean);

  return NextResponse.json({
    turns,
    userTurn: get("USER_TURN") === "YES",
    nextPrompt: get("USER_TURN") === "YES" ? get("NEXT_PROMPT") : "",
    scores: {
      listening:   Math.min(100, Math.max(0, parseInt(get("SCORE_LISTENING"))   || scores?.listening   || 50)),
      logic:       Math.min(100, Math.max(0, parseInt(get("SCORE_LOGIC"))       || scores?.logic       || 50)),
      empathy:     Math.min(100, Math.max(0, parseInt(get("SCORE_EMPATHY"))     || scores?.empathy     || 50)),
      redirect:    Math.min(100, Math.max(0, parseInt(get("SCORE_REDIRECT"))    || scores?.redirect    || 50)),
      timing:      Math.min(100, Math.max(0, parseInt(get("SCORE_TIMING"))      || scores?.timing      || 50)),
      specificity: Math.min(100, Math.max(0, parseInt(get("SCORE_SPECIFICITY")) || scores?.specificity || 50)),
    },
    feedback: {
      good:    get("FEEDBACK_GOOD")    === "NONE" ? "" : get("FEEDBACK_GOOD"),
      improve: get("FEEDBACK_IMPROVE") === "NONE" ? "" : get("FEEDBACK_IMPROVE"),
      tip:     get("FEEDBACK_TIP")     === "NONE" ? "" : get("FEEDBACK_TIP"),
    },
    rawMessages: [...formattedMessages, { role: "assistant", content: text }],
  });
}
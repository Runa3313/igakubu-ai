export type ChatMsg = { role: "interviewer" | "student"; content: string };

export function lastInterviewerQuestion(history: ChatMsg[]): string {
  for (let i = history.length - 1; i >= 0; i--) {
    if (history[i].role === "interviewer") return history[i].content;
  }
  return "";
}

/** 直前の質問と、Claude APIに渡すmessagesを作る。
 *  クライアントが今回の回答を履歴に含めて送ってきても、二重にならないようにする */
export function prepareInterviewTurn(messages: ChatMsg[], studentText: string) {
  const history = messages.at(-1)?.role === "student" ? messages.slice(0, -1) : messages;
  return {
    lastQuestion: lastInterviewerQuestion(history),
    anthropicMessages: [
      ...history.map((m) => ({
        role: m.role === "interviewer" ? ("assistant" as const) : ("user" as const),
        content: m.content,
      })),
      { role: "user" as const, content: studentText },
    ],
  };
}

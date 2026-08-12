"use client";

import { use, useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { universities } from "@/data/universities";
import { C, PracticeMode, Feedback } from "@/types";

type Message = { role: "interviewer" | "student"; content: string };

function TimerDisplay({ secondsLeft, totalSeconds }: { secondsLeft: number; totalSeconds: number }) {
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const pct = secondsLeft / totalSeconds;
  const cls = pct > 0.5 ? "timer-green" : pct > 0.25 ? "timer-orange" : "timer-red";
  const barColor = pct > 0.5 ? "#22C55E" : pct > 0.25 ? C.orange : C.red;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
      <span className={cls} style={{ fontFamily: "monospace", fontSize: 20, fontWeight: 900, lineHeight: 1 }}>
        {mins}:{String(secs).padStart(2, "0")}
      </span>
      <div className="score-bar-track" style={{ width: 56 }}>
        <div className="score-bar-fill" style={{ width: `${pct * 100}%`, background: barColor }} />
      </div>
      <span style={{ fontSize: 9, color: C.muted }}>残り時間</span>
    </div>
  );
}

function ScoreCircle({ avgScore, onClick }: { avgScore: number; onClick: () => void }) {
  const color = avgScore >= 75 ? "#22C55E" : avgScore >= 55 ? C.orange : C.red;
  return (
    <button onClick={onClick}
      style={{ width: 64, height: 64, borderRadius: "50%", background: C.orange, border: "none", color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 4px 12px rgba(245,130,32,0.4)", flexShrink: 0, transition: "transform 0.15s" }}
      onMouseEnter={e => e.currentTarget.style.transform = "scale(1.05)"}
      onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}>
      <span style={{ fontSize: 20, fontWeight: 900, lineHeight: 1 }}>{avgScore}</span>
      <span style={{ fontSize: 9, opacity: 0.9, lineHeight: 1.4 }}>総合スコア</span>
    </button>
  );
}

function ScoreModal({ feedback, allFeedbacks, univ, onClose }: {
  feedback: Feedback | null; allFeedbacks: Feedback[]; univ: (typeof universities)[0] | undefined; onClose: () => void;
}) {
  const avgScore = allFeedbacks.length > 0 ? Math.round(allFeedbacks.reduce((s, f) => s + (f.score || 0), 0) / allFeedbacks.length) : 0;
  const avgAdpoli = allFeedbacks.length > 0 ? Math.round(allFeedbacks.reduce((s, f) => s + (f.adpoli_match || 0), 0) / allFeedbacks.length) : 0;
  const scoreColor = (s: number) => s >= 75 ? "#22C55E" : s >= 55 ? C.orange : C.red;
  return (
    <div className="modal-sheet" onClick={onClose}>
      <div style={{ background: C.bg, borderRadius: "24px 24px 0 0", width: "100%", maxHeight: "80vh", overflowY: "auto", paddingBottom: 32 }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "center", padding: "12px 0 8px" }}>
          <div style={{ width: 40, height: 4, background: C.border, borderRadius: 2 }} />
        </div>
        <div style={{ padding: "0 20px" }}>
          {allFeedbacks.length > 0 && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
              <div style={{ padding: 14, background: C.bgOrange, border: `1px solid #FDDBB4`, borderRadius: 12, textAlign: "center" }}>
                <div style={{ fontSize: 28, fontWeight: 700, color: scoreColor(avgScore), fontFamily: "monospace" }}>{avgScore}</div>
                <div style={{ fontSize: 11, color: C.muted }}>平均スコア</div>
              </div>
              <div style={{ padding: 14, background: "#FAF7F0", border: "1px solid #E8D9B8", borderRadius: 12, textAlign: "center" }}>
                <div style={{ fontSize: 28, fontWeight: 700, color: scoreColor(avgAdpoli), fontFamily: "monospace" }}>{avgAdpoli}</div>
                <div style={{ fontSize: 11, color: C.muted }}>アドポリ適合</div>
              </div>
            </div>
          )}
          {feedback && (
            <div style={{ marginBottom: 16 }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>最新フィードバック</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
                <div style={{ padding: 10, background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 10, textAlign: "center" }}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: scoreColor(feedback.score), fontFamily: "monospace" }}>{feedback.score}</div>
                  <div style={{ fontSize: 10, color: C.muted }}>回答スコア</div>
                </div>
                <div style={{ padding: 10, background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 10, textAlign: "center" }}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: scoreColor(feedback.adpoli_match), fontFamily: "monospace" }}>{feedback.adpoli_match}</div>
                  <div style={{ fontSize: 10, color: C.muted }}>アドポリ適合</div>
                </div>
              </div>
              {feedback.good_points?.length > 0 && (
                <div style={{ borderRadius: 10, overflow: "hidden", border: "1px solid rgba(5,150,105,.2)", marginBottom: 8 }}>
                  <div style={{ padding: "7px 12px", background: "rgba(5,150,105,.08)", color: "#059669", fontWeight: 700, fontSize: 12 }}>✅ 良かった点</div>
                  <div style={{ padding: "10px 12px" }}>{feedback.good_points.map((p, i) => <div key={i} style={{ fontSize: 12, color: C.sub, lineHeight: 1.6 }}>👍 {p}</div>)}</div>
                </div>
              )}
              {feedback.improve_points?.length > 0 && (
                <div style={{ borderRadius: 10, overflow: "hidden", border: `1px solid rgba(239,65,61,.2)`, marginBottom: 8 }}>
                  <div style={{ padding: "7px 12px", background: "rgba(239,65,61,.07)", color: C.red, fontWeight: 700, fontSize: 12 }}>⚠️ 改善点</div>
                  <div style={{ padding: "10px 12px" }}>{feedback.improve_points.map((p, i) => <div key={i} style={{ fontSize: 12, color: C.sub, lineHeight: 1.6 }}>🔺 {p}</div>)}</div>
                </div>
              )}
              {feedback.better_answer && (
                <div style={{ borderRadius: 10, overflow: "hidden", border: `1px solid rgba(166,141,96,.2)` }}>
                  <div style={{ padding: "7px 12px", background: "rgba(166,141,96,.07)", color: C.gold, fontWeight: 700, fontSize: 12 }}>✨ より良い回答例</div>
                  <div style={{ padding: "10px 12px", fontSize: 12, color: C.sub, lineHeight: 1.75 }}>{feedback.better_answer}</div>
                </div>
              )}
            </div>
          )}
          {univ && (
            <div style={{ padding: 14, background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.orange, marginBottom: 4 }}>⭐ 重視ポイント</div>
              <div style={{ fontSize: 12, color: C.sub, marginBottom: 10, lineHeight: 1.6 }}>{univ.emphasis}</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.gold, marginBottom: 4 }}>📄 アドポリ</div>
              <div style={{ fontSize: 11, color: C.muted, lineHeight: 1.6 }}>{univ.adpoli}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SummaryModal({ allFeedbacks, univ, messages, onClose, onRestart }: {
  allFeedbacks: Feedback[]; univ: (typeof universities)[0]; messages: Message[]; onClose: () => void; onRestart: () => void;
}) {
  const avgScore = allFeedbacks.length > 0 ? Math.round(allFeedbacks.reduce((s, f) => s + (f.score || 0), 0) / allFeedbacks.length) : 0;
  const avgAdpoli = allFeedbacks.length > 0 ? Math.round(allFeedbacks.reduce((s, f) => s + (f.adpoli_match || 0), 0) / allFeedbacks.length) : 0;
  const scoreColor = (s: number) => s >= 75 ? "#22C55E" : s >= 55 ? C.orange : C.red;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div style={{ background: C.bg, borderRadius: 20, maxWidth: 680, width: "100%", maxHeight: "85vh", overflow: "hidden", display: "flex", flexDirection: "column" }} onClick={e => e.stopPropagation()}>
        <div style={{ padding: "18px 24px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontWeight: 700, fontSize: 16, color: C.text }}>📊 面接まとめ — {univ.name}</div>
          <button onClick={onClose} style={{ padding: "5px 10px", border: `1px solid ${C.border}`, borderRadius: 6, background: C.bg, cursor: "pointer", color: C.muted }}>✕</button>
        </div>
        <div style={{ overflowY: "auto", padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
            {[{ label: "平均スコア", val: avgScore, icon: "🎯" }, { label: "アドポリ適合", val: avgAdpoli, icon: "📋" }, { label: "回答問数", val: allFeedbacks.length, icon: "💬" }].map(({ label, val, icon }) => (
              <div key={label} style={{ padding: 14, border: `1px solid ${C.border}`, borderRadius: 12, textAlign: "center" }}>
                <div style={{ fontSize: 20, marginBottom: 4 }}>{icon}</div>
                <div style={{ fontSize: 26, fontWeight: 700, color: typeof val === "number" && val <= 100 ? scoreColor(val) : C.orange, fontFamily: "monospace" }}>{val}</div>
                <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{label}</div>
              </div>
            ))}
          </div>
          {allFeedbacks.map((fb, i) => (
            <div key={i} style={{ border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>
              <div style={{ padding: "8px 16px", background: C.bgOrange, borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontWeight: 700, fontSize: 13, color: C.orange }}>Q{i + 1}</span>
                <div style={{ display: "flex", gap: 6 }}>
                  <span className="badge badge-orange">スコア: {fb.score}</span>
                  <span className="badge badge-gold">適合: {fb.adpoli_match}</span>
                </div>
              </div>
              <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 6 }}>
                {fb._question && <div style={{ fontSize: 12, color: C.muted, background: C.bgGray, padding: "5px 10px", borderRadius: 6 }}>❓ {fb._question.substring(0, 80)}{fb._question.length > 80 ? "..." : ""}</div>}
                {fb._answer && <div style={{ fontSize: 12, color: C.text, padding: "5px 10px", background: C.bgOrange, borderRadius: 6 }}>💬 {fb._answer.substring(0, 100)}{fb._answer.length > 100 ? "..." : ""}</div>}
                {fb.good_points?.[0] && <div style={{ fontSize: 12, color: "#059669" }}>✅ {fb.good_points[0]}</div>}
                {fb.improve_points?.[0] && <div style={{ fontSize: 12, color: C.red }}>⚠️ {fb.improve_points[0]}</div>}
                {fb.better_answer && <div style={{ fontSize: 12, color: C.gold, padding: "5px 10px", background: "rgba(166,141,96,.06)", borderRadius: 6 }}>✨ {fb.better_answer}</div>}
              </div>
            </div>
          ))}
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", paddingTop: 4 }}>
            <button onClick={onRestart} className="btn-outline">🔄 もう一度練習する</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function InterviewPage({ params }: { params: Promise<{ univ: string }> }) {
  const { univ: univId } = use(params);
  const router = useRouter();
  const univ = universities.find(u => u.id === univId);

  const [phase, setPhase] = useState<"mode" | "interview" | "done">("mode");
  const [practiceMode, setPracticeMode] = useState<PracticeMode | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [allFeedbacks, setAllFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(false);
  const [turnCount, setTurnCount] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [scoreModalOpen, setScoreModalOpen] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 120) + "px";
  }, [input]);

  useEffect(() => {
    if (phase === "interview" && practiceMode === "time" && secondsLeft > 0) {
      timerRef.current = setInterval(() => {
        setSecondsLeft(p => {
          if (p <= 1) { clearInterval(timerRef.current!); setPhase("done"); return 0; }
          return p - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [phase, practiceMode]);

  if (!univ) return <div style={{ padding: 32, textAlign: "center" }}>大学が見つかりません</div>;

  const avgScore = allFeedbacks.length > 0 ? Math.round(allFeedbacks.reduce((s, f) => s + (f.score || 0), 0) / allFeedbacks.length) : 0;

  const startInterview = () => {
    if (!practiceMode) return;
    clearInterval(timerRef.current!);
    if (practiceMode === "time") setSecondsLeft(univ.duration * 60);
    setMessages([{ role: "interviewer", content: `本日はお越しいただきありがとうございます。${univ.format}を始めます。よろしくお願いします。\n\n${univ.commonQuestions[0]}` }]);
    setTurnCount(0); setFeedback(null); setAllFeedbacks([]); setPhase("interview");
  };

  const sendAnswer = async () => {
    if (!input.trim() || loading) return;
    const studentText = input.trim();
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    const newMessages: Message[] = [...messages, { role: "student", content: studentText }];
    setMessages(newMessages);
    setLoading(true);
    const newTurn = turnCount + 1;
    setTurnCount(newTurn);
    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ univId, messages: newMessages, studentText, turnCount: newTurn, mode: practiceMode, secondsLeft }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: "interviewer", content: data.nextQuestion }]);
      if (data.feedback) {
        setFeedback(data.feedback);
        setAllFeedbacks(prev => [...prev, data.feedback]);
      }
      if (data.isLastTurn) setTimeout(() => setPhase("done"), 800);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const retryLast = () => {
    if (messages.length < 2) return;
    setMessages(messages.slice(0, -2).length > 0 ? messages.slice(0, -2) : [messages[0]]);
    setTurnCount(p => Math.max(0, p - 1));
    setFeedback(null);
    setAllFeedbacks(p => p.slice(0, -1));
    setPhase("interview");
  };

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", background: C.bgGray }}>
      {/* Header */}
      <div className="app-header">
        <button onClick={() => phase === "mode" ? router.push("/interview") : setPhase("mode")}
          style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${C.border}`, background: C.bg, cursor: "pointer", color: C.muted, fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>←</button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1 style={{ fontSize: 14, fontWeight: 700, color: C.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{univ.name}</h1>
          <p style={{ fontSize: 11, color: C.muted }}>{univ.format} · 個人面接</p>
        </div>
        {(phase === "interview" || phase === "done") && (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {practiceMode === "time" && phase === "interview" && (
              <TimerDisplay secondsLeft={secondsLeft} totalSeconds={univ.duration * 60} />
            )}
            <ScoreCircle avgScore={avgScore} onClick={() => setScoreModalOpen(true)} />
            {phase === "done" && (
              <button onClick={() => setSummaryOpen(true)} className="btn-primary" style={{ padding: "8px 14px", fontSize: 12 }}>
                📊 まとめ
              </button>
            )}
          </div>
        )}
      </div>

      {/* モード選択 */}
      {phase === "mode" && (
        <div style={{ flex: 1, overflowY: "auto" }}>
          <div style={{ maxWidth: 520, margin: "0 auto", padding: "24px 16px" }}>
            {/* 大学情報 */}
            <div style={{ background: C.bg, borderRadius: 14, padding: 20, border: `1.5px solid ${C.border}`, marginBottom: 20 }}>
              <div style={{ display: "flex", gap: 12 }}>
                <div style={{ width: 4, borderRadius: 2, background: C.gold, flexShrink: 0, alignSelf: "stretch" }} />
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    <h2 style={{ fontSize: 17, fontWeight: 900, color: C.text }}>{univ.name}</h2>
                    <span className={`badge ${univ.type === "私立" ? "badge-orange" : "badge-gold"}`}>{univ.type}</span>
                  </div>
                  <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                    <span className="badge badge-gray">🕐 {univ.duration}分</span>
                    <span className="badge badge-gray">💬 {univ.format}</span>
                    <span className="badge badge-gray">❓ 約{univ.turns}問</span>
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: C.orange, marginBottom: 4 }}>⭐ 重視ポイント</div>
                  <p style={{ fontSize: 12, color: C.sub, lineHeight: 1.6, marginBottom: 8 }}>{univ.emphasis}</p>
                  <div style={{ fontSize: 11, fontWeight: 700, color: C.gold, marginBottom: 4 }}>📄 アドポリ</div>
                  <p style={{ fontSize: 11, color: C.muted, lineHeight: 1.6 }}>{univ.adpoli}</p>
                </div>
              </div>
            </div>

            {/* モード */}
            <p style={{ fontSize: 12, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 10 }}>練習モードを選ぶ</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
              {[
                { mode: "time" as PracticeMode, icon: "⏱", label: "時間制", desc: `本番と同じ${univ.duration}分間`, badge: `${univ.duration}分間`, cls: "badge-orange" },
                { mode: "turns" as PracticeMode, icon: "💬", label: "往復制", desc: `じっくり約${univ.turns}問`, badge: `${univ.turns}問`, cls: "badge-gold" },
              ].map(({ mode, icon, label, desc, badge, cls }) => (
                <div key={mode} onClick={() => setPracticeMode(mode)}
                  style={{ background: practiceMode === mode ? C.bgOrange : C.bg, border: `2px solid ${practiceMode === mode ? C.orange : C.border}`, borderRadius: 12, padding: "20px 14px", cursor: "pointer", textAlign: "center", transition: "all 0.15s" }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>{icon}</div>
                  <div style={{ fontWeight: 700, fontSize: 15, color: practiceMode === mode ? C.orange : C.text, marginBottom: 6 }}>{label}</div>
                  <div style={{ fontSize: 11, color: C.muted, lineHeight: 1.5, marginBottom: 10 }}>{desc}</div>
                  <span className={`badge ${cls}`}>{badge}</span>
                </div>
              ))}
            </div>

            <button onClick={startInterview} disabled={!practiceMode} className="btn-primary"
              style={{ width: "100%", padding: 16, fontSize: 16, opacity: practiceMode ? 1 : 0.5 }}>
              🎤 面接練習スタート！
            </button>
          </div>
        </div>
      )}

      {/* 面接 & 完了 */}
      {(phase === "interview" || phase === "done") && (
        <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
          {/* チャット */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 }}>
            {/* 進捗バー */}
            <div style={{ background: C.bg, borderBottom: `1px solid ${C.border}`, padding: "8px 16px", display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: C.text }}>{univ.name}</span>
              {practiceMode === "turns" && (
                <>
                  <span style={{ fontSize: 11, color: C.orange, fontFamily: "monospace", marginLeft: "auto" }}>{turnCount} / {univ.turns} 問</span>
                  <div style={{ width: 80, height: 5, background: C.border, borderRadius: 3, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${(turnCount / univ.turns) * 100}%`, background: C.orange, borderRadius: 3, transition: "width 0.4s" }} />
                  </div>
                </>
              )}
            </div>

            <div style={{ flex: 1, overflowY: "auto", padding: "16px 16px 8px" }}>
              {messages.map((msg, i) => (
                <div key={i} className="fade-in" style={{ display: "flex", gap: 10, marginBottom: 14, justifyContent: msg.role === "student" ? "flex-end" : "flex-start" }}>
                  {msg.role === "interviewer" && (
                    <div style={{ width: 32, height: 32, borderRadius: "50%", background: C.gold, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, flexShrink: 0 }}>👨‍⚕️</div>
                  )}
                  <div style={{ maxWidth: "75%", padding: "10px 14px", borderRadius: msg.role === "student" ? "14px 14px 4px 14px" : "14px 14px 14px 4px", background: msg.role === "student" ? C.orange : C.bgGray, color: msg.role === "student" ? "#fff" : C.text, fontSize: 13, lineHeight: 1.7, border: msg.role === "interviewer" ? `1px solid ${C.border}` : "none", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                    {msg.content}
                  </div>
                  {msg.role === "student" && (
                    <div style={{ width: 32, height: 32, borderRadius: "50%", background: C.bgOrange, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, flexShrink: 0 }}>🧑‍🎓</div>
                  )}
                </div>
              ))}
              {loading && (
                <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
                  <div style={{ width: 32, height: 32, borderRadius: "50%", background: C.gold, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>👨‍⚕️</div>
                  <div style={{ padding: "12px 16px", background: C.bgGray, border: `1px solid ${C.border}`, borderRadius: "14px 14px 14px 4px", display: "flex", gap: 4, alignItems: "center" }}>
                    {[0,1,2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: C.orange, animation: `bounceD 1.2s ${i * 0.2}s infinite` }} />)}
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* 入力 or 終了 */}
            {phase === "interview" && (
              <div style={{ background: C.bg, borderTop: `1px solid ${C.border}`, padding: 12 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
                  <textarea ref={textareaRef} value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendAnswer(); } }}
                    placeholder="回答を入力... (Shift+Enterで改行)"
                    rows={1} disabled={loading}
                    className="chat-input" />
                  <button onClick={sendAnswer} disabled={loading || !input.trim()}
                    style={{ width: 40, height: 40, borderRadius: "50%", background: loading || !input.trim() ? C.border : C.orange, border: "none", color: loading || !input.trim() ? C.light : "#fff", fontSize: 18, cursor: loading || !input.trim() ? "not-allowed" : "pointer", flexShrink: 0, transition: "background 0.2s" }}>↑</button>
                </div>
              </div>
            )}

            {phase === "done" && (
              <div style={{ background: C.bgOrange, borderTop: `1px solid #FDDBB4`, padding: "18px 16px", textAlign: "center" }}>
                <div style={{ fontSize: 17, fontWeight: 700, color: C.orange, marginBottom: 4 }}>🎉 お疲れ様でした！</div>
                <div style={{ fontSize: 12, color: C.muted, marginBottom: 14 }}>「まとめ」からフィードバックを確認できます</div>
                <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
                  <button onClick={retryLast} className="btn-outline" style={{ fontSize: 12 }}>🔄 最後の質問をもう一回</button>
                  <button onClick={startInterview} className="btn-ghost" style={{ fontSize: 12 }}>↩️ 初めからやり直す</button>
                </div>
              </div>
            )}
          </div>

          {/* PC右パネル */}
          <div className="score-panel" style={{ width: 210, background: C.bg, borderLeft: `1px solid ${C.border}`, display: "flex", flexDirection: "column", overflowY: "auto" }}>
            <div style={{ padding: 16, borderBottom: `1px solid ${C.border}` }}>
              <p style={{ fontSize: 10, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 10 }}>この大学が重視すること</p>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.orange, marginBottom: 4 }}>⭐ 重視ポイント</div>
              <p style={{ fontSize: 12, color: C.sub, lineHeight: 1.6, marginBottom: 10 }}>{univ.emphasis}</p>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.gold, marginBottom: 4 }}>📄 アドポリ</div>
              <p style={{ fontSize: 11, color: C.muted, lineHeight: 1.6 }}>{univ.adpoli}</p>
            </div>
            {allFeedbacks.length > 0 && (
              <div style={{ padding: 16, borderBottom: `1px solid ${C.border}` }}>
                <p style={{ fontSize: 10, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 10 }}>平均スコア</p>
                <div style={{ display: "flex", gap: 8 }}>
                  <div style={{ flex: 1, padding: 10, background: C.bgOrange, border: `1px solid #FDDBB4`, borderRadius: 10, textAlign: "center" }}>
                    <div style={{ fontSize: 20, fontWeight: 700, color: avgScore >= 75 ? "#22C55E" : avgScore >= 55 ? C.orange : C.red, fontFamily: "monospace" }}>{avgScore}</div>
                    <div style={{ fontSize: 10, color: C.muted }}>スコア</div>
                  </div>
                </div>
              </div>
            )}
            {feedback && (
              <div style={{ padding: 16 }}>
                <p style={{ fontSize: 10, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 10 }}>最新フィードバック</p>
                {feedback.good_points?.length > 0 && (
                  <div style={{ padding: 8, background: "#F0FDF4", borderRadius: 8, border: "1px solid #BBF7D0", marginBottom: 8 }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: "#15803D", marginBottom: 2 }}>✅ 良かった点</div>
                    {feedback.good_points.map((p, i) => <p key={i} style={{ fontSize: 11, color: C.sub, lineHeight: 1.5, margin: 0 }}>{p}</p>)}
                  </div>
                )}
                {feedback.improve_points?.length > 0 && (
                  <div style={{ padding: 8, background: C.bgOrange, borderRadius: 8, border: `1px solid #FDDBB4`, marginBottom: 8 }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: C.orange, marginBottom: 2 }}>💡 改善点</div>
                    {feedback.improve_points.map((p, i) => <p key={i} style={{ fontSize: 11, color: C.sub, lineHeight: 1.5, margin: 0 }}>{p}</p>)}
                  </div>
                )}
                {feedback.better_answer && (
                  <div style={{ padding: 8, background: "#FAF7F0", borderRadius: 8, border: `1px solid #E8D9B8` }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: C.gold, marginBottom: 2 }}>✨ より良い回答例</div>
                    <p style={{ fontSize: 11, color: C.sub, lineHeight: 1.5, margin: 0 }}>{feedback.better_answer}</p>
                  </div>
                )}
                <button onClick={retryLast} className="btn-outline" style={{ width: "100%", marginTop: 10, fontSize: 12, padding: "8px 0" }}>🔄 もう一回チャレンジ</button>
                <button onClick={startInterview} className="btn-ghost" style={{ width: "100%", marginTop: 6, fontSize: 12, padding: "8px 0" }}>↩️ 初めからやり直す</button>
              </div>
            )}
          </div>
        </div>
      )}

      {scoreModalOpen && <ScoreModal feedback={feedback} allFeedbacks={allFeedbacks} univ={univ} onClose={() => setScoreModalOpen(false)} />}
      {summaryOpen && <SummaryModal allFeedbacks={allFeedbacks} univ={univ} messages={messages} onClose={() => setSummaryOpen(false)} onRestart={startInterview} />}
    </div>
  );
}
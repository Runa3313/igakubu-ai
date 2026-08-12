"use client";

import { universities } from "@/data/universities";
import { C } from "@/types";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function InterviewSelectPage() {
  const router = useRouter();
  return (
    <div style={{ background: C.bgGray, minHeight: "100vh" }}>
      <div className="app-header">
        <button onClick={() => router.push("/")} style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${C.border}`, background: C.bg, cursor: "pointer", color: C.muted, fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>←</button>
        <div style={{ width: 36, height: 36, background: C.gold, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🎤</div>
        <div>
          <h1 style={{ fontSize: 16, fontWeight: 900, color: C.text }}>個人面接練習</h1>
          <p style={{ fontSize: 11, color: C.muted }}>大学を選んで練習を始めよう</p>
        </div>
      </div>

      <div style={{ maxWidth: 680, margin: "0 auto", padding: "24px 16px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
          {universities.map(u => (
            <Link key={u.id} href={`/interview/${u.id}`} style={{ textDecoration: "none" }}>
              <div className="card" style={{ padding: "20px", cursor: "pointer" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                  <span style={{ fontWeight: 700, fontSize: 15, color: C.text }}>{u.name}</span>
                  <span className={`badge ${u.type === "私立" ? "badge-orange" : "badge-gold"}`}>{u.type}</span>
                </div>
                <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                  <span className="badge badge-gray">🕐 {u.duration}分</span>
                  <span className="badge badge-gray">💬 {u.format}</span>
                  <span className="badge badge-gray">❓ 約{u.turns}問</span>
                </div>
                <p style={{ fontSize: 11, color: C.light, lineHeight: 1.6 }}>重視：{u.emphasis.substring(0, 40)}...</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
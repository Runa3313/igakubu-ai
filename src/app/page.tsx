import Link from "next/link";
import { C } from "@/types";

export default function Home() {
  return (
    <div style={{ background: C.bgGray, minHeight: "100vh", fontFamily: "'Inter','Noto Sans JP',sans-serif" }}>
      {/* Header */}
      <div className="app-header">
        <div style={{ width: 40, height: 40, background: C.orange, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🏥</div>
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 900, color: C.text, letterSpacing: 0.5 }}>医学部AI面接練習</h1>
          <p style={{ fontSize: 11, color: C.muted }}>MEDICAL SCHOOL PRACTICE</p>
        </div>
      </div>

      <div style={{ maxWidth: 600, margin: "0 auto", padding: "40px 20px" }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <p style={{ fontSize: 14, color: C.muted }}>練習したい形式を選んでください</p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* GD */}
          <Link href="/gd" style={{ textDecoration: "none" }}>
            <div className="card" style={{ padding: 28, cursor: "pointer" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 56, height: 56, background: C.bgOrange, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, flexShrink: 0 }}>🗣️</div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <h2 style={{ fontSize: 18, fontWeight: 900, color: C.text }}>グループディスカッション</h2>
                    <span className="badge badge-orange">GD</span>
                  </div>
                  <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.6 }}>4人のAIキャラクターと本番さながらのGDを練習。リアルタイムスコアとフィードバック付き。</p>
                  <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                    <span className="badge badge-orange">10テーマ</span>
                    <span className="badge badge-gold">時間制 / 往復制</span>
                    <span className="badge badge-green">スコア付き</span>
                  </div>
                </div>
                <span style={{ fontSize: 20, color: C.light }}>→</span>
              </div>
            </div>
          </Link>

          {/* 個別面接 */}
          <Link href="/interview" style={{ textDecoration: "none" }}>
            <div className="card" style={{ padding: 28, cursor: "pointer" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 56, height: 56, background: "#FAF7F0", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, flexShrink: 0 }}>🎤</div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <h2 style={{ fontSize: 18, fontWeight: 900, color: C.text }}>個人面接練習</h2>
                    <span className="badge badge-gold">面接</span>
                  </div>
                  <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.6 }}>AIが面接官となり、大学ごとのアドポリに沿った質問を出題。PDFレポート出力対応。</p>
                  <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                    <span className="badge badge-gold">5大学対応</span>
                    <span className="badge badge-gold">時間制 / 往復制</span>
                    <span className="badge badge-orange">PDF出力</span>
                  </div>
                </div>
                <span style={{ fontSize: 20, color: C.light }}>→</span>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
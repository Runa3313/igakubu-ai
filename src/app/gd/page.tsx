"use client";

import { themes } from "@/data/themes";
import { C } from "@/types";
import Link from "next/link";
import { useRouter } from "next/navigation";

const categoryConfig = {
  医療: { color: C.orange,  bg: C.bgOrange, border: "#FDDBB4", badgeClass: "badge-orange" },
  倫理: { color: C.gold,    bg: "#FAF7F0",  border: "#E8D9B8", badgeClass: "badge-gold" },
  政策: { color: "#8B5CF6", bg: "#F5F3FF",  border: "#DDD6FE", badgeClass: "badge-purple" },
  社会: { color: "#0EA5E9", bg: "#F0F9FF",  border: "#BAE6FD", badgeClass: "badge-blue" },
} as const;

export default function GDSelectPage() {
  const router = useRouter();
  return (
    <div style={{ background: C.bgGray, minHeight: "100vh" }}>
      <style>{`.theme-card:hover { border-color: ${C.orange} !important; box-shadow: 0 6px 20px rgba(245,130,32,0.15) !important; transform: translateY(-1px); } .theme-card:hover .arrow { color: ${C.orange}; }`}</style>

      <div className="app-header">
        <button onClick={() => router.push("/")} style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${C.border}`, background: C.bg, cursor: "pointer", color: C.muted, fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>←</button>
        <div style={{ width: 36, height: 36, background: C.orange, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🗣️</div>
        <div>
          <h1 style={{ fontSize: 16, fontWeight: 900, color: C.text }}>グループディスカッション</h1>
          <p style={{ fontSize: 11, color: C.muted }}>テーマを選んで練習を始めよう</p>
        </div>
      </div>

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "24px 16px" }}>
        {(["医療","倫理","政策","社会"] as const).map((category) => {
          const cc = categoryConfig[category];
          const categoryThemes = themes.filter(t => t.category === category);
          if (!categoryThemes.length) return null;
          return (
            <div key={category} style={{ marginBottom: 28 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <div style={{ width: 4, height: 18, background: cc.color, borderRadius: 2 }} />
                <span style={{ fontSize: 14, fontWeight: 900, color: cc.color }}>{category}</span>
                <span className={`badge ${cc.badgeClass}`}>{categoryThemes.length}テーマ</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {categoryThemes.map(theme => (
                  <Link key={theme.id} href={`/gd/${theme.id}`} style={{ textDecoration: "none" }}>
                    <div className="card theme-card" style={{ padding: "16px 18px", display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }}>
                      <div style={{ width: 4, height: 48, background: cc.color, borderRadius: 2, flexShrink: 0, opacity: 0.7 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                          <h2 style={{ fontSize: 15, fontWeight: 700, color: C.text }}>{theme.title}</h2>
                          <span className="badge badge-orange">⏱ {theme.duration}分</span>
                          <span className="badge badge-gold">💬 {theme.turns}往復</span>
                        </div>
                        <p style={{ fontSize: 12, color: C.muted, margin: "0 0 8px", lineHeight: 1.5 }}>{theme.description}</p>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                          {theme.points.map((p, i) => (
                            <span key={i} className={`badge ${cc.badgeClass}`}>{p}</span>
                          ))}
                        </div>
                      </div>
                      <span className="arrow" style={{ fontSize: 18, color: C.light, flexShrink: 0, transition: "color 0.2s" }}>→</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
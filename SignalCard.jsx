"use client";
import { useState } from "react";
import { fmtPrice, calcSignal } from "@/lib/indicators";
import { PDATA, FDATA } from "@/lib/data";

export default function SignalCard({ pair, cd, liveP }) {
  const [showAll, setShowAll] = useState(false);
  const sig = calcSignal(pair, cd, liveP, PDATA, FDATA);
  if (!sig) return null;
  const fmt = v => fmtPrice(v, pair);

  const scoreCol = s => s >= 80 ? "#16A34A" : s >= 60 ? "#D97706" : "#DC2626";

  return (
    <div style={{ background: sig.bg, border: `1px solid ${sig.border}`, borderRadius: 14, overflow: "hidden", marginBottom: 16, boxShadow: "0 4px 16px rgba(0,0,0,.08)" }}>
      {/* Header */}
      <div style={{ padding: "16px 20px", borderBottom: `1px solid ${sig.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 10, color: sig.warna, fontWeight: 600, letterSpacing: .8, marginBottom: 4 }}>SINYAL DEXTER AI</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: "#0F172A" }}>{pair}</div>
          <div style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>@ {fmt(sig.entry)}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <svg width="60" height="60" viewBox="0 0 60 60">
            <circle cx="30" cy="30" r="24" fill="none" stroke="#E8EAF0" strokeWidth="4.5" />
            <circle cx="30" cy="30" r="24" fill="none" stroke={scoreCol(sig.score)} strokeWidth="4.5"
              strokeDasharray={`${(sig.score / 100) * 150.8} 150.8`} strokeLinecap="round"
              transform="rotate(-90 30 30)" style={{ transition: "stroke-dasharray 1s ease" }} />
            <text x="30" y="27" textAnchor="middle" fill={scoreCol(sig.score)} fontSize="12" fontWeight="800">{sig.score}</text>
            <text x="30" y="38" textAnchor="middle" fill="#94A3B8" fontSize="8">SKOR</text>
          </svg>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: sig.warna, lineHeight: 1 }}>{sig.sinyal}</div>
            <div style={{ fontSize: 11, color: sig.warna, marginTop: 4, fontWeight: 500 }}>Keyakinan {sig.conf}%</div>
          </div>
        </div>
      </div>

      {/* Bull/Bear bar */}
      <div style={{ padding: "8px 20px", borderBottom: `1px solid ${sig.border}`, display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 10, color: "#16A34A", fontWeight: 600, minWidth: 32 }}>▲{sig.bull}</span>
        <div style={{ flex: 1, height: 5, background: "rgba(0,0,0,.08)", borderRadius: 3, overflow: "hidden", display: "flex" }}>
          <div style={{ width: `${(sig.bull / (sig.bull + sig.bear || 1)) * 100}%`, background: "#16A34A", borderRadius: "3px 0 0 3px", transition: "width .8s" }} />
          <div style={{ width: `${(sig.bear / (sig.bull + sig.bear || 1)) * 100}%`, background: "#DC2626", borderRadius: "0 3px 3px 0", marginLeft: "auto", transition: "width .8s" }} />
        </div>
        <span style={{ fontSize: 10, color: "#DC2626", fontWeight: 600, minWidth: 32, textAlign: "right" }}>{sig.bear}▼</span>
      </div>

      {/* Trade Plan */}
      <div style={{ padding: "16px 20px", borderBottom: `1px solid ${sig.border}` }}>
        <div style={{ fontSize: 10, color: "#94A3B8", fontWeight: 600, letterSpacing: .8, marginBottom: 12 }}>RENCANA TRADING</div>
        {/* Entry */}
        <div style={{ background: "rgba(255,255,255,.7)", border: `1px solid ${sig.border}`, borderRadius: 10, padding: "10px 14px", marginBottom: 8 }}>
          <div style={{ fontSize: 10, color: sig.warna, fontWeight: 600, marginBottom: 2 }}>
            {sig.isBull ? "⬆ BELI" : sig.sinyal === "TUNGGU" ? "↔ TUNGGU" : "⬇ JUAL"} — ENTRY
          </div>
          <div style={{ fontSize: 26, fontWeight: 800, color: "#0F172A" }}>{fmt(sig.entry)}</div>
        </div>
        {/* SL */}
        <div style={{ background: "#FEF2F2", border: "1px solid #FCA5A5", borderRadius: 10, padding: "10px 14px", marginBottom: 8, display: "flex", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 10, color: "#DC2626", fontWeight: 600, marginBottom: 2 }}>🛡 STOP LOSS</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#DC2626" }}>{fmt(sig.sl)}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 9, color: "#94A3B8" }}>Jarak</div>
            <div style={{ fontSize: 14, color: "#DC2626", fontWeight: 700 }}>{sig.slPips} pip</div>
          </div>
        </div>
        {/* TP grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
          {[[sig.tp1, "🎯 TP1", sig.rr1, "50% pos", "#15803D", "#F0FDF4", "#86EFAC"],
            [sig.tp2, "🎯 TP2", sig.rr2, "30% pos", "#16A34A", "#F0FDF4", "#86EFAC"],
            [sig.tp3, "🚀 TP3", sig.rr3, "20% pos", "#065F46", "#F0FDF4", "#6EE7B7"]
          ].map(([lvl, lb, rr, pct, col, bg, bd]) => (
            <div key={lb} style={{ background: bg, border: `1px solid ${bd}`, borderRadius: 10, padding: "10px" }}>
              <div style={{ fontSize: 9, color: col, fontWeight: 600, marginBottom: 3 }}>{lb}</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#0F172A", marginBottom: 2 }}>{fmt(lvl)}</div>
              <div style={{ display: "inline-block", background: `${col}18`, color: col, borderRadius: 5, padding: "2px 6px", fontSize: 9, fontWeight: 600 }}>R:R 1:{rr}</div>
              <div style={{ fontSize: 9, color: "#94A3B8", marginTop: 3 }}>{pct}</div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Reasoning */}
      <div style={{ padding: "14px 20px 16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <div style={{ fontSize: 10, color: "#94A3B8", fontWeight: 600, letterSpacing: .8 }}>🧠 PENALARAN AI</div>
          <button onClick={() => setShowAll(s => !s)}
            style={{ fontSize: 10, color: "#C9A84C", background: "transparent", border: "1px solid #E8C96A", borderRadius: 8, padding: "3px 10px", cursor: "pointer" }}>
            {showAll ? "Ringkas" : "Detail"}
          </button>
        </div>
        {(showAll ? sig.factors : sig.topFactors).map((f, i) => (
          <div key={i} style={{ display: "flex", gap: 10, padding: "8px 10px", background: "rgba(255,255,255,.7)", borderRadius: 8, marginBottom: 6, borderLeft: `3px solid ${f.arah === "BULL" ? "#16A34A" : f.arah === "BEAR" ? "#DC2626" : "#D97706"}` }}>
            <span style={{ fontSize: 16, flexShrink: 0 }}>{f.ikon}</span>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: f.arah === "BULL" ? "#16A34A" : f.arah === "BEAR" ? "#DC2626" : "#D97706" }}>{f.nama}</span>
                <span style={{ fontSize: 10, color: "#94A3B8" }}>+{f.val}pts</span>
              </div>
              <div style={{ fontSize: 11, color: "#475569", lineHeight: 1.5 }}>{f.ket}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Confidence bar */}
      <div style={{ padding: "10px 20px 16px", borderTop: `1px solid ${sig.border}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
          <span style={{ fontSize: 10, color: "#94A3B8", fontWeight: 500 }}>Tingkat Keyakinan</span>
          <span style={{ fontSize: 11, color: sig.warna, fontWeight: 700 }}>{sig.conf}%</span>
        </div>
        <div style={{ height: 7, background: "rgba(0,0,0,.08)", borderRadius: 4, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${sig.conf}%`, background: `linear-gradient(90deg,${sig.warna}99,${sig.warna})`, borderRadius: 4, transition: "width 1.2s ease" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5 }}>
          <span style={{ fontSize: 9, color: "#DC2626" }}>50% Rendah</span>
          <span style={{ fontSize: 9, color: "#D97706" }}>70% Sedang</span>
          <span style={{ fontSize: 9, color: "#16A34A" }}>90% Tinggi</span>
        </div>
      </div>
    </div>
  );
}

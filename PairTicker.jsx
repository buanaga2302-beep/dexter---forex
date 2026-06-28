"use client";
import { useEffect, useState } from "react";
import { PDATA } from "@/lib/data";
import { fmtPrice } from "@/lib/indicators";

export default function PairTicker({ pair, setPair, pairs }) {
  const [liveP, setLiveP] = useState({ ...PDATA });

  useEffect(() => {
    const iv = setInterval(() => {
      setLiveP(prev => {
        const n = { ...prev };
        Object.keys(n).forEach(k => {
          const q = n[k];
          const dec = k.includes("JPY") || k.includes("BTC") ? 2 : k.includes("XAU") ? 1 : 5;
          const mv = (Math.random() - .499) * q.bid * .00014;
          n[k] = { ...q, bid: +(q.bid + mv).toFixed(dec) };
        });
        return n;
      });
    }, 900);
    return () => clearInterval(iv);
  }, []);

  return { liveP, PairTickerUI: () => (
    <div style={{ background: "#fff", border: "1px solid #E8EAF0", borderRadius: 12, padding: "12px 16px", marginBottom: 16 }}>
      <div style={{ fontSize: 10, color: "#94A3B8", fontWeight: 600, letterSpacing: .6, marginBottom: 10 }}>PILIH PASANGAN</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
        {pairs.map(k => {
          const p = liveP[k] || PDATA[k];
          const prev = PDATA[k];
          const up = p.bid >= prev.bid;
          const active = pair === k;
          return (
            <button key={k} onClick={() => setPair(k)}
              style={{
                padding: "6px 12px", cursor: "pointer", transition: "all .15s",
                background: active ? "#0F172A" : "#F7F8FA",
                border: `1px solid ${active ? "#0F172A" : "#E8EAF0"}`,
                borderRadius: 8,
                display: "flex", flexDirection: "column", alignItems: "flex-start",
              }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: active ? "#fff" : "#0F172A" }}>{k}</span>
              <span style={{ fontSize: 10, color: active ? (up ? "#86EFAC" : "#FCA5A5") : (up ? "#16A34A" : "#DC2626"), fontWeight: 600 }}>
                {fmtPrice(p.bid, k)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  )};
}

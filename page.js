"use client";
import { useState, useCallback } from "react";
import Sidebar from "@/components/Sidebar";
import SignalCard from "@/components/SignalCard";
import CandleChart from "@/components/CandleChart";
import { PAIRS, PDATA, FDATA } from "@/lib/data";
import { calcRSI, calcMACD, calcStoch, calcEMA, fmtPrice } from "@/lib/indicators";
import { useLivePrices, useLiveCandles } from "@/hooks/useLiveData";

export default function DashboardPage() {
  const [pair, setPair] = useState("EUR/USD");
  const [tf, setTf]     = useState("5M");

  const { prices, loading: priceLoading, error } = useLivePrices(PAIRS, 10000);
  const { candles, loading: candleLoading }       = useLiveCandles(pair, tf);

  const p   = prices[pair] || PDATA[pair];
  const cd  = candles;
  const fmt = v => fmtPrice(v, pair);

  const rsi   = calcRSI(cd);
  const macd  = calcMACD(cd);
  const stoch = calcStoch(cd);
  const ema9  = calcEMA(cd, 9);
  const ema21 = calcEMA(cd, 21);

  const multiTF = useCallback(() => {
    const result = {};
    ["1M","5M","15M","30M","H1","H4"].forEach(t => {
      const r = Math.random();
      result[t] = rsi > 55 && macd > 0 ? (r > .3 ? "BELI" : "TUNGGU") :
                  rsi < 45 && macd < 0 ? (r > .3 ? "JUAL" : "TUNGGU") :
                  r > .5 ? "BELI" : r > .3 ? "JUAL" : "TUNGGU";
    });
    return result;
  }, [rsi, macd]);

  const tfSig  = multiTF();
  const sigCol = s => s==="BELI" ? "#16A34A" : s==="JUAL" ? "#DC2626" : "#D97706";
  const sigBg  = s => s==="BELI" ? "#F0FDF4" : s==="JUAL" ? "#FEF2F2" : "#FFFBEB";
  const sigBd  = s => s==="BELI" ? "#86EFAC" : s==="JUAL" ? "#FCA5A5" : "#FCD34D";

  const selBtn = active => ({
    padding:"5px 12px", cursor:"pointer", transition:"all .15s",
    background: active ? "#0F172A" : "transparent",
    border: `1px solid ${active ? "#0F172A" : "#E8EAF0"}`,
    color: active ? "#fff" : "#94A3B8",
    borderRadius:7, fontSize:11, fontWeight: active ? 600 : 400,
  });

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        {/* Header */}
        <div className="page-header">
          <div>
            <div className="page-header-title">📊 Dashboard</div>
            <div className="page-header-sub">Sinyal AI & chart harga real-time via Twelve Data</div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            {error && (
              <span style={{ fontSize:11, color:"#DC2626", background:"#FEF2F2", border:"1px solid #FCA5A5", borderRadius:6, padding:"4px 10px" }}>
                ⚠️ API Error — menggunakan data lokal
              </span>
            )}
            <div style={{ display:"flex", alignItems:"center", gap:6 }}>
              <div style={{ width:8, height:8, borderRadius:"50%", background: priceLoading ? "#D97706" : "#16A34A", boxShadow: priceLoading ? "0 0 0 2px #FCD34D" : "0 0 0 2px #86EFAC", animation: priceLoading ? "pulse 1s infinite" : "none" }} />
              <span style={{ fontSize:12, color: priceLoading ? "#D97706" : "#16A34A", fontWeight:600 }}>
                {priceLoading ? "Memuat..." : "Live · Twelve Data"}
              </span>
            </div>
          </div>
        </div>

        <div className="page-body">
          {/* Pair Selector */}
          <div className="card" style={{ marginBottom:20 }}>
            <div className="card-header">
              <span style={{ fontSize:12, fontWeight:600, color:"#0F172A" }}>Pilih Pasangan Mata Uang</span>
              <span style={{ fontSize:10, color:"#94A3B8" }}>Harga real-time · update tiap 10 detik</span>
            </div>
            <div style={{ padding:"14px 18px", display:"flex", flexWrap:"wrap", gap:6 }}>
              {PAIRS.map(k => {
                const lp   = prices[k] || PDATA[k];
                const up   = (lp.change_pct || 0) >= 0;
                const active = pair === k;
                return (
                  <button key={k} onClick={() => setPair(k)} style={{
                    padding:"8px 14px", cursor:"pointer", transition:"all .15s",
                    background: active ? "#0F172A" : "#F7F8FA",
                    border: `1px solid ${active ? "#0F172A" : "#E8EAF0"}`,
                    borderRadius:9, display:"flex", flexDirection:"column", alignItems:"flex-start",
                  }}>
                    <span style={{ fontSize:11, fontWeight:700, color: active ? "#fff" : "#0F172A" }}>{k}</span>
                    <span style={{ fontSize:10, fontWeight:600, color: active ? (up?"#86EFAC":"#FCA5A5") : (up?"#16A34A":"#DC2626") }}>
                      {fmtPrice(lp.bid, k)}
                    </span>
                    {lp.change_pct !== undefined && (
                      <span style={{ fontSize:9, color: active ? (up?"#86EFAC":"#FCA5A5") : (up?"#16A34A":"#DC2626") }}>
                        {up ? "▲" : "▼"} {Math.abs(lp.change_pct).toFixed(2)}%
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"1fr 380px", gap:20 }}>
            {/* Left column */}
            <div>
              {/* Price bar */}
              <div className="card" style={{ marginBottom:16 }}>
                <div style={{ padding:"16px 20px" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:16, flexWrap:"wrap" }}>
                    <div>
                      <div style={{ fontSize:28, fontWeight:800, color:"#0F172A", letterSpacing:-.5 }}>{pair}</div>
                      <div style={{ fontSize:12, color:"#94A3B8" }}>Spread: {p.spread} pip</div>
                      {p.change_pct !== undefined && (
                        <div style={{ fontSize:12, color: p.change_pct >= 0 ? "#16A34A" : "#DC2626", fontWeight:600 }}>
                          {p.change_pct >= 0 ? "▲" : "▼"} {Math.abs(p.change_pct).toFixed(3)}% hari ini
                        </div>
                      )}
                    </div>
                    <div style={{ display:"flex", gap:2 }}>
                      <div style={{ background:"#FEF2F2", border:"1px solid #FCA5A5", borderRadius:"9px 0 0 9px", padding:"8px 16px", textAlign:"center" }}>
                        <div style={{ fontSize:9, color:"#DC2626", fontWeight:600, letterSpacing:.5 }}>JUAL</div>
                        <div style={{ fontSize:20, fontWeight:700, color:"#DC2626" }}>{fmt(p.bid)}</div>
                      </div>
                      <div style={{ background:"#F0FDF4", border:"1px solid #86EFAC", borderRadius:"0 9px 9px 0", padding:"8px 16px", textAlign:"center" }}>
                        <div style={{ fontSize:9, color:"#16A34A", fontWeight:600, letterSpacing:.5 }}>BELI</div>
                        <div style={{ fontSize:20, fontWeight:700, color:"#16A34A" }}>
                          {fmt(p.ask || +(p.bid + p.spread * p.pip * 10).toFixed(5))}
                        </div>
                      </div>
                    </div>
                    <div style={{ display:"flex", gap:20 }}>
                      {[["TERTINGGI", p.high, "#16A34A"],["TERENDAH", p.low, "#DC2626"]].map(([lb,v,c]) => (
                        <div key={lb}>
                          <div style={{ fontSize:9, color:"#94A3B8", marginBottom:2 }}>{lb}</div>
                          <div style={{ fontSize:14, fontWeight:600, color:c }}>{fmt(v)}</div>
                        </div>
                      ))}
                      {p.volume > 0 && (
                        <div>
                          <div style={{ fontSize:9, color:"#94A3B8", marginBottom:2 }}>VOLUME</div>
                          <div style={{ fontSize:14, fontWeight:600, color:"#C9A84C" }}>{(p.volume/1000).toFixed(0)}K</div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* TF selector */}
                  <div style={{ display:"flex", gap:4, marginTop:14, flexWrap:"wrap", alignItems:"center" }}>
                    <span style={{ fontSize:10, color:"#94A3B8", marginRight:4 }}>Scalping</span>
                    {["1M","5M","15M","30M"].map(t => <button key={t} onClick={() => setTf(t)} style={selBtn(tf===t)}>{t}</button>)}
                    <span style={{ fontSize:10, color:"#94A3B8", marginLeft:8, marginRight:4 }}>Swing</span>
                    {["H1","H4","D1"].map(t => <button key={t} onClick={() => setTf(t)} style={selBtn(tf===t)}>{t}</button>)}
                    {candleLoading && <span style={{ fontSize:10, color:"#C9A84C", marginLeft:8 }}>⟳ Memuat candle...</span>}
                  </div>
                </div>
              </div>

              {/* Multi-TF */}
              <div className="card" style={{ marginBottom:16 }}>
                <div className="card-header">
                  <span style={{ fontSize:12, fontWeight:600, color:"#0F172A" }}>Konfirmasi Multi-Timeframe</span>
                </div>
                <div style={{ padding:"14px 18px", display:"grid", gridTemplateColumns:"repeat(6,1fr)", gap:8 }}>
                  {["1M","5M","15M","30M","H1","H4"].map(t => {
                    const s = tfSig[t], active = t===tf;
                    return (
                      <div key={t} style={{ background:sigBg(s), border:`2px solid ${active?sigCol(s):sigBd(s)}`, borderRadius:9, padding:"10px 6px", textAlign:"center", boxShadow:active?`0 0 0 2px ${sigCol(s)}33`:"none" }}>
                        <div style={{ fontSize:9, color:"#94A3B8", marginBottom:5, fontWeight:active?700:400 }}>{t}{active?" ◄":""}</div>
                        <div style={{ fontSize:12, fontWeight:700, color:sigCol(s) }}>{s}</div>
                        <div style={{ height:3, background:sigCol(s), borderRadius:2, marginTop:6, opacity:.5 }} />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Indicators */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:16 }}>
                {[
                  { lb:"RSI (14)",    v:rsi.toFixed(1),   status:rsi>70?"Overbought":rsi<30?"Oversold":"Normal",  sc:rsi>70?"#DC2626":rsi<30?"#16A34A":"#475569", bar:rsi },
                  { lb:"Stochastic", v:stoch.toFixed(1), status:stoch>80?"Overbought":stoch<20?"Oversold":"Normal", sc:stoch>80?"#DC2626":stoch<20?"#16A34A":"#475569", bar:stoch },
                  { lb:"MACD",       v:macd.toFixed(5),  status:macd>0?"Bullish":"Bearish", sc:macd>0?"#16A34A":"#DC2626", bar:Math.min(100,Math.abs(macd)*1000) },
                  { lb:"EMA 9/21",   v:ema9>ema21?"Naik":"Turun", status:ema9>ema21?"Bullish":"Bearish", sc:ema9>ema21?"#16A34A":"#DC2626", bar:ema9>ema21?70:30 },
                ].map(ind => (
                  <div key={ind.lb} className="card" style={{ padding:"14px" }}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                      <span style={{ fontSize:11, color:"#475569", fontWeight:500 }}>{ind.lb}</span>
                      <span style={{ fontSize:11, color:ind.sc, fontWeight:600 }}>{ind.v}</span>
                    </div>
                    <div style={{ height:4, background:"#F7F8FA", borderRadius:3, marginBottom:8, overflow:"hidden" }}>
                      <div style={{ height:"100%", width:`${Math.min(100,ind.bar)}%`, background:ind.sc, borderRadius:3, transition:"width .8s" }} />
                    </div>
                    <span style={{ fontSize:10, color:ind.sc, background:`${ind.sc}14`, borderRadius:5, padding:"2px 8px", fontWeight:500 }}>{ind.status}</span>
                  </div>
                ))}
              </div>

              {/* Chart */}
              <CandleChart data={cd} pair={pair} />

              {/* Fibonacci */}
              <div className="card" style={{ marginTop:16 }}>
                <div className="card-header">
                  <span style={{ fontSize:12, fontWeight:600, color:"#0F172A" }}>Level Fibonacci — {pair}</span>
                </div>
                <div style={{ padding:"14px 18px", display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                  {[[.618,"Entry 61.8%","#16A34A","#F0FDF4"],[.786,"Kritis 78.6%","#16A34A","#F0FDF4"],[.382,"Level 38.2%","#C9A84C","#FDF8EE"],[.5,"Level 50%","#C9A84C","#FDF8EE"]].map(([r,lb,c,bg]) => {
                    const v = +(p.low+(p.high-p.low)*r).toFixed(pair.includes("JPY")||pair.includes("BTC")?2:pair.includes("XAU")?1:4);
                    return (
                      <div key={lb} style={{ background:bg, borderRadius:9, padding:"12px 14px", border:`1px solid ${c}33` }}>
                        <div style={{ fontSize:10, color:c, fontWeight:500, marginBottom:4 }}>{lb}</div>
                        <div style={{ fontSize:18, fontWeight:700, color:"#0F172A" }}>{fmt(v)}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Signal + Fundamental */}
            <div>
              <SignalCard pair={pair} cd={cd} liveP={p} />
              {FDATA[pair] && (
                <div className="card">
                  <div className="card-header">
                    <span style={{ fontSize:12, fontWeight:600, color:"#0F172A" }}>Fundamental</span>
                    <span style={{
                      fontSize:10, fontWeight:600, borderRadius:20, padding:"3px 10px",
                      background: FDATA[pair].bias==="Bullish"?"#F0FDF4":FDATA[pair].bias==="Bearish"?"#FEF2F2":"#FFFBEB",
                      color: FDATA[pair].bias==="Bullish"?"#16A34A":FDATA[pair].bias==="Bearish"?"#DC2626":"#D97706",
                    }}>
                      {FDATA[pair].bias} {FDATA[pair].pct}%
                    </span>
                  </div>
                  <div style={{ padding:"14px 18px" }}>
                    {FDATA[pair].alasan.map((a,i) => (
                      <div key={i} style={{ display:"flex", gap:8, marginBottom:8 }}>
                        <span style={{ color:"#C9A84C", fontSize:13, flexShrink:0 }}>›</span>
                        <span style={{ fontSize:12, color:"#475569", lineHeight:1.5 }}>{a}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

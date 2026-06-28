"use client";
import { useRef, useEffect, useCallback, useState } from "react";
import { fmtPrice } from "@/lib/indicators";

export default function CandleChart({ data, pair }) {
  const cvRef  = useRef(null);
  const volRef = useRef(null);
  const rsiRef = useRef(null);
  const [tf, setTf]     = useState("M5");
  const [mode, setMode] = useState("Lilin");
  const [hover, setHover] = useState(null);

  const visN = { M1:80, M5:60, M15:45, H1:35, H4:24, D1:18 }[tf] || 60;
  const vis  = data.slice(-visN);

  const calcRSILocal = (cd, per = 14) => {
    if (cd.length < per) return 50;
    const sl = cd.slice(-per - 1); let g = 0, l = 0;
    for (let i = 1; i < sl.length; i++) { const d = sl[i].c - sl[i-1].c; if (d > 0) g += d; else l -= d; }
    return l === 0 ? 100 : 100 - 100 / (1 + g / l);
  };

  const draw = useCallback(() => {
    const cv = cvRef.current; if (!cv || !vis.length) return;
    const ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H);

    const mn = Math.min(...vis.map(c => c.l)), mx = Math.max(...vis.map(c => c.h)), rng = mx - mn || 1;
    const P = { t:16, b:12, l:8, r:72 };
    const cW = W - P.l - P.r, cH = H - P.t - P.b;
    const cw = cW / vis.length, bw = Math.max(2, cw * .58);
    const Y = v => P.t + cH - ((v - mn) / rng) * cH;
    const X = i => P.l + i * cw + cw / 2;

    // Grid
    [0, .25, .5, .75, 1].forEach(t => {
      const v = mn + rng * t, y = Y(v);
      ctx.beginPath(); ctx.strokeStyle = "#F1F4F9"; ctx.lineWidth = 1;
      ctx.moveTo(P.l, y); ctx.lineTo(W - P.r, y); ctx.stroke();
      ctx.fillStyle = "#94A3B8"; ctx.font = "9px system-ui"; ctx.textAlign = "left";
      ctx.fillText(fmtPrice(v, pair), W - P.r + 5, y + 3);
    });

    // EMA lines
    [[9, "#C9A84C"], [21, "#94A3B8"]].forEach(([per, col]) => {
      const k = 2 / (per + 1);
      let e = vis.slice(0, per).reduce((s, c) => s + c.c, 0) / per;
      ctx.beginPath(); ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.globalAlpha = .7;
      vis.forEach((c, i) => {
        if (i < per) return;
        e = c.c * k + e * (1 - k);
        i === per ? ctx.moveTo(X(i), Y(e)) : ctx.lineTo(X(i), Y(e));
      });
      ctx.stroke(); ctx.globalAlpha = 1;
    });

    if (mode === "Garis") {
      ctx.beginPath(); ctx.strokeStyle = "#C9A84C"; ctx.lineWidth = 2;
      vis.forEach((c, i) => i === 0 ? ctx.moveTo(X(i), Y(c.c)) : ctx.lineTo(X(i), Y(c.c)));
      ctx.stroke();
    } else {
      vis.forEach((c, i) => {
        const up = c.c >= c.o, col = up ? "#16A34A" : "#DC2626";
        const x = X(i), bt = Y(Math.max(c.o, c.c)), bb = Y(Math.min(c.o, c.c));
        ctx.beginPath(); ctx.strokeStyle = col; ctx.lineWidth = .8;
        ctx.moveTo(x, Y(c.h)); ctx.lineTo(x, Y(c.l)); ctx.stroke();
        ctx.fillStyle = col;
        ctx.globalAlpha = hover?.idx === i ? 1 : .82;
        ctx.fillRect(x - bw / 2, bt, bw, Math.max(1.5, bb - bt));
        ctx.globalAlpha = 1;
      });
    }

    // Live price line
    const last = vis[vis.length - 1];
    const ly = Y(last.c), lc = last.c >= last.o ? "#16A34A" : "#DC2626";
    ctx.beginPath(); ctx.strokeStyle = lc; ctx.lineWidth = .8; ctx.setLineDash([3, 4]);
    ctx.moveTo(P.l, ly); ctx.lineTo(W - P.r, ly); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = lc; ctx.fillRect(W - P.r + 2, ly - 9, 66, 18);
    ctx.fillStyle = "#fff"; ctx.font = "bold 9px system-ui";
    ctx.fillText(fmtPrice(last.c, pair), W - P.r + 6, ly + 4);

    if (hover) {
      ctx.beginPath(); ctx.strokeStyle = "rgba(0,0,0,.12)"; ctx.lineWidth = 1; ctx.setLineDash([2, 3]);
      ctx.moveTo(X(hover.idx), P.t); ctx.lineTo(X(hover.idx), H - P.b); ctx.stroke();
      ctx.setLineDash([]);
    }
  }, [vis, mode, hover, pair]);

  const drawVol = useCallback(() => {
    const cv = volRef.current; if (!cv || !vis.length) return;
    const ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H);
    const mv = Math.max(...vis.map(c => c.vol));
    const cw = (W - 80) / vis.length, bw = Math.max(2, cw * .58);
    ctx.fillStyle = "#94A3B8"; ctx.font = "8px system-ui"; ctx.fillText("VOL", 10, 12);
    vis.forEach((c, i) => {
      const x = 8 + i * cw + cw / 2, bH = ((c.vol / mv) * (H - 8)) * .85;
      ctx.fillStyle = c.c >= c.o ? "#16A34A" : "#DC2626";
      ctx.globalAlpha = hover?.idx === i ? .6 : .22;
      ctx.fillRect(x - bw / 2, H - 4 - bH, bw, bH);
    });
    ctx.globalAlpha = 1;
  }, [vis, hover]);

  const drawRSI = useCallback(() => {
    const cv = rsiRef.current; if (!cv || !vis.length) return;
    const ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H);
    const cW = W - 80, Pd = { t:14, b:6, l:8, r:72 };
    const cH = H - Pd.t - Pd.b;
    const X = i => Pd.l + i * (cW / vis.length) + cW / vis.length / 2;
    const Y = v => Pd.t + cH - (v / 100) * cH;

    [[70, "#DC2626", .15, "OB 70"], [30, "#16A34A", .15, "OS 30"], [50, "#94A3B8", .1, ""]].forEach(([v, c, a, lb]) => {
      ctx.beginPath(); ctx.strokeStyle = c; ctx.lineWidth = .8; ctx.globalAlpha = a;
      ctx.setLineDash([3, 4]); ctx.moveTo(Pd.l, Y(v)); ctx.lineTo(W - Pd.r, Y(v)); ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 1;
      if (lb) { ctx.fillStyle = c; ctx.font = "8px system-ui"; ctx.fillText(lb, W - Pd.r + 5, Y(v) + 3); }
    });
    ctx.fillStyle = "#94A3B8"; ctx.font = "8px system-ui"; ctx.fillText("RSI(14)", Pd.l + 2, 11);

    ctx.beginPath(); ctx.lineWidth = 1.5; ctx.globalAlpha = .85;
    let started = false;
    vis.forEach((_, i) => {
      if (i < 14) return;
      const sl = vis.slice(i - 13, i + 1); let g = 0, l = 0;
      sl.slice(1).forEach((c, j) => { const d = c.c - sl[j].c; if (d > 0) g += d; else l -= d; });
      const r = l === 0 ? 100 : 100 - 100 / (1 + g / (l || .001));
      ctx.strokeStyle = r > 70 ? "#DC2626" : r < 30 ? "#16A34A" : "#C9A84C";
      const x = X(i), y = Y(r);
      if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
    });
    ctx.stroke(); ctx.globalAlpha = 1;

    const rNow = calcRSILocal(vis);
    ctx.fillStyle = rNow > 70 ? "#DC2626" : rNow < 30 ? "#16A34A" : "#C9A84C";
    ctx.font = "bold 9px system-ui";
    ctx.fillText(rNow.toFixed(1), W - Pd.r + 5, 12);
  }, [vis]);

  useEffect(() => { draw(); drawVol(); drawRSI(); }, [draw, drawVol, drawRSI]);

  const onMove = e => {
    const cv = cvRef.current; if (!cv) return;
    const r = cv.getBoundingClientRect();
    const sx = (e.clientX - r.left) / r.width * cv.width;
    const cw = (cv.width - 80) / vis.length;
    const idx = Math.floor((sx - 8) / cw);
    if (idx >= 0 && idx < vis.length) setHover({ idx, c: vis[idx] }); else setHover(null);
  };

  const btnStyle = (active) => ({
    padding: "4px 10px", background: active ? "#C9A84C" : "transparent",
    border: `1px solid ${active ? "#C9A84C" : "#E8EAF0"}`,
    color: active ? "#fff" : "#94A3B8", borderRadius: 6, fontSize: 10,
    fontWeight: active ? 600 : 400, cursor: "pointer", transition: "all .15s",
  });

  return (
    <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E8EAF0", overflow: "hidden" }}>
      {/* Toolbar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", borderBottom: "1px solid #E8EAF0" }}>
        <div style={{ display: "flex", gap: 3 }}>
          {["M1","M5","M15","H1","H4","D1"].map(t => (
            <button key={t} onClick={() => setTf(t)} style={btnStyle(tf === t)}>{t}</button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 3 }}>
          {["Lilin","Garis"].map(m => (
            <button key={m} onClick={() => setMode(m)}
              style={{ ...btnStyle(mode === m), background: mode === m ? "#F7F8FA" : "transparent", color: mode === m ? "#0F172A" : "#94A3B8", border: `1px solid ${mode === m ? "#D0D5DD" : "#E8EAF0"}` }}>
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Hover info */}
      {hover?.c && (
        <div style={{ padding: "6px 14px", borderBottom: "1px solid #E8EAF0", display: "flex", gap: 16, background: "#F7F8FA" }}>
          {[
            { lb:"Buka",   v: fmtPrice(hover.c.o, pair), c: hover.c.c >= hover.c.o ? "#16A34A" : "#DC2626" },
            { lb:"Tutup",  v: fmtPrice(hover.c.c, pair), c: hover.c.c >= hover.c.o ? "#16A34A" : "#DC2626" },
            { lb:"Tinggi", v: fmtPrice(hover.c.h, pair), c: "#0F172A" },
            { lb:"Rendah", v: fmtPrice(hover.c.l, pair), c: "#0F172A" },
            { lb:"Volume", v: (hover.c.vol / 1000).toFixed(1) + "K", c: "#C9A84C" },
          ].map(f => (
            <div key={f.lb}>
              <div style={{ fontSize: 9, color: "#94A3B8", marginBottom: 1 }}>{f.lb}</div>
              <div style={{ fontSize: 11, color: f.c, fontWeight: 600 }}>{f.v}</div>
            </div>
          ))}
        </div>
      )}

      <canvas ref={cvRef} width={900} height={280}
        style={{ display: "block", width: "100%", cursor: "crosshair" }}
        onMouseMove={onMove} onMouseLeave={() => setHover(null)} />
      <canvas ref={volRef} width={900} height={52}
        style={{ display: "block", width: "100%", borderTop: "1px solid #E8EAF0" }} />
      <canvas ref={rsiRef} width={900} height={62}
        style={{ display: "block", width: "100%", borderTop: "1px solid #E8EAF0" }} />
    </div>
  );
}

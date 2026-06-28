"use client";
import { useState, useEffect, useRef } from "react";
import { fetchAllQuotes, fetchCandles, TF_MAP } from "@/lib/api";
import { PDATA } from "@/lib/data";
import { genCandles } from "@/lib/indicators";

// ─── Hook: harga real-time semua pair ───────────────────────────────────────
export function useLivePrices(pairs, pollMs = 10000) {
  const [prices, setPrices] = useState(() => ({ ...PDATA })); // seed dengan dummy dulu
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    let alive = true;

    async function load() {
      try {
        const data = await fetchAllQuotes(pairs);
        if (!alive) return;

        const merged = { ...PDATA };
        Object.entries(data).forEach(([pair, q]) => {
          if (q) merged[pair] = q;
        });
        setPrices(merged);
        setLoading(false);
        setError(null);
      } catch (e) {
        if (!alive) return;
        setError(e.message);
        setLoading(false);
      }
    }

    load();
    const iv = setInterval(load, pollMs);
    return () => { alive = false; clearInterval(iv); };
  }, [pairs.join(","), pollMs]);

  return { prices, loading, error };
}

// ─── Hook: candle data untuk 1 pair & timeframe ──────────────────────────────
export function useLiveCandles(pair, tf = "5M") {
  const interval    = TF_MAP[tf] || "5min";
  const [candles, setCandles] = useState(() => genCandles(PDATA[pair]?.bid || 1.08, 80));
  const [loading, setLoading] = useState(true);
  const prevKey = useRef("");

  useEffect(() => {
    const key = `${pair}-${interval}`;
    if (prevKey.current === key) return;
    prevKey.current = key;

    let alive = true;
    setLoading(true);

    async function load() {
      const data = await fetchCandles(pair, interval, 80);
      if (!alive) return;
      if (data && data.length > 5) {
        setCandles(data);
      }
      setLoading(false);
    }

    load();

    // Refresh candle setiap 60 detik (hemat kuota)
    const iv = setInterval(load, 60000);
    return () => { alive = false; clearInterval(iv); };
  }, [pair, interval]);

  return { candles, loading };
}

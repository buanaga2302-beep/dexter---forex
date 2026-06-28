import { PDATA, FDATA, KALENDER } from "./data";
import { fmtPrice } from "./indicators";

const KB = {
  salam:       ["halo","hi","hey","pagi","siang","sore","malam","hai","selamat","hello"],
  sinyal:      ["sinyal","signal","beli","jual","buy","sell","entry","masuk","rekomendasi"],
  sltp:        ["sl","tp","stop loss","take profit","stop","target","cut"],
  rsi:         ["rsi","overbought","oversold","jenuh"],
  macd:        ["macd","divergen","momentum"],
  sr:          ["support","resistance","level","sr","s/r"],
  fib:         ["fibonacci","fibo","fib","retracement","38","50","61"],
  lot:         ["lot","ukuran","size","position size","risiko","risk","modal"],
  jam:         ["jam","waktu","session","sesi","london","new york","tokyo","asia"],
  psiko:       ["takut","fear","greed","psikologi","mental","emosi","rugi","kalah"],
  ema:         ["ema","ma","moving average","golden cross","death cross"],
  scalping:    ["scalping","scal","1m","5m","cepat","quick"],
  swing:       ["swing","h1","h4","daily","harian"],
  fundamental: ["fundamental","berita","news","nfp","cpi","fomc","fed","ecb"],
};

export function dexterAnswer(msg, pair) {
  const m = msg.toLowerCase();
  const p = PDATA[pair] || PDATA["EUR/USD"];
  const fmt = v => fmtPrice(v, pair);
  const fd = FDATA[pair];
  const range = p.high - p.low;
  const fib = r => +(p.low + range * r).toFixed(
    pair?.includes("JPY") || pair?.includes("BTC") ? 2 : pair?.includes("XAU") ? 1 : 4
  );

  if (KB.salam.some(k => m.includes(k)))
    return `Halo boss! 👋\n\nSaya DEXTER — asisten AI trading forex kamu.\nCepat, akurat, tanpa koneksi internet!\n\nPair aktif: **${pair}** @ ${fmt(p.bid)}\n\nTopik yang bisa saya bantu:\n• Sinyal & entry point\n• Stop Loss / Take Profit\n• Hitung lot size & risiko\n• Fibonacci & support/resistance\n• Jam trading terbaik\n• Scalping & swing trading\n• Psikologi trading\n\nMau tanya apa, boss? 🚀`;

  if (KB.sinyal.some(k => m.includes(k))) {
    const bias = fd?.bias || "Netral";
    const isBull = bias === "Bullish";
    const atr = range * 0.1;
    return `📊 **Sinyal ${pair}**\n\nHarga: ${fmt(p.bid)}\nBias Fundamental: ${bias} (${fd?.pct || 50}%)\n\n**${isBull ? "⬆ BUY" : "⬇ SELL"} Setup:**\n• Entry: ${fmt(p.bid)}\n• Stop Loss: ${fmt(isBull ? p.bid - atr : p.bid + atr)} (~${Math.round(atr / (p.pip * 10))} pip)\n• TP1: ${fmt(isBull ? p.bid + atr * 1.5 : p.bid - atr * 1.5)} (R:R 1:1.5)\n• TP2: ${fmt(isBull ? p.bid + atr * 2.5 : p.bid - atr * 2.5)} (R:R 1:2.5)\n\n⚠️ Konfirmasi dengan chart sebelum entry!`;
  }

  if (KB.fib.some(k => m.includes(k)))
    return `🌀 **Fibonacci ${pair}**\n\nRange: ${fmt(p.low)} – ${fmt(p.high)}\n\n• 0% (Low):    ${fmt(p.low)}\n• 23.6%:       ${fib(0.236)}\n• 38.2%:       ${fib(0.382)} ← Entry zona 1\n• 50.0%:       ${fib(0.5)}  ← Entry zona 2\n• 61.8%:       ${fib(0.618)} ← Entry kuat\n• 78.6%:       ${fib(0.786)}\n• 100% (High): ${fmt(p.high)}\n\nBeli di 61.8% saat uptrend, jual di 61.8% saat downtrend.`;

  if (KB.sr.some(k => m.includes(k)))
    return `🏗 **Support & Resistance ${pair}**\n\nResistance:\n• R2: ${fmt(p.high + range * 0.08)}\n• R1: ${fmt(p.high)} ← High hari ini\n\nMidpoint: ${fmt((p.high + p.low) / 2)}\n\nSupport:\n• S1: ${fmt(p.low)} ← Low hari ini\n• S2: ${fmt(p.low - range * 0.08)}\n\nStrategi: Jual di resistance + konfirmasi penolakan. Beli di support + konfirmasi pantulan.`;

  if (KB.lot.some(k => m.includes(k)))
    return `💰 **Kalkulator Lot Size**\n\nRumus:\nLot = (Modal × %Risiko) ÷ (SL pip × Nilai Pip)\n\nContoh untuk ${pair}:\n• Modal $1.000 | Risiko 1% = $10\n• SL 10 pip → $10 ÷ (10 × $10) = **0.10 lot**\n• Modal $1.000 | Risiko 2% = $20\n• SL 20 pip → $20 ÷ (20 × $10) = **0.05 lot**\n\nAturan emas: MAKSIMAL 1-2% risiko per trade!\n\nGunakan halaman Risiko untuk hitung otomatis.`;

  if (KB.sltp.some(k => m.includes(k)))
    return `🎯 **SL & TP ${pair}**\n\nHarga sekarang: ${fmt(p.bid)}\nRange hari ini: ${fmt(p.low)} – ${fmt(p.high)}\n\nFibonacci-based:\n• Entry: ${fib(0.618)}\n• SL: ${fib(0.786)} (~${Math.round(range * 0.168 / (p.pip * 10))} pip)\n• TP1: ${fib(0.382)} (R:R 1:1.5)\n• TP2: ${fib(0.236)} (R:R 1:2.5)\n• TP3: ${fmt(p.high)} (R:R 1:4)\n\nTips: Selalu pasang SL sebelum entry!`;

  if (KB.rsi.some(k => m.includes(k)))
    return `📉 **RSI (Relative Strength Index)**\n\n• RSI > 70 = Overbought → Potensi turun\n• RSI < 30 = Oversold → Potensi naik\n• RSI 40-60 = Netral\n\nCara pakai:\n1. RSI < 30 + candle bullish = BELI\n2. RSI > 70 + candle bearish = JUAL\n3. Divergence RSI = sinyal reversal kuat\n\nJangan andalkan RSI saja! Konfirmasi dengan EMA & support/resistance.`;

  if (KB.jam.some(k => m.includes(k)))
    return `⏰ **Jam Trading Terbaik (WIB)**\n\n🌏 Tokyo/Asia: 06:00 – 15:00\nPair: USD/JPY, AUD/USD\nVolatilitas: Rendah\n\n🌍 London: 14:00 – 23:00\nPair: EUR/USD, GBP/USD\nVolatilitas: TINGGI ⚡\n\n🌎 New York: 19:30 – 04:00\nPair: EUR/USD, GBP/USD\nVolatilitas: SANGAT TINGGI ⚡⚡\n\n🔥 **TERBAIK — Overlap London+NY:**\n19:30 – 23:00 WIB\nVolume maksimal, spread ketat, sinyal akurat!\n\nHindari: Senin pagi & Jumat malam.`;

  if (KB.scalping.some(k => m.includes(k)))
    return `⚡ **Scalping ${pair}**\n\nTimeframe: 1M / 5M\nSpread: ${p.spread} pip — ${p.spread <= 2 ? "✅ Oke" : "⚠️ Agak lebar"}\n\nSetup:\n1. EMA 9 cross EMA 21\n2. MACD konfirmasi arah\n3. Entry setelah candle close\n4. SL: 5-7 pip | TP: 10-15 pip\n\nJam terbaik: 14:00-17:00 & 19:30-22:00 WIB\n⚠️ Hindari 30 menit sebelum berita berdampak TINGGI!`;

  if (KB.swing.some(k => m.includes(k)))
    return `📈 **Swing Trading ${pair}**\n\nTimeframe: H1 / H4 / D1\n\nSetup:\n1. Identifikasi trend utama di H4\n2. Pullback ke EMA 21 atau Fibonacci 38-61.8%\n3. Entry di zona: ${fib(0.618)} – ${fib(0.382)}\n4. SL: di bawah swing low terakhir\n5. TP: high/low sebelumnya\n\nTarget: 50-200 pip | Hold: 1-5 hari\nBias sekarang: ${fd?.bias || "Netral"} ${fd?.pct || 50}%`;

  if (KB.psiko.some(k => m.includes(k)))
    return `🧠 **Psikologi Trading**\n\nMusuh terbesar trader:\n\n😱 FEAR → Takut loss, tidak berani entry\n🤑 GREED → Tidak mau cut loss\n\nSolusi:\n✅ Tulis trading plan sebelum entry\n✅ Patuhi SL — tidak boleh dipindah!\n✅ Max rugi per hari = 3-5% modal\n✅ Berhenti trading jika kalah 3x berturut\n✅ Catat semua trade di jurnal\n✅ Review performa mingguan\n\nTrading itu maraton, bukan sprint! 💪`;

  if (KB.fundamental.some(k => m.includes(k)))
    return `📰 **Fundamental ${pair}**\n\nBias: ${fd?.bias || "Netral"} (${fd?.pct || 50}%)\n\n${(fd?.alasan || []).map(a => `• ${a}`).join("\n")}\n\nEvent TINGGI minggu ini:\n${KALENDER.filter(e => e.impact === "HIGH").slice(0, 3).map(e => `• ${e.hari} ${e.waktu} — ${e.negara} ${e.event}`).join("\n")}\n\nStrategi: Cari setup ${fd?.bias === "Bullish" ? "BELI di pullback" : "JUAL di rally"} saat fundamental mendukung.`;

  if (KB.ema.some(k => m.includes(k)))
    return `📊 **EMA (Exponential Moving Average)**\n\n• EMA 9: Sangat cepat (scalping)\n• EMA 21: Cepat (trend pendek)\n• EMA 50: Menengah\n• EMA 200: Lambat (trend utama)\n\nSinyal:\n• EMA 9 cross EMA 21 ke atas = BELI 📈\n• EMA 9 cross EMA 21 ke bawah = JUAL 📉\n• Harga > EMA 200 = Uptrend\n• Harga < EMA 200 = Downtrend\n\nSetup ${pair}: EMA9 ≈ ${fmt(p.bid * 0.9999)} | EMA21 ≈ ${fmt(p.bid * 0.9997)}`;

  return `🤖 Hei boss!\n\nSaya DEXTER, asisten AI forex kamu.\n\nPair aktif: **${pair}** @ ${fmt(p.bid)}\n\nTopik yang bisa saya bantu:\n• sinyal / entry\n• fibonacci & support resistance\n• lot size & risiko\n• scalping / swing trading\n• RSI, MACD, EMA\n• jam trading terbaik\n• psikologi & mental trading\n• fundamental & berita\n\nSilakan tanya, boss! 😊`;
}

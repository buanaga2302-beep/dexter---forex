import Link from "next/link";

export default function NotFound() {
  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:"#F7F8FA", fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" }}>
      <div style={{ fontSize:64, marginBottom:16 }}>🍌</div>
      <div style={{ fontSize:48, fontWeight:800, color:"#0F172A", marginBottom:8 }}>404</div>
      <div style={{ fontSize:18, color:"#475569", marginBottom:4 }}>Halaman tidak ditemukan</div>
      <div style={{ fontSize:14, color:"#94A3B8", marginBottom:32 }}>Halaman yang kamu cari tidak ada atau sudah dipindahkan.</div>
      <Link href="/" style={{
        padding:"12px 28px", background:"#C9A84C", color:"#fff",
        borderRadius:10, fontSize:14, fontWeight:600, textDecoration:"none",
        transition:"background .2s",
      }}>
        ← Kembali ke Dashboard
      </Link>
    </div>
  );
}

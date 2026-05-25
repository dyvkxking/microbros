"use client"
import Link from "next/link"

export default function HowItWorksPage() {
  return (
    <div style={{ minHeight: "100vh", background: "#f7f5f2", fontFamily: "var(--font-inter, 'Inter', sans-serif)" }}>
      <style>{`
        .lp-nav { display: flex; align-items: center; justify-content: space-between; padding: 0 56px; height: 68px; background: rgba(247,245,242,0.9); backdrop-filter: blur(10px); border-bottom: 1px solid #e5e2dd; position: sticky; top: 0; z-index: 100; }
        .lp-nav-logo { font-size: 17px; font-weight: 700; letter-spacing: -0.02em; color: #111; flex: 1; }
        .lp-nav-logo span { color: #25D366; }
        .lp-nav-link { font-size: 14px; color: #555; font-weight: 500; text-decoration: none; }
        .lp-nav-link:hover { color: #111; }
        .lp-nav-actions { display: flex; align-items: center; gap: 12px; flex: 1; justify-content: flex-end; }
        .lp-btn-ghost { font-size: 14px; font-weight: 600; color: #111; padding: 8px 18px; border-radius: 8px; border: none; background: none; text-decoration: none; cursor: pointer; }
        .lp-btn-dark { font-size: 14px; font-weight: 600; color: #fff; background: #111; padding: 9px 22px; border-radius: 8px; border: none; text-decoration: none; }
        .lp-footer { background: #fff; border-top: 1px solid #e5e2dd; padding: 64px 56px; text-align: center; }
      `}</style>

      <nav className="lp-nav">
        <div className="lp-nav-logo"><Link href="/" style={{ textDecoration: "none", color: "inherit" }}>BalasBro<span>.ai</span></Link></div>
        <div className="lp-nav-links">
          <Link href="/" className="lp-nav-link">Beranda</Link>
          <Link href="/use-cases" className="lp-nav-link">Solusi</Link>
          <Link href="/pricing" className="lp-nav-link">Harga</Link>
        </div>
        <div className="lp-nav-actions">
          <Link href="/login" className="lp-btn-ghost">Masuk</Link>
          <Link href="/register" className="lp-btn-dark">Coba Sekarang</Link>
        </div>
      </nav>

      <div style={{ padding: "96px 56px", textAlign: "center", maxWidth: 800, margin: "0 auto" }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", color: "#888", textTransform: "uppercase", marginBottom: 16 }}>Cara Kerja</div>
        <h1 style={{ fontFamily: "var(--font-instrument-serif, serif)", fontSize: "clamp(36px, 5vw, 52px)", fontWeight: 400, lineHeight: 1.1, letterSpacing: "-0.02em", marginBottom: 16 }}>
          Mulai dalam <em style={{ fontStyle: "italic", color: "#3a7a55" }}>3 Langkah Mudah</em>
        </h1>
        <p style={{ fontSize: 17, color: "#666", lineHeight: 1.7 }}>
          Tidak perlu teknisIT expertise. Siapa saja bisa setup dalam hitungan menit.
        </p>
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 56px 96px" }}>
        {[
          { step: "01", title: "Hubungkan WhatsApp Business", desc: "Scan QR code WhatsApp Business Anda. Proses hanya 30 detik.", icon: "📱" },
          { step: "02", title: "Atur Gaya Balas AI", desc: "Beritahu AI tentang produk, harga, dan gaya bahasa yang Anda inginkan.", icon: "⚙️" },
          { step: "03", title: "Aktif dan Nikmati", desc: "AI akan otomatis membalas chat pelanggan 24/7. Anda fokus ke bisnis.", icon: "🎉" },
        ].map((s, i) => (
          <div key={i} style={{ background: "#fff", borderRadius: 16, padding: 40, marginBottom: 24, border: "1px solid #e5e2dd", display: "flex", gap: 32, alignItems: "center" }}>
            <div style={{ fontFamily: "var(--font-instrument-serif, serif)", fontSize: 64, color: "#e0ddd8", lineHeight: 1, flexShrink: 0 }}>{s.step}</div>
            <div style={{ fontSize: 48, flexShrink: 0 }}>{s.icon}</div>
            <div>
              <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>{s.title}</h3>
              <p style={{ fontSize: 15, color: "#777", lineHeight: 1.65 }}>{s.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div style={{ background: "#111", padding: "80px 56px", textAlign: "center" }}>
        <h2 style={{ fontFamily: "var(--font-instrument-serif, serif)", fontSize: "clamp(28px, 4vw, 42px)", color: "#fff", fontWeight: 400, marginBottom: 16 }}>
          Mulai Gunakan BalasBro <em style={{ fontStyle: "italic", color: "#6ee7a0" }}>Sekarang</em>
        </h2>
        <p style={{ color: "#aaa", marginBottom: 32 }}>Gratis untuk memulai. Tanpa kartu kredit.</p>
        <Link href="/register" style={{ display: "inline-block", background: "#fff", color: "#111", fontSize: 15, fontWeight: 700, padding: "14px 32px", borderRadius: 10, textDecoration: "none" }}>
          Daftar Gratis →
        </Link>
      </div>

      <footer className="lp-footer">
        <div style={{ fontSize: 17, fontWeight: 800, color: "#111", marginBottom: 8 }}>BalasBro<span style={{ color: "#25D366" }}>.ai</span></div>
        <p style={{ fontSize: 14, color: "#888", margin: 0 }}>Intelligent Efficiency for Business. © 2026</p>
      </footer>
    </div>
  )
}
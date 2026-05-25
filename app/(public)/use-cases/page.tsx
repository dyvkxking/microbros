"use client"
import Link from "next/link"

export default function UseCasesPage() {
  return (
    <div style={{ minHeight: "100vh", background: "#f7f5f2", fontFamily: "var(--font-inter, 'Inter', sans-serif)" }}>
      <style>{`
        .lp-root { background: #f7f5f2; color: #111; font-family: var(--font-inter, 'Inter', sans-serif); overflow-x: hidden; }
        .lp-nav { display: flex; align-items: center; justify-content: space-between; padding: 0 56px; height: 68px; background: rgba(247,245,242,0.9); backdrop-filter: blur(10px); border-bottom: 1px solid #e5e2dd; position: sticky; top: 0; z-index: 100; }
        .lp-nav-logo { font-size: 17px; font-weight: 700; letter-spacing: -0.02em; color: #111; cursor: pointer; flex: 1; }
        .lp-nav-logo span { color: #25D366; }
        .lp-nav-links { display: flex; align-items: center; gap: 36px; flex: 2; justify-content: center; }
        .lp-nav-link { font-size: 14px; color: #555; font-weight: 500; cursor: pointer; transition: color 0.2s; text-decoration: none; }
        .lp-nav-link:hover { color: #111; }
        .lp-nav-actions { display: flex; align-items: center; gap: 12px; flex: 1; justify-content: flex-end; }
        .lp-btn-ghost { font-size: 14px; font-weight: 600; color: #111; cursor: pointer; padding: 8px 18px; border-radius: 8px; transition: background 0.15s; border: none; background: none; text-decoration: none; }
        .lp-btn-ghost:hover { background: #ede9e3; }
        .lp-btn-dark { font-size: 14px; font-weight: 600; color: #fff; background: #111; cursor: pointer; padding: 9px 22px; border-radius: 8px; transition: opacity 0.15s; border: none; text-decoration: none; }
        .lp-btn-dark:hover { opacity: 0.85; }
        .lp-section { padding: 96px 56px; max-width: 1160px; margin: 0 auto; }
        .lp-section-label { font-size: 11px; font-weight: 700; letter-spacing: 0.12em; color: #888; text-transform: uppercase; margin-bottom: 16px; }
        .lp-footer { background: #fff; border-top: 1px solid #e5e2dd; padding: 64px 56px; text-align: center; }
        .lp-footer-brand-name { font-size: 17px; font-weight: 800; color: #111; margin-bottom: 8px; }
        .lp-footer-brand-name span { color: #25D366; }
      `}</style>

      <nav className="lp-nav">
        <div className="lp-nav-logo">
          <Link href="/">BalasBro<span>.ai</span></Link>
        </div>
        <div className="lp-nav-links">
          <Link href="/" className="lp-nav-link">Beranda</Link>
          <Link href="/solutions" className="lp-nav-link">Solusi</Link>
          <Link href="/pricing" className="lp-nav-link">Harga</Link>
        </div>
        <div className="lp-nav-actions">
          <Link href="/login" className="lp-btn-ghost">Masuk</Link>
          <Link href="/register" className="lp-btn-dark">Coba Sekarang</Link>
        </div>
      </nav>

      <div className="lp-section" style={{ textAlign: "center", paddingTop: 120 }}>
        <div className="lp-section-label">Contoh Bisnis</div>
        <h1 style={{ fontFamily: "var(--font-instrument-serif, serif)", fontSize: "clamp(36px, 5vw, 56px)", fontWeight: 400, lineHeight: 1.1, letterSpacing: "-0.02em", marginBottom: 24 }}>
          Solusi untuk Setiap <em style={{ fontStyle: "italic", color: "#3a7a55" }}>Jenis Bisnis</em>
        </h1>
        <p style={{ fontSize: 18, color: "#666", lineHeight: 1.7, maxWidth: 600, margin: "0 auto 48px" }}>
          BalasBro telah membantu ribuan pelaku bisnis di Indonesia mengotomatisasi respons WhatsApp mereka.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24, maxWidth: 1160, margin: "0 auto", padding: "0 56px 96px" }}>
        {["Toko Online Fashion", "Jasa Pengiriman", "Restoran & Kafe", "Bengkel Motor", "Klinik & Praktik Dokter", "Tour & Travel"].map((biz, i) => (
          <div key={i} style={{ background: "#fff", borderRadius: 16, padding: 32, border: "1px solid #e5e2dd", textAlign: "left" }}>
            <div style={{ width: 48, height: 48, background: "#f0ede8", borderRadius: 12, marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>
              {["👗", "📦", "🍽️", "🏍️", "🏥", "✈️"][i]}
            </div>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>{biz}</h3>
            <p style={{ fontSize: 14, color: "#777", lineHeight: 1.65 }}>
              {[
                "Otomatisasi tanya ukuran, warna, dan stok. AI membalas pertanyaan umum dan mencatat order.",
                "Beritahu nomor resi, cek paket, dan update pengiriman otomatis 24/7.",
                "Kirim menu, terima reservasi, dan konfirmasi pesanan otomatis via WhatsApp.",
                "Jadwalkan service, infokan spare part, dan kirim reminder service berkala.",
                "Kirim hasil lab, jadwalkan appointment, dan reminder obat otomatis.",
                "Kirim itinerary, konfirmasi booking, dan kirim promo paket wisata."
              ][i]}
            </p>
          </div>
        ))}
      </div>

      <div className="lp-section" style={{ textAlign: "center", background: "#fff", borderTop: "1px solid #e5e2dd", borderBottom: "1px solid #e5e2dd" }}>
        <h2 style={{ fontFamily: "var(--font-instrument-serif, serif)", fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 400, marginBottom: 16 }}>
          Siap Tingkatkan Efisiensi Bisnis Anda?
        </h2>
        <p style={{ fontSize: 16, color: "#666", marginBottom: 32 }}>
          Bergabung dengan ribuan bisnis yang sudah menggunakan BalasBro.
        </p>
        <Link href="/register" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#111", color: "#fff", fontSize: 15, fontWeight: 600, padding: "14px 32px", borderRadius: 10, textDecoration: "none" }}>
          Coba Gratis Sekarang →
        </Link>
      </div>

      <footer className="lp-footer">
        <div className="lp-footer-brand-name">BalasBro<span>.ai</span></div>
        <p style={{ fontSize: 14, color: "#888", margin: "8px 0 0" }}>Intelligent Efficiency for Business. © 2026</p>
      </footer>
    </div>
  )
}
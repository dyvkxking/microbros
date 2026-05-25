"use client"
import Link from "next/link"

export default function AboutPage() {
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
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", color: "#888", textTransform: "uppercase", marginBottom: 16 }}>Tentang Kami</div>
        <h1 style={{ fontFamily: "var(--font-instrument-serif, serif)", fontSize: "clamp(36px, 5vw, 52px)", fontWeight: 400, lineHeight: 1.1, letterSpacing: "-0.02em", marginBottom: 16 }}>
          Misi Kami: <em style={{ fontStyle: "italic", color: "#3a7a55" }}>Efisiensi untuk Semua</em>
        </h1>
        <p style={{ fontSize: 17, color: "#666", lineHeight: 1.7 }}>
          Kami percaya bahwa teknologi AI seharusnya bisa digunakan oleh semua bisnis, bukan hanya perusahaan besar. BalasBro lahir dari misi ini.
        </p>
      </div>

      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "0 56px 96px" }}>
        <div style={{ background: "#fff", borderRadius: 16, padding: 48, border: "1px solid #e5e2dd", marginBottom: 24 }}>
          <h2 style={{ fontFamily: "var(--font-instrument-serif, serif)", fontSize: 28, fontWeight: 400, marginBottom: 16 }}>Cerita Kami</h2>
          <p style={{ fontSize: 15, color: "#555", lineHeight: 1.8, marginBottom: 16 }}>
            BalasBro dimulai dari masalah nyata yang kami hadapi sendiri. Sebagai pelaku UMKM di Indonesia, kami mengalami langsung betapa menyitanya membalas chat pelanggan — terutama di jam-jam tidak sibuk, saat akhir pekan, atau saat holidays.
          </p>
          <p style={{ fontSize: 15, color: "#555", lineHeight: 1.8 }}>
            Dari situlah ide BalasBro lahir: membuat AI yang bisa belajar dari gaya komunikasi bisnis kami dan membalas chat secara otomatis — dengan tetap personal dan sesuai karakter brand.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
          {[
            { val: "10rb+", label: "Pengguna Aktif" },
            { val: "1M+", label: "Pesan Dibalas" },
            { val: "99.9%", label: "Uptime" },
            { val: "4.9/5", label: "Rating User" },
          ].map((s, i) => (
            <div key={i} style={{ background: "#fff", borderRadius: 12, padding: 24, border: "1px solid #e5e2dd", textAlign: "center" }}>
              <div style={{ fontSize: 32, fontWeight: 700, color: "#111" }}>{s.val}</div>
              <div style={{ fontSize: 13, color: "#888" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <footer className="lp-footer">
        <div style={{ fontSize: 17, fontWeight: 800, color: "#111", marginBottom: 8 }}>BalasBro<span style={{ color: "#25D366" }}>.ai</span></div>
        <p style={{ fontSize: 14, color: "#888", margin: 0 }}>Intelligent Efficiency for Business. © 2026</p>
      </footer>
    </div>
  )
}
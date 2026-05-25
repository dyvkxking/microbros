"use client"
import Link from "next/link"

export default function ContactPage() {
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
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", color: "#888", textTransform: "uppercase", marginBottom: 16 }}>Kontak</div>
        <h1 style={{ fontFamily: "var(--font-instrument-serif, serif)", fontSize: "clamp(36px, 5vw, 52px)", fontWeight: 400, lineHeight: 1.1, letterSpacing: "-0.02em", marginBottom: 16 }}>
          Hubungi <em style={{ fontStyle: "italic", color: "#3a7a55" }}>Kami</em>
        </h1>
        <p style={{ fontSize: 17, color: "#666", lineHeight: 1.7 }}>
          Punya pertanyaan atau butuh bantuan? Tim kami siap membantu Anda.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24, maxWidth: 900, margin: "0 auto", padding: "0 56px 96px" }}>
        <div style={{ background: "#fff", borderRadius: 16, padding: 36, border: "1px solid #e5e2dd" }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 24 }}>Kirim Pesan</h3>
          <form onSubmit={(e) => e.preventDefault()} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Nama</label>
              <input type="text" placeholder="Nama lengkap" required style={{ width: "100%", padding: "12px 16px", borderRadius: 10, border: "1.5px solid #e5e2dd", fontSize: 14, outline: "none", boxSizing: "border-box" }} />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Email</label>
              <input type="email" placeholder="nama@email.com" required style={{ width: "100%", padding: "12px 16px", borderRadius: 10, border: "1.5px solid #e5e2dd", fontSize: 14, outline: "none", boxSizing: "border-box" }} />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Pesan</label>
              <textarea placeholder="Ceritakan kebutuhan Anda..." rows={4} required style={{ width: "100%", padding: "12px 16px", borderRadius: 10, border: "1.5px solid #e5e2dd", fontSize: 14, outline: "none", resize: "vertical", boxSizing: "border-box" }} />
            </div>
            <button type="submit" style={{ background: "#111", color: "#fff", fontSize: 14, fontWeight: 600, padding: "12px 24px", borderRadius: 10, border: "none", cursor: "pointer" }}>
              Kirim Pesan
            </button>
          </form>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {[
            { icon: "💬", title: "Live Chat", desc: "Chat langsung dengan tim kami di app.balasbro.ai" },
            { icon: "📧", title: "Email", desc: "support@balasbro.ai (respon dalam 24 jam)" },
            { icon: "📱", title: "WhatsApp", desc: "+62 812-xxxx-xxxx (Jam kerja: 9-17 WIB)" },
          ].map((c, i) => (
            <div key={i} style={{ background: "#fff", borderRadius: 16, padding: 24, border: "1px solid #e5e2dd", display: "flex", gap: 16, alignItems: "center" }}>
              <div style={{ fontSize: 32 }}>{c.icon}</div>
              <div>
                <h4 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{c.title}</h4>
                <p style={{ fontSize: 13, color: "#777" }}>{c.desc}</p>
              </div>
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
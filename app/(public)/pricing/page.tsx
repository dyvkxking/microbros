"use client"
import Link from "next/link"

const plans = [
  { name: "Gratis", price: "Rp 0", period: "/bulan", features: ["50 pesan/bulan", "1 WhatsApp", "AI Basic", "Dashboard"], cta: "Mulai Gratis", highlight: false },
  { name: "Pro", price: "Rp 199rb", period: "/bulan", features: ["5.000 pesan/bulan", "3 WhatsApp", "AI Advanced", "Auto-Order", "Priority Support"], cta: "Berlangganan", highlight: true },
  { name: "Enterprise", price: "Custom", period: "", features: ["Pesan unlimited", "WhatsApp unlimited", "AI Custom", "API Access", "Dedicated Support"], cta: "Hubungi Sales", highlight: false },
]

export default function PricingPage() {
  return (
    <div style={{ minHeight: "100vh", background: "#f7f5f2", fontFamily: "var(--font-inter, 'Inter', sans-serif)" }}>
      <style>{`
        .lp-nav { display: flex; align-items: center; justify-content: space-between; padding: 0 56px; height: 68px; background: rgba(247,245,242,0.9); backdrop-filter: blur(10px); border-bottom: 1px solid #e5e2dd; position: sticky; top: 0; z-index: 100; }
        .lp-nav-logo { font-size: 17px; font-weight: 700; letter-spacing: -0.02em; color: #111; flex: 1; }
        .lp-nav-logo span { color: #25D366; }
        .lp-nav-links { display: flex; align-items: center; gap: 36px; flex: 2; justify-content: center; }
        .lp-nav-link { font-size: 14px; color: #555; font-weight: 500; text-decoration: none; }
        .lp-nav-link:hover { color: #111; }
        .lp-nav-actions { display: flex; align-items: center; gap: 12px; flex: 1; justify-content: flex-end; }
        .lp-btn-ghost { font-size: 14px; font-weight: 600; color: #111; padding: 8px 18px; border-radius: 8px; border: none; background: none; text-decoration: none; cursor: pointer; }
        .lp-btn-ghost:hover { background: #ede9e3; }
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
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", color: "#888", textTransform: "uppercase", marginBottom: 16 }}>Harga</div>
        <h1 style={{ fontFamily: "var(--font-instrument-serif, serif)", fontSize: "clamp(36px, 5vw, 52px)", fontWeight: 400, lineHeight: 1.1, letterSpacing: "-0.02em", marginBottom: 16 }}>
          Pilih Paket yang <em style={{ fontStyle: "italic", color: "#3a7a55" }}>Tepat untuk Anda</em>
        </h1>
        <p style={{ fontSize: 17, color: "#666", lineHeight: 1.7 }}>Mulai gratis, upgrade kapan saja. Tanpa biaya tersembunyi.</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24, maxWidth: 1000, margin: "0 auto", padding: "0 56px 96px" }}>
        {plans.map((plan, i) => (
          <div key={i} style={{ background: plan.highlight ? "#111" : "#fff", borderRadius: 16, padding: 36, border: plan.highlight ? "none" : "1px solid #e5e2dd", textAlign: "center", transform: plan.highlight ? "scale(1.05)" : "none" }}>
            {plan.highlight && <div style={{ fontSize: 11, fontWeight: 700, color: "#6ee7a0", letterSpacing: "0.1em", marginBottom: 12 }}>PALING POPULER</div>}
            <h3 style={{ fontSize: 20, fontWeight: 700, color: plan.highlight ? "#fff" : "#111", marginBottom: 8 }}>{plan.name}</h3>
            <div style={{ fontSize: 36, fontWeight: 700, color: plan.highlight ? "#fff" : "#111", marginBottom: 4 }}>{plan.price}</div>
            <div style={{ fontSize: 13, color: plan.highlight ? "#aaa" : "#888", marginBottom: 24 }}>{plan.period}</div>
            <ul style={{ listStyle: "none", padding: 0, margin: "0 0 32px", textAlign: "left" }}>
              {plan.features.map((f, j) => (
                <li key={j} style={{ fontSize: 14, color: plan.highlight ? "#ddd" : "#555", padding: "8px 0", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                  ✓ {f}
                </li>
              ))}
            </ul>
            <Link href="/register" style={{ display: "block", background: plan.highlight ? "#fff" : "#111", color: plan.highlight ? "#111" : "#fff", fontSize: 14, fontWeight: 600, padding: "12px 24px", borderRadius: 10, textDecoration: "none" }}>
              {plan.cta}
            </Link>
          </div>
        ))}
      </div>

      <footer className="lp-footer">
        <div style={{ fontSize: 17, fontWeight: 800, color: "#111", marginBottom: 8 }}>BalasBro<span style={{ color: "#25D366" }}>.ai</span></div>
        <p style={{ fontSize: 14, color: "#888", margin: 0 }}>Intelligent Efficiency for Business. © 2026</p>
      </footer>
    </div>
  )
}
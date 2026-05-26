import Link from "next/link"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="px-6 py-4 border-b border-border bg-card">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span className="text-lg font-semibold text-on-surface" style={{ fontFamily: "Instrument Serif, serif" }}>
              BalasBro.ai
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/about" className="text-sm text-on-surface-variant hover:text-on-surface transition-colors">About</Link>
            <Link href="/pricing" className="text-sm text-on-surface-variant hover:text-on-surface transition-colors">Pricing</Link>
            <Link href="/login" className="px-4 py-2 text-sm text-primary hover:text-primary-600 font-medium transition-colors">
              Sign in
            </Link>
            <Link href="/register" className="px-4 py-2 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors">
              Get started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 py-20 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-full text-primary text-sm font-medium mb-6">
          AI-Powered Customer Service for Indonesian MSMEs
        </div>
        <h1 className="text-5xl font-semibold text-on-surface leading-tight mb-6" style={{ fontFamily: "Instrument Serif, serif" }}>
          Balas Pesan WhatsApp<br />Dengan AI, Tidak Perlu Ribet
        </h1>
        <p className="text-lg text-on-surface-variant max-w-2xl mx-auto mb-8">
          Otomatis balas chat pelanggan, klasifikasi pesanan, dan kelola order — semua dari satu dashboard. Dirancang untuk bisnis Indonesia.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link href="/register" className="px-6 py-3 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors">
            Mulai Gratis
          </Link>
          <Link href="/how-it-works" className="px-6 py-3 border border-border hover:bg-accent text-on-surface text-sm font-medium rounded-lg transition-colors">
            Lihat Cara Kerja
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="bg-card border-t border-border py-16">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-2xl font-semibold text-on-surface text-center mb-12" style={{ fontFamily: "Instrument Serif, serif" }}>
            Fitur Unggulan
          </h2>
          <div className="grid grid-cols-3 gap-8">
            {[
              {
                title: "Auto-Reply AI",
                description: "Balas chat pelanggan secara otomatis dengan AI yang memahami konteks percakapan.",
                icon: (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-primary">
                    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ),
              },
              {
                title: "Ekstrak Pesanan",
                description: "AI secara otomatis mendeteksi dan membuat pesanan dari chat pelanggan.",
                icon: (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-primary">
                    <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ),
              },
              {
                title: "Klasifikasi Pesan",
                description: "Kategori pesan otomatis: Order, Komplain, Pertanyaan, atau Follow-up.",
                icon: (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-primary">
                    <path d="M4 4h16v16H4zM9 9h6M9 13h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ),
              },
            ].map((f, i) => (
              <div key={i} className="text-center">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  {f.icon}
                </div>
                <h3 className="text-base font-semibold text-on-surface mb-2">{f.title}</h3>
                <p className="text-sm text-on-surface-variant">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 py-16 text-center">
        <h2 className="text-2xl font-semibold text-on-surface mb-4" style={{ fontFamily: "Instrument Serif, serif" }}>
          Siap automate customer service Anda?
        </h2>
        <p className="text-on-surface-variant mb-6">Mulai gratis, upgrade kapan saja.</p>
        <Link href="/register" className="inline-block px-6 py-3 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors">
          Daftar Sekarang
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-primary flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span className="text-sm font-semibold text-on-surface">BalasBro.ai</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/about" className="text-xs text-muted-foreground hover:text-on-surface">About</Link>
            <Link href="/pricing" className="text-xs text-muted-foreground hover:text-on-surface">Pricing</Link>
            <Link href="/contact" className="text-xs text-muted-foreground hover:text-on-surface">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
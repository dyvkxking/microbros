import Link from "next/link"
import dynamic from "next/dynamic"

const NavBar = dynamic(() => import("@/components/landing/nav-bar").then((m) => m.NavBar), {
  ssr: true,
  loading: () => <div className="h-16 bg-white" />,
})

const features = [
  {
    title: "Smart Inbox",
    description: "Kelola semua percakapan WhatsApp dari satu inbox yang terorganisir. Tidak ada lagi chat yang terlewat.",
    accent: "#3a7a55",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
      </svg>
    ),
  },
  {
    title: "AI Auto-Reply",
    description: "Balas pesan pelanggan secara otomatis dengan AI yang natural dan sesuai konteks percakapan.",
    accent: "#795900",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a10 10 0 1010 10H12V2z" />
        <path d="M12 2a10 10 0 01-10 10" />
      </svg>
    ),
  },
  {
    title: "Order Extraction",
    description: "AI mendeteksi detail pesanan dari chat dan buat pesanan baru secara otomatis ke sistem Anda.",
    accent: "#3a7a55",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
  },
  {
    title: "Intent Classification",
    description: "Pesan dikategorikan otomatis: Order, Komplain, Pertanyaan, atau Follow-up.",
    accent: "#795900",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 4h16v16H4zM9 9h6M9 13h6" />
      </svg>
    ),
  },
  {
    title: "Multi-Channel",
    description: "Kelola beberapa nomor WhatsApp dari satu dashboard. Cocok untuk bisnis dengan banyak channel.",
    accent: "#3a7a55",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <path d="M8 21h8M12 17v4" />
      </svg>
    ),
  },
  {
    title: "Team Collaboration",
    description: "Kelola agent, assign percakapan, dan monitor performa tim dengan mudah.",
    accent: "#795900",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
      </svg>
    ),
  },
]

export default function ProductPage() {
  return (
    <div className="min-h-screen bg-[#fafaf8]">
      <NavBar />

      {/* Hero */}
      <section className="pt-24 pb-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#3a7a55]/10 text-[#3a7a55] text-xs font-medium mb-6">
            Fitur Lengkap
          </div>
          <h1
            className="text-4xl md:text-5xl font-semibold text-[#111] mb-4 leading-tight"
            style={{ fontFamily: "var(--font-outfit)" }}
          >
            Semua yang Anda butuhkan
 <br />
<span className="text-[#3a7a55]">dalam satu platform</span>
          </h1>
          <p className="text-lg text-[#8a8580] max-w-2xl mx-auto">
            Dari support hingga sales, BalasBro.ai automate seluruh customer journey Anda secara otomatis.
          </p>
        </div>
      </section>

      {/* Bento grid */}
      <section className="pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {features.map((f, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-[#e5e2dd] p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                  style={{ backgroundColor: f.accent + "15" }}
                >
                  <div style={{ color: f.accent }}>{f.icon}</div>
                </div>
                <h3
                  className="text-base font-semibold text-[#111] mb-2"
                  style={{ fontFamily: "var(--font-outfit)" }}
                >
                  {f.title}
                </h3>
                <p className="text-sm text-[#8a8580] leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6" style={{ background: "linear-gradient(135deg, #004526 0%, #0a2f1f 100%)" }}>
        <div className="max-w-2xl mx-auto text-center">
          <h2
            className="text-3xl font-semibold text-white mb-4"
            style={{ fontFamily: "var(--font-outfit)" }}
          >
            Siap automate customer service Anda?
          </h2>
          <p className="text-white/70 mb-8">
            Gratis 14 hari • Tidak perlu kartu kredit • Setup dalam 15 menit
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-6 py-3 bg-white text-[#3a7a55] font-semibold rounded-lg hover:bg-white/90 transition-colors"
          >
            Mulai Gratis Sekarang
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </section>
    </div>
  )
}

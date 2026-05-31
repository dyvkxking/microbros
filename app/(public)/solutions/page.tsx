import Link from "next/link"
import dynamic from "next/dynamic"

const NavBar = dynamic(() => import("@/components/landing/nav-bar").then((m) => m.NavBar), {
  ssr: true,
  loading: () => <div className="h-16 bg-white" />,
})

const solutions = [
  {
    title: "Retail& E-Commerce",
    description: "Otomatisasi respons untuk pertanyaan produk, order, dan tracking pengiriman. Tingkatkan conversion dengan respon cepat.",
    accent: "#3a7a55",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0" />
      </svg>
    ),
  },
  {
    title: "Food & Beverage",
    description: "Kelola reservasi, pesanan, dan inquiry menu dengan AI. Berikan pengalaman pesan yang seamless ke pelanggan.",
    accent: "#795900",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8h1a4 4 0 010 8h-1M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8zM6 1v3M10 1v3M14 1v3" />
      </svg>
    ),
  },
  {
    title: "Healthcare",
    description: "Booking appointment, reminder, dan informasi layanan kesehatan. AI menangani pertanyaan umum 24/7.",
    accent: "#3a7a55",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
      </svg>
    ),
  },
  {
    title: "Finance & Banking",
    description: "Informasi produk, status aplikasi, dan layanan pelanggan 24/7. Kurangi beban CS dengan automation.",
    accent: "#795900",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
      </svg>
    ),
  },
]

export default function SolutionsPage() {
  return (
    <div className="min-h-screen bg-[#fafaf8]">
      <NavBar />

      {/* Hero */}
      <section className="pt-24 pb-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#3a7a55]/10 text-[#3a7a55] text-xs font-medium mb-6">
            Solusi per Industri
          </div>
          <h1
            className="text-4xl md:text-5xl font-semibold text-[#111] mb-4 leading-tight"
            style={{ fontFamily: "var(--font-outfit)" }}
          >
            Didesain untuk{" "}
            <span className="text-[#3a7a55]">bisnis di Indonesia</span>
          </h1>
          <p className="text-lg text-[#8a8580] max-w-2xl mx-auto">
            BalasBro.ai bisa disesuaikan untuk berbagai industri. Automate customer service sesuai kebutuhan bisnis Anda.
          </p>
        </div>
      </section>

      {/* Solutions grid */}
      <section className="pb-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {solutions.map((sol, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-[#e5e2dd] p-6 flex gap-5 shadow-sm hover:shadow-md transition-shadow"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: sol.accent + "15" }}
                >
                  <div style={{ color: sol.accent }}>{sol.icon}</div>
                </div>
                <div>
                  <h3
                    className="text-lg font-semibold text-[#111] mb-2"
                    style={{ fontFamily: "var(--font-outfit)" }}
                  >
                    {sol.title}
                  </h3>
                  <p className="text-sm text-[#8a8580] leading-relaxed">{sol.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Fallback CTA */}
          <div className="mt-10 text-center">
            <p className="text-sm text-[#8a8580] mb-4">Industri Anda tidak ada di list?</p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#e5e2dd] text-[#404942] text-sm font-medium rounded-lg hover:bg-[#f5f4f0] transition-colors"
            >
              Hubungi kami
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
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

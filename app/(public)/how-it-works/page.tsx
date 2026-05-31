import Link from "next/link"
import dynamic from "next/dynamic"

const NavBar = dynamic(() => import("@/components/landing/nav-bar").then((m) => m.NavBar), {
  ssr: true,
  loading: () => <div className="h-16 bg-white" />,
})

const steps = [
  {
    number: "01",
    title: "Connect WhatsApp",
    description: "Hubungkan nomor WhatsApp Business Anda ke BalasBro.ai dalam hitungan menit. Tanpa coding.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
      </svg>
    ),
  },
  {
    number: "02",
    title: "AI Menerima Pesan",
    description: "Ketika pelanggan mengirim pesan, AI langsung menganalisis dan mengklasifikasikan intent secara otomatis.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a10 10 0 1010 10H12V2z" />
        <path d="M12 2a10 10 0 01-10 10" />
      </svg>
    ),
  },
  {
    number: "03",
    title: "Auto-Reply atau Eskalasi",
    description: "AI membalas secara otomatis untuk pertanyaan umum, atau mengeskalasi ke tim Anda untuk kasus kompleks.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    ),
  },
  {
    number: "04",
    title: "Order Terbuat Otomatis",
    description: "Untuk pesan order, AI mengekstrak detail dan membuat pesanan secara otomatis ke sistem Anda.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
  },
]

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-[#fafaf8]">
      <NavBar />

      {/* Hero */}
      <section className="pt-24 pb-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#3a7a55]/10 text-[#3a7a55] text-xs font-medium mb-6">
            Cara Kerja
          </div>
          <h1
            className="text-4xl md:text-5xl font-semibold text-[#111] mb-4 leading-tight"
            style={{ fontFamily: "var(--font-outfit)" }}
          >
            Mulai dari nol sampai{" "}
            <span className="text-[#3a7a55]">automation penuh</span>
          </h1>
          <p className="text-lg text-[#8a8580] max-w-2xl mx-auto">
            Dalam 4 langkah sederhana, customer service bisnis Anda sudah berjalan otomatis.
          </p>
        </div>
      </section>

      {/* Steps — horizontal timeline */}
      <section className="pb-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {steps.map((step, i) => (
              <div key={i} className="relative flex flex-col items-center text-center">
                {/* Connector line (hidden on last) */}
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-6 left-[60%] right-0 h-px bg-[#e5e2dd]" />
                )}

                {/* Number circle */}
                <div className="relative w-12 h-12 rounded-full bg-[#3a7a55] flex items-center justify-center mb-5 z-10">
                  <span
                    className="text-sm font-bold text-white"
                    style={{ fontFamily: "var(--font-outfit)" }}
                  >
                    {step.number}
                  </span>
                </div>

                <h3
                  className="text-base font-semibold text-[#111] mb-2"
                  style={{ fontFamily: "var(--font-outfit)" }}
                >
                  {step.title}
                </h3>
                <p className="text-sm text-[#8a8580] leading-relaxed">{step.description}</p>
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

import Link from "next/link"

export default function UseCasesPage() {
  const useCases = [
    {
      title: "Otomatisasi客服",
      description: "Balas pertanyaan umum seperti jam operasional, lokasi, dan info produk secara otomatis.",
    },
    {
      title: "Ekstrak Order",
      description: "AI mendeteksi \"mau pesan 2 Product A\" dan langsung buat pesanan di sistem.",
    },
    {
      title: "Klasifikasi Intent",
      description: "Pesan dikategorikan: Order, Komplain, Pertanyaan, Follow-up untuk routing yang tepat.",
    },
    {
      title: "Escalation Otomatis",
      description: "Komplain dan masalah kompleks langsung di-escalate ke owner atau admin.",
    },
    {
      title: "Follow-up Order",
      description: "Kirim update pengiriman dan minta review setelah order selesai.",
    },
    {
      title: "Bulk Broadcast",
      description: "Kirim promo atau announcement ke semua customer sekaligus.",
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}

      <div className="max-w-6xl mx-auto px-6 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-semibold text-on-surface mb-4" style={{ fontFamily: "var(--font-outfit)" }}>Use Cases</h1>
          <p className="text-lg text-on-surface-variant max-w-2xl mx-auto">
            Berbagai cara BalasBro.ai bisa membantu bisnis Anda.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {useCases.map((uc, i) => (
            <div key={i} className="bg-card rounded-xl border border-border p-6">
              <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center mb-4">
                <span className="text-primary font-semibold text-sm">{i + 1}</span>
              </div>
              <h3 className="text-base font-semibold text-on-surface mb-2" style={{ fontFamily: "var(--font-outfit)" }}>
                {uc.title}
              </h3>
              <p className="text-sm text-on-surface-variant">{uc.description}</p>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link href="/register" className="inline-block px-6 py-3 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors">
            Mulai Sekarang
          </Link>
        </div>
      </div>
    </div>
  )
}
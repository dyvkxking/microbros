import Link from "next/link"

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}

      <div className="max-w-4xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-semibold text-on-surface mb-6" style={{ fontFamily: "var(--font-outfit)" }}>About BalasBro.ai</h1>
        <div className="prose prose-lg text-on-surface-variant space-y-6">
          <p>
            BalasBro.ai adalah platform AI-powered customer service yang dirancang khusus untuk UMKM Indonesia. Kami memahami bahwa mengelola chat WhatsApp dari banyak pelanggan bisa sangat melelahkan.
          </p>
          <p>
            Dengan BalasBro.ai, Anda bisa автоматизи responses, extract orders from conversations, dan mengelola semua chat pelanggan dari satu dashboard yang mudah digunakan.
          </p>
          <h2 className="text-2xl font-semibold text-on-surface" style={{ fontFamily: "var(--font-outfit)" }}>Our Mission</h2>
          <p>
            Memberdayakan UMKM Indonesia dengan teknologi AI yang membuat customer service jadi lebih efisien, sehingga bisnis bisa fokus pada hal yang lebih penting.
          </p>
          <h2 className="text-2xl font-semibold text-on-surface" style={{ fontFamily: "var(--font-outfit)" }}>Built with love in Indonesia</h2>
          <p>
            BalasBro.ai dibuat oleh tim yang paham banget kebutuhan bisnis di Indonesia. Kami percaya teknologi AI seharusnya accessible untuk semua jenis bisnis, bukan cuma perusahaan besar.
          </p>
        </div>
        <div className="mt-12 text-center">
          <Link href="/register" className="px-6 py-3 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors">
            Get Started
          </Link>
        </div>
      </div>
    </div>
  )
}
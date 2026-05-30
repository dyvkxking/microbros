import Link from "next/link"
import { Separator } from "@/components/ui/separator"

const footerLinks = {
  product: {
    title: "Produk",
    links: [
      { label: "Fitur", href: "/product" },
      { label: "Cara Kerja", href: "#cara-kerja-solusi" },
      { label: "Solusi", href: "#cara-kerja-solusi" },
      { label: "Integrations", href: "/integrations" },
    ],
  },
  company: {
    title: "Perusahaan",
    links: [
      { label: "Tentang", href: "/about" },
      { label: "Blog", href: "/blog" },
      { label: "Karir", href: "/careers" },
      { label: "Kontak", href: "/contact" },
    ],
  },
  resources: {
    title: "Resources",
    links: [
      { label: "Documentation", href: "/docs" },
      { label: "Help Center", href: "/help" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
    ],
  },
}

export function Footer() {
  return (
    <footer className="bg-[#111c25] text-white/70">
      <div className="max-w-6xl mx-auto px-6 py-16">
        <div className="flex flex-col items-center justify-center text-center mb-12">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 mb-6">
            <span
              className="text-2xl font-semibold text-white"
              style={{ fontFamily: "Instrument Serif, serif" }}
            >
              BalasBro<span className="text-[#25D366]">.ai</span>
            </span>
          </Link>
          <p className="text-sm text-white/50 leading-relaxed max-w-sm">
            AI-powered customer service platform untuk bisnis Indonesia.
            Otomatis, cepat, dan mudah digunakan.
          </p>
        </div>

        <Separator className="bg-white/10 mb-8" />

        <div className="text-center">
          <p className="text-xs text-white/40">
            © 2026 BalasBro.ai. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
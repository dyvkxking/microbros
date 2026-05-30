"use client"

import * as React from "react"
import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

const mainFeatures = [
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
    title: "Inbox Terpusat",
    description: "Kelola semua pesan dari berbagai nomor WA dan tim dalam satu dashboard yang intuitif.",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 2L11 13" />
        <path d="M22 2l-7 20-4-9-9-4 20-7z" />
      </svg>
    ),
    title: "Broadcast Messages",
    description: "Kirim pesan massal ke ribuan pelanggan dengan personalisasi untuk boost penjualan.",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
    ),
    title: "Integrasi API",
    description: "Hubungkan dengan sistem CRM, ERP, atau database internal yang sudah Anda gunakan.",
  },
]

const supportFeatures = [
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a3 3 0 00-3 3v7a3 3 0 006 0V5a3 3 0 00-3-3z" />
        <path d="M19 10v2a7 7 0 01-14 0v-2" />
        <line x1="12" y1="19" x2="12" y2="22" />
      </svg>
    ),
    title: "Auto-Reply 24/7",
    description: "Balas chat otomatiseven saat Anda tidur. AI menangani pertanyaan umum instantly.",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" />
        <line x1="7" y1="7" x2="7.01" y2="7" />
      </svg>
    ),
    title: "Klasifikasi Intent",
    description: "Otomatis kategorikan pesan: Order, Komplain, Pertanyaan, atau Follow-up.",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
    title: "Escalation Rules",
    description: "Komplain kritis otomatis diteruskan ke tim Anda via Telegram atau email.",
  },
]

const salesFeatures = [
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    ),
    title: "Ekstrak Pesanan",
    description: "AI mendeteksi kata kunci order dan buat pesanan baru secara otomatis.",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12,6 12,12 16,14" />
      </svg>
    ),
    title: "Follow-up Otomatis",
    description: "Reminder pengiriman,konfirmasi pembayaran, dan review — semuanya otomatis.",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    ),
    title: "Growth Analytics",
    description: "Lacak conversion rate, response time, dan revenue yang dihasilkan AI.",
  },
]

function FeatureCard({
  icon,
  title,
  description,
  delay,
  visible,
}: {
  icon: React.ReactNode
  title: string
  description: string
  delay: number
  visible: boolean
}) {
  return (
    <div
      className={cn(
        "flex gap-4 p-4 rounded-xl transition-all duration-500",
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      )}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="shrink-0 w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-white/80">
        {icon}
      </div>
      <div>
        <h3 className="text-base font-semibold text-white mb-1">{title}</h3>
        <p className="text-sm text-white/70">{description}</p>
      </div>
    </div>
  )
}

export function FeatureSplitGrid() {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = React.useState(false)
  const [activeTab, setActiveTab] = React.useState<"fitur" | "cara-kerja" | "solusi">("fitur")

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true) },
      { threshold: 0.1 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section ref={ref} id="cara-kerja-solusi" className="py-20 bg-[#fafaf8]">
      <div className="max-w-4xl mx-auto px-6">
        {/* Section header */}
        <div className="text-center mb-12">
          <p
            className={cn(
              "text-sm font-medium text-primary mb-3 uppercase tracking-wider transition-all duration-500",
              visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
          >
            Keunggulan BalasBro
          </p>
          <h2
            className={cn(
              "text-3xl font-semibold text-on-surface mb-8 transition-all duration-500 delay-100",
              visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
            style={{ fontFamily: "Instrument Serif, serif" }}
          >
            Semua yang Anda butuhkan dalam satu platform
          </h2>
          
          {/* Custom Tabs Header */}
          <div 
            className={cn(
              "inline-flex items-center p-1.5 bg-[#e5e2dd] rounded-2xl transition-all duration-500 delay-200",
              visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
          >
            <button
              onClick={() => setActiveTab("fitur")}
              className={cn(
                "relative px-8 py-3 text-sm font-semibold rounded-xl transition-all duration-300",
                activeTab === "fitur" ? "text-primary shadow-sm" : "text-[#8a8580] hover:text-[#404942]"
              )}
            >
              {activeTab === "fitur" && (
                <div className="absolute inset-0 bg-white rounded-xl shadow-sm transition-all duration-300" style={{ zIndex: -1 }} />
              )}
              Fitur Utama
            </button>
            <button
              onClick={() => setActiveTab("cara-kerja")}
              className={cn(
                "relative px-8 py-3 text-sm font-semibold rounded-xl transition-all duration-300",
                activeTab === "cara-kerja" ? "text-primary shadow-sm" : "text-[#8a8580] hover:text-[#404942]"
              )}
            >
              {activeTab === "cara-kerja" && (
                <div className="absolute inset-0 bg-white rounded-xl shadow-sm transition-all duration-300" style={{ zIndex: -1 }} />
              )}
              Cara Kerja
            </button>
            <button
              onClick={() => setActiveTab("solusi")}
              className={cn(
                "relative px-8 py-3 text-sm font-semibold rounded-xl transition-all duration-300",
                activeTab === "solusi" ? "text-primary shadow-sm" : "text-[#8a8580] hover:text-[#404942]"
              )}
            >
              {activeTab === "solusi" && (
                <div className="absolute inset-0 bg-white rounded-xl shadow-sm transition-all duration-300" style={{ zIndex: -1 }} />
              )}
              Solusi
            </button>
          </div>
        </div>

        {/* Tab Content with animations */}
        <div className="relative min-h-[400px]">
          {/* Fitur Panel */}
          <div
            className={cn(
              "absolute inset-0 transition-all duration-500 rounded-2xl p-8",
              activeTab === "fitur" 
                ? "opacity-100 translate-x-0 z-10 pointer-events-auto" 
                : "opacity-0 -translate-x-8 z-0 pointer-events-none"
            )}
            style={{ background: "linear-gradient(135deg, #1f2937 0%, #111827 100%)" }}
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-white/60 uppercase tracking-wider">Fitur Utama</p>
                <h3 className="text-2xl font-semibold text-white" style={{ fontFamily: "Instrument Serif, serif" }}>Platform Komprehensif</h3>
              </div>
            </div>

            <div className="space-y-4">
              {mainFeatures.map((f, i) => (
                <FeatureCard key={f.title} {...f} delay={activeTab === "fitur" ? 100 + i * 100 : 0} visible={activeTab === "fitur"} />
              ))}
            </div>
          </div>

          {/* Cara Kerja Panel (mapped to Support/How it works) */}
          <div
            className={cn(
              "absolute inset-0 transition-all duration-500 rounded-2xl p-8",
              activeTab === "cara-kerja" 
                ? "opacity-100 translate-x-0 z-10 pointer-events-auto" 
                : activeTab === "fitur" 
                  ? "opacity-0 translate-x-8 z-0 pointer-events-none" 
                  : "opacity-0 -translate-x-8 z-0 pointer-events-none"
            )}
            style={{ background: "linear-gradient(135deg, #2b3d4f 0%, #1a2733 100%)" }}
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <path d="M12 2a3 3 0 00-3 3v7a3 3 0 006 0V5a3 3 0 00-3-3z" />
                  <path d="M19 10v2a7 7 0 01-14 0v-2" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-white/60 uppercase tracking-wider">Bagaimana Sistem Bekerja</p>
                <h3 className="text-2xl font-semibold text-white" style={{ fontFamily: "Instrument Serif, serif" }}>Automated 24/7 Support</h3>
              </div>
            </div>

            <div className="space-y-4">
              {supportFeatures.map((f, i) => (
                <FeatureCard key={f.title} {...f} delay={activeTab === "cara-kerja" ? 100 + i * 100 : 0} visible={activeTab === "cara-kerja"} />
              ))}
            </div>
          </div>

          {/* Solusi Panel (mapped to Sales/Solutions) */}
          <div
            className={cn(
              "absolute inset-0 transition-all duration-500 rounded-2xl p-8",
              activeTab === "solusi" 
                ? "opacity-100 translate-x-0 z-10 pointer-events-auto" 
                : "opacity-0 translate-x-8 z-0 pointer-events-none"
            )}
            style={{ background: "linear-gradient(135deg, #144a2d 0%, #0a2f1f 100%)" }}
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-white/60 uppercase tracking-wider">Solusi Bisnis</p>
                <h3 className="text-2xl font-semibold text-white" style={{ fontFamily: "Instrument Serif, serif" }}>Sales & Conversions</h3>
              </div>
            </div>

            <div className="space-y-4">
              {salesFeatures.map((f, i) => (
                <FeatureCard key={f.title} {...f} delay={activeTab === "solusi" ? 100 + i * 100 : 0} visible={activeTab === "solusi"} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
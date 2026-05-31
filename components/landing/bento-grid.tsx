"use client"

import * as React from "react"
import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

const features = [
  {
    title: "Auto-Reply 24/7",
    description: "AI membalas chat pelanggan secara otomatis, bahkan saat Anda tidur. Tidak perlu lagi pesan balasan yang sama berulang kali.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a3 3 0 00-3 3v7a3 3 0 006 0V5a3 3 0 00-3-3z" />
        <path d="M19 10v2a7 7 0 01-14 0v-2" />
        <line x1="12" y1="19" x2="12" y2="22" />
      </svg>
    ),
    span: "col-span-2",
    accent: "#3a7a55",
  },
  {
    title: "Klasifikasi Intent",
    description: "Pesan dikategorikan otomatis: Order, Komplain, Pertanyaan, atau Follow-up. Anda tahu persis apa yang dibutuhkan pelanggan.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" />
        <line x1="7" y1="7" x2="7.01" y2="7" />
      </svg>
    ),
    span: "col-span-1",
    accent: "#795900",
  },
  {
    title: "Ekstrak Pesanan",
    description: "AI mendeteksi kata kunci order dan buat pesanan baru secara otomatis ke sistem Anda.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    ),
    span: "col-span-1",
    accent: "#3a7a55",
  },
  {
    title: "Escalation Rules",
    description: "Komplain kritis langsung diteruskan ke tim Anda via Telegram atau email dalam hitungan detik.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
    span: "col-span-1",
    accent: "#795900",
  },
  {
    title: "Growth Analytics",
    description: "Lacak conversion rate, response time, dan revenue yang dihasilkan AI dari dashboard.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    ),
    span: "col-span-1",
    accent: "#3a7a55",
  },
  {
    title: "Follow-up Otomatis",
    description: "Reminder pengiriman, konfirmasi pembayaran, dan minta review — semuanya berjalan sendiri.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12,6 12,12 16,14" />
      </svg>
    ),
    span: "col-span-1",
    accent: "#795900",
  },
]

export function BentoGrid() {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = React.useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true) },
      { threshold: 0.1 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section ref={ref} className="py-20">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-12">
          <p
            className={cn(
              "text-sm font-medium text-primary mb-3 uppercase tracking-wider transition-all duration-500",
              visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
          >
            Fitur
          </p>
          <h2
            className={cn(
              "text-3xl font-semibold text-on-surface mb-4 transition-all duration-500 delay-100",
              visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
            style={{ fontFamily: "var(--font-outfit)" }}
          >
            Semua yang Anda butuhkan
          </h2>
          <p
            className={cn(
              "text-on-surface-variant max-w-2xl mx-auto transition-all duration-500 delay-200",
              visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
          >
            Dari support hingga sales, BalasBro.ai automate seluruh customer journey Anda.
</p>
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-2 gap-4">
          {features.map((feature, i) => (
            <div
              key={i}
              className={cn(
                "col-span-1 rounded-2xl border border-border bg-card p-6 transition-all duration-500",
                feature.span === "col-span-2" && "md:col-span-2",
                visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
              style={{ transitionDelay: `${300 + i * 80}ms` }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                style={{ backgroundColor: feature.accent + "15" }}
              >
                <div style={{ color: feature.accent }}>{feature.icon}</div>
              </div>
              <h3 className="text-base font-semibold text-on-surface mb-2">{feature.title}</h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

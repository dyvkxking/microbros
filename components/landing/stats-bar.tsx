"use client"

import * as React from "react"
import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

const stats = [
  { value: "1000+", label: "Bisnis Aktif" },
  { value: "10jt+", label: "Pesan/Bulan" },
  { value: "<2det", label: "Respon AI" },
  { value: "99.9%", label: "Uptime" },
]

export function StatsBar() {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = React.useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true) },
      { threshold: 0.2 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section ref={ref} className="py-12 border-b border-border">
      <div className="max-w-6xl mx-auto px-6">
        <div
          className={cn(
            "grid grid-cols-2 md:grid-cols-4 gap-8 transition-all duration-700",
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}
        >
          {stats.map((stat, i) => (
            <div
              key={i}
              className="text-center"
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              <p
                className="text-3xl font-bold text-primary mb-1"
                style={{ fontFamily: "var(--font-outfit)" }}
              >
                {stat.value}
              </p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

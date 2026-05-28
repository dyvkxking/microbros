"use client"

import { useState } from "react"
import useSWR, { mutate } from "swr"
import { AlertTriangle, Plus, Loader2, X, Trash2 } from "lucide-react"

interface EscalationRule {
  id: string
  name: string
  type: string
  keywords: string[]
  minOrderValue?: string | null
  notifyVia: string
  isActive: boolean
  createdAt: string
}

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function EscalationPage() {
  const { data, error, isLoading } = useSWR<{ rules: EscalationRule[] }>("/api/escalation-rules", fetcher)
  const [showAdd, setShowAdd] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const rules = data?.rules || []

  async function toggleRule(id: string, currentActive: boolean) {
    await fetch(`/api/escalation-rules/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !currentActive }),
    })
    mutate("/api/escalation-rules")
  }

  async function deleteRule(id: string) {
    if (!confirm("Hapus aturan ini?")) return
    setDeletingId(id)
    try {
      await fetch(`/api/escalation-rules/${id}`, { method: "DELETE" })
      mutate("/api/escalation-rules")
    } finally {
      setDeletingId(null)
    }
  }

  function getTriggerLabel(rule: EscalationRule): string {
    if (rule.type === "INTENT") return "Intent"
    if (rule.type === "KEYWORD") return rule.keywords?.join(", ") || "Keyword"
    if (rule.type === "ORDER_VALUE") return `Order ≥ Rp${Number(rule.minOrderValue || 0).toLocaleString("id-ID")}`
    return rule.type
  }

  return (
    <div className="p-6 max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <h1
          className="text-2xl font-semibold text-on-surface"
          style={{ fontFamily: "Instrument Serif, serif" }}
        >
          Aturan Eskalasi
        </h1>
        <button
          onClick={() => setShowAdd(true)}
          className="px-4 py-2 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
        >
          <Plus size={16} />
          Tambah Aturan
        </button>
      </div>

      <p className="text-sm text-on-surface-variant mb-6">
        Secara otomatis eskalasi percakapan berdasarkan pemicu tertentu.
      </p>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 size={24} className="animate-spin text-muted-foreground" />
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
          Gagal memuat aturan eskalasi.
        </div>
      ) : rules.length === 0 ? (
        <div className="bg-card rounded-xl border border-border p-8 text-center">
          <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
            <AlertTriangle size={24} className="text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-on-surface">Belum ada aturan eskalasi</p>
          <p className="text-xs text-muted-foreground mt-1">
            Tambah aturan untuk secara otomatis eskalasi percakapan berdasarkan intent atau waktu
          </p>
          <button
            onClick={() => setShowAdd(true)}
            className="mt-4 px-4 py-2 border border-border rounded-lg text-sm font-medium hover:bg-accent transition-colors"
          >
            Tambah Aturan Pertama
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {rules.map((rule) => (
            <div key={rule.id} className="bg-card rounded-xl border border-border p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                      rule.isActive ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <AlertTriangle size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-on-surface">{rule.name}</p>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                        {getTriggerLabel(rule)}
                      </span>
                      <span className="text-xs text-muted-foreground">→</span>
                      <span className="text-xs text-on-surface-variant">{rule.notifyVia}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => deleteRule(rule.id)}
                    disabled={deletingId === rule.id}
                    className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-red-600 transition-colors disabled:opacity-50"
                  >
                    <Trash2 size={14} />
                  </button>
                  <button
                    onClick={() => toggleRule(rule.id, rule.isActive)}
                    className={`w-11 h-6 rounded-full transition-colors relative ${
                      rule.isActive ? "bg-primary" : "bg-muted"
                    }`}
                  >
                    <span
                      className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                        rule.isActive ? "left-6" : "left-1"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
        <p className="text-sm text-yellow-800">
          <strong>Tips:</strong> Jaga agar aturan eskalasi tetap sederhana. Aturan kompleks dengan
          beberapa kondisi dapat menyebabkan perilaku yang tidak terduga.
        </p>
      </div>

      {showAdd && <AddRuleModal onClose={() => setShowAdd(false)} />}
    </div>
  )
}

function AddRuleModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("")
  const [type, setType] = useState("KEYWORD")
  const [keywords, setKeywords] = useState("")
  const [minOrderValue, setMinOrderValue] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/escalation-rules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          type,
          keywords: keywords.split(",").map((k) => k.trim()).filter(Boolean),
          minOrderValue: minOrderValue ? Number(minOrderValue) : undefined,
          isActive: true,
        }),
      })
      if (!res.ok) {
        const d = await res.json()
        setError(d.error || "Gagal membuat aturan")
        return
      }
      mutate("/api/escalation-rules")
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-card rounded-xl border border-border p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-on-surface">Tambah Aturan Eskalasi</h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-accent text-muted-foreground"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-on-surface mb-1">Nama Aturan</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="Mis: Komplain Produk Rusak"
              className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-on-surface mb-1">Tipe Pemicu</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="KEYWORD">Kata Kunci</option>
              <option value="INTENT">Intent AI</option>
              <option value="ORDER_VALUE">Nilai Pesanan</option>
            </select>
          </div>

          {type === "KEYWORD" && (
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1">
                Kata Kunci <span className="text-muted-foreground">(pisahkan dengan koma)</span>
              </label>
              <input
                type="text"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="refund, rusak, tidak sesuai"
                className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          )}

          {type === "ORDER_VALUE" && (
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1">
                Nilai Minimum Pesanan (Rp)
              </label>
              <input
                type="number"
                value={minOrderValue}
                onChange={(e) => setMinOrderValue(e.target.value)}
                min="0"
                placeholder="500000"
                className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-border rounded-lg text-sm font-medium hover:bg-accent transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 bg-primary hover:bg-primary-600 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 size={16} className="animate-spin mx-auto" /> : "Simpan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

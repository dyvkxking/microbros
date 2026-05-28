"use client"

import { useState } from "react"
import useSWR from "swr"
import Link from "next/link"
import { X, Send, Users, Search, Check, Loader2 } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

interface Customer {
  id: string
  name: string | null
  phone: string
}

interface CustomersResponse {
  customers: Customer[]
  total: number
}

export default function BulkMessagePage() {
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [message, setMessage] = useState("")
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [sendError, setSendError] = useState("")

  const { data, isLoading } = useSWR<CustomersResponse>(
    `/api/customers?limit=100`,
    fetcher
  )

  const allCustomers = data?.customers || []
  const filtered = allCustomers.filter(
    (c) =>
      (c.name || "").toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search)
  )

  function toggleContact(id: string) {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelected(next)
  }

  function selectAll() {
    if (filtered.every((c) => selected.has(c.id))) {
      setSelected(new Set())
    } else {
      setSelected(new Set(filtered.map((c) => c.id)))
    }
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!message.trim() || selected.size === 0) return

    setSending(true)
    setSendError("")
    try {
      // TODO: Implement actual bulk send via WhatsApp API
      // For now, simulate sending
      await new Promise((r) => setTimeout(r, 1500))
      setSent(true)
      setTimeout(() => setSent(false), 3000)
      setMessage("")
      setSelected(new Set())
    } catch {
      setSendError("Gagal mengirim pesan. Coba lagi.")
    } finally {
      setSending(false)
    }
  }

  const selectedCount = selected.size

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1
              className="text-xl font-semibold text-on-surface"
              style={{ fontFamily: "Instrument Serif, serif" }}
            >
              Pesan Massal
            </h1>
            <span className="text-xs text-muted-foreground">
              Kirim ke banyak pelanggan
            </span>
          </div>
          <Link
            href="/dashboard"
            className="p-2 rounded-lg hover:bg-accent transition-colors text-muted-foreground"
          >
            <X size={20} />
          </Link>
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-6">
        {/* Recipients */}
        <div className="bg-card rounded-xl border border-border p-5 mb-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Users size={16} className="text-primary" />
              <span className="text-sm font-medium text-on-surface">Penerima</span>
            </div>
            <button
              onClick={selectAll}
              className="text-xs text-primary hover:text-primary-600 font-medium"
            >
              {filtered.length > 0 && filtered.every((c) => selected.has(c.id))
                ? "Batalkan semua"
                : "Pilih semua"}
            </button>
          </div>

          <div className="relative mb-3">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari pelanggan..."
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-background text-on-surface text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
          </div>

          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 bg-muted rounded-lg animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              {search ? "Tidak ada pelanggan ditemukan" : "Belum ada pelanggan"}
            </p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-auto">
              {filtered.map((contact) => (
                <div
                  key={contact.id}
                  onClick={() => toggleContact(contact.id)}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent cursor-pointer transition-colors"
                >
                  <div
                    className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                      selected.has(contact.id)
                        ? "bg-primary border-primary"
                        : "border-border"
                    }`}
                  >
                    {selected.has(contact.id) && <Check size={12} className="text-white" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-on-surface">
                      {contact.name || contact.phone}
                    </p>
                    {contact.name && (
                      <p className="text-xs text-muted-foreground">{contact.phone}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {selectedCount > 0 && (
            <p className="text-xs text-primary font-medium mt-3">
              {selectedCount} penerima dipilih
            </p>
          )}
        </div>

        {/* Message */}
        <form onSubmit={handleSend} className="bg-card rounded-xl border border-border p-5">
          <label className="block text-sm font-medium text-on-surface mb-2">Pesan</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ketik pesan Anda di sini..."
            rows={5}
            maxLength={1000}
            className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors resize-none mb-4"
          />

          {sendError && (
            <div className="mb-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {sendError}
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {message.length}/1000 karakter
            </span>
            <button
              type="submit"
              disabled={sending || !message.trim() || selectedCount === 0}
              className="px-5 py-2.5 bg-primary hover:bg-primary-600 disabled:bg-muted text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
            >
              {sending ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Mengirim...
                </>
              ) : sent ? (
                <>
                  <Check size={16} />
                  Terkirim!
                </>
              ) : (
                <>
                  <Send size={16} />
                  Kirim ke {selectedCount} penerima
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

"use client"

import { useState } from "react"
import useSWR, { mutate } from "swr"
import { Link2, CheckCircle, AlertCircle, RefreshCw, Loader2, Plus, X } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

interface TwilioAccount {
  id: string
  accountSid: string
  whatsappNumber: string
  messagingServiceSid?: string
  businessName?: string
  isActive: boolean
  createdAt: string
}

interface ChannelsResponse {
  accounts: TwilioAccount[]
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export default function ChannelsPage() {
  const [showAdd, setShowAdd] = useState(false)
  const [refreshingId, setRefreshingId] = useState<string | null>(null)
  const [refreshResult, setRefreshResult] = useState<Record<string, string>>({})

  const { data, isLoading } = useSWR<ChannelsResponse>("/api/twilio/accounts", fetcher)
  const accounts = data?.accounts || []

  async function handleRefresh(accountId: string) {
    setRefreshingId(accountId)
    setRefreshResult((prev) => ({ ...prev, [accountId]: "" }))
    try {
      const res = await fetch(`/api/twilio/accounts/${accountId}/refresh`, { method: "POST" })
      const d = await res.json()
      if (res.ok) {
        setRefreshResult((prev) => ({ ...prev, [accountId]: "success" }))
      } else {
        setRefreshResult((prev) => ({ ...prev, [accountId]: d.error || "Error" }))
      }
    } catch {
      setRefreshResult((prev) => ({ ...prev, [accountId]: "Network error" }))
    } finally {
      setRefreshingId(null)
      setTimeout(() => setRefreshResult((prev) => ({ ...prev, [accountId]: "" })), 3000)
    }
  }

  async function handleDelete(accountId: string) {
    if (!confirm("Hapus saluran Twilio ini?")) return
    await fetch(`/api/twilio/accounts/${accountId}`, { method: "DELETE" })
    mutate("/api/twilio/accounts")
  }

  return (
    <div className="p-6 max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <h1
          className="text-2xl font-semibold text-on-surface"
          style={{ fontFamily: "Instrument Serif, serif" }}
        >
          Saluran
        </h1>
        <button
          onClick={() => setShowAdd(true)}
          className="px-4 py-2 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
        >
          <Plus size={16} />
          Tambah Saluran
        </button>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 size={20} className="animate-spin text-muted-foreground" />
          </div>
        ) : accounts.length === 0 ? (
          <div className="bg-card rounded-xl border border-border p-8 text-center">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-muted-foreground">
                <path
                  d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"
                  fill="currentColor"
                />
              </svg>
            </div>
            <p className="text-sm font-medium text-on-surface">Belum ada saluran terhubung</p>
            <p className="text-xs text-muted-foreground mt-1">
              Hubungkan akun Twilio WhatsApp untuk mulai menerima pesan
            </p>
            <button
              onClick={() => setShowAdd(true)}
              className="mt-4 px-4 py-2 border border-border rounded-lg text-sm font-medium hover:bg-accent transition-colors"
            >
              Hubungkan Twilio
            </button>
          </div>
        ) : (
          accounts.map((account) => (
            <div key={account.id} className="bg-card rounded-xl border border-border p-5">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-green-600">
                      <path
                        d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"
                        fill="currentColor"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-on-surface">
                      {account.businessName || "Twilio WhatsApp"}
                    </p>
                    <p className="text-xs text-muted-foreground">{account.whatsappNumber}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {account.isActive ? (
                    <CheckCircle size={14} className="text-green-600" />
                  ) : (
                    <AlertCircle size={14} className="text-gray-400" />
                  )}
                  <span
                    className={`text-xs font-medium ${
                      account.isActive ? "text-green-600" : "text-gray-500"
                    }`}
                  >
                    {account.isActive ? "Terhubung" : "Nonaktif"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 py-3 border-t border-border">
                <div>
                  <p className="text-xs text-muted-foreground">Ditambahkan</p>
                  <p className="text-sm font-medium text-on-surface">{formatDate(account.createdAt)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Account SID</p>
                  <p className="text-sm font-medium text-on-surface font-mono">
                    {account.accountSid.slice(0, 12)}...
                  </p>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => handleRefresh(account.id)}
                    disabled={refreshingId === account.id}
                    className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground"
                    title="Test koneksi"
                  >
                    <RefreshCw size={14} className={refreshingId === account.id ? "animate-spin" : ""} />
                  </button>
                  {refreshResult[account.id] === "success" && (
                    <span className="text-xs text-green-600">Koneksi aktif</span>
                  )}
                  {refreshResult[account.id] && refreshResult[account.id] !== "success" && (
                    <span className="text-xs text-red-500">Token perlu diperbarui</span>
                  )}
                  <button
                    onClick={() => handleDelete(account.id)}
                    className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-red-500"
                    title="Hapus saluran"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
        <p className="text-sm text-blue-700">
          <strong>Butuh bantuan menghubungkan Twilio?</strong> Dapatkan Account SID dan Auth Token dari
          twilio.com/console. WhatsApp sandbox tersedia untuk testing gratis.
        </p>
        <button className="mt-2 text-xs text-primary hover:text-primary-600 font-medium">
          Lihat panduan pengaturan →
        </button>
      </div>

      {showAdd && <AddChannelModal onClose={() => setShowAdd(false)} />}
    </div>
  )
}

function AddChannelModal({ onClose }: { onClose: () => void }) {
  const [accountSid, setAccountSid] = useState("")
  const [authToken, setAuthToken] = useState("")
  const [whatsappNumber, setWhatsappNumber] = useState("")
  const [messagingServiceSid, setMessagingServiceSid] = useState("")
  const [businessName, setBusinessName] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/twilio/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountSid, authToken, whatsappNumber, messagingServiceSid, businessName }),
      })
      const d = await res.json()
      if (!res.ok) {
        setError(d.error || "Gagal menambahkan saluran")
        return
      }
      mutate("/api/twilio/accounts")
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-card rounded-xl border border-border p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-on-surface">Hubungkan Twilio WhatsApp</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-accent text-muted-foreground">
            <X size={18} />
          </button>
        </div>

        <p className="text-sm text-on-surface-variant mb-4">
          Masukkan kredensial dari twilio.com/console. Auth token akan disimpan dengan aman dan dienkripsi.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-on-surface mb-1">Account SID</label>
            <input
              type="text"
              value={accountSid}
              onChange={(e) => setAccountSid(e.target.value)}
              required
              placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
              className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-on-surface mb-1">Auth Token</label>
            <textarea
              value={authToken}
              onChange={(e) => setAuthToken(e.target.value)}
              required
              rows={3}
              placeholder="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
              className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none font-mono"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-on-surface mb-1">WhatsApp Number</label>
            <input
              type="text"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              required
              placeholder="+6281234567890"
              className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-on-surface mb-1">
              Messaging Service SID <span className="text-muted-foreground">(opsional)</span>
            </label>
            <input
              type="text"
              value={messagingServiceSid}
              onChange={(e) => setMessagingServiceSid(e.target.value)}
              placeholder="MGxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
              className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-on-surface mb-1">
              Nama Bisnis <span className="text-muted-foreground">(opsional)</span>
            </label>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Toko Saya"
              className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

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
              {loading ? <Loader2 size={16} className="animate-spin mx-auto" /> : "Hubungkan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

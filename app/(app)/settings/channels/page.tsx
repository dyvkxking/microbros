"use client"

import { useState } from "react"
import useSWR from "swr"
import { mutate } from "swr"
import { CheckCircle, AlertCircle, RefreshCw, Loader2, Plus, X, Copy, Check, ExternalLink, MessageSquare } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

interface WhatsAppAccount {
  id: string
  phoneNumberId: string
  displayPhoneNumber: string
  businessName?: string
  isActive: boolean
  createdAt: string
}

interface ChannelsResponse {
  accounts: WhatsAppAccount[]
}

interface SetupInfo {
  accountId: string
  webhookUrl: string
  verifyToken: string
  displayPhoneNumber: string
}

type RefreshResultMap = Record<string, string>

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false)
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback
    }
  }
  return (
    <button
      onClick={handleCopy}
      title={label || "Copy"}
      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#f0ede8] hover:bg-[#e5e2dd] text-[#404942] text-xs font-medium transition-colors"
    >
      {copied ? <Check size={12} className="text-green-600" /> : <Copy size={12} />}
      {copied ? "Copied" : "Copy"}
    </button>
  )
}

export default function ChannelsPage() {
  const [showAdd, setShowAdd] = useState(false)
  const [refreshingId, setRefreshingId] = useState<string | null>(null)
  const [refreshResult, setRefreshResult] = useState<RefreshResultMap>({})
  const [setupAccountId, setSetupAccountId] = useState<string | null>(null)
  const [dismissedSetup, setDismissedSetup] = useState(false)

  const { data, isLoading } = useSWR<ChannelsResponse>("/api/whatsapp/accounts", fetcher)
  const accounts = data?.accounts || []

  const setupUrl = setupAccountId ? `/api/whatsapp/accounts/${setupAccountId}/setup` : null
  const { data: setupData } = useSWR<SetupInfo>(setupUrl, fetcher)

  async function handleRefresh(accountId: string) {
    setRefreshingId(accountId)
    setRefreshResult((prev) => ({ ...prev, [accountId]: "" }))
    try {
      const res = await fetch(`/api/whatsapp/accounts/${accountId}/refresh`, { method: "POST" })
      const d = await res.json()
      if (res.ok) {
        setRefreshResult((prev) => ({ ...prev, [accountId]: "success" }))
        setSetupAccountId(null)
        setDismissedSetup(true)
        mutate("/api/whatsapp/accounts")
      } else {
        setRefreshResult((prev) => ({ ...prev, [accountId]: d.error || "Error" }))
      }
    } catch {
      setRefreshResult((prev) => ({ ...prev, [accountId]: "Network error" }))
    } finally {
      setRefreshingId(null)
      setTimeout(() => setRefreshResult((prev) => ({ ...prev, [accountId]: "" })), 4000)
    }
  }

  async function handleDelete(accountId: string) {
    if (!confirm("Hapus saluran WhatsApp ini?")) return
    await fetch(`/api/whatsapp/accounts/${accountId}`, { method: "DELETE" })
    mutate("/api/whatsapp/accounts")
    if (setupAccountId === accountId) setSetupAccountId(null)
  }

  const showSetupGuide = !!(setupAccountId && setupData && !dismissedSetup)

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1
          className="text-2xl font-semibold text-on-surface"
          style={{ fontFamily: "var(--font-outfit)" }}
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

      {showSetupGuide && (
        <SetupGuideCard
          setup={setupData as SetupInfo}
          onVerify={() => handleRefresh(setupData.accountId)}
          onDismiss={() => { setDismissedSetup(true); setSetupAccountId(null) }}
          verifying={refreshingId === setupData.accountId}
          verifyResult={refreshResult[setupData.accountId]}
        />
      )}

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
              Hubungkan akun WhatsApp Business API untuk mulai menerima pesan
            </p>
            <button
              onClick={() => setShowAdd(true)}
              className="mt-4 px-4 py-2 border border-border rounded-lg text-sm font-medium hover:bg-accent transition-colors"
            >
              Hubungkan WhatsApp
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
                      {account.businessName || "WhatsApp Business"}
                    </p>
                    <p className="text-xs text-muted-foreground">{account.displayPhoneNumber}</p>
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
                  <p className="text-xs text-muted-foreground">Phone Number ID</p>
                  <p className="text-sm font-medium text-on-surface font-mono">
                    {account.phoneNumberId.slice(0, 12)}...
                  </p>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => { setSetupAccountId(account.id); setDismissedSetup(false) }}
                    className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground"
                    title="Lihat setup guide"
                  >
                    <MessageSquare size={14} />
                  </button>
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
          <strong>Butuh bantuan?</strong> Dapatkan kredensial dari{" "}
          <a
            href="https://developers.facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            Meta Developer Console
          </a>{" "}
          → WhatsApp → My Business Apps.
        </p>
      </div>

      {showAdd && (
        <AddChannelModal
          onClose={() => setShowAdd(false)}
          onCreated={(id: string) => {
            setShowAdd(false)
            setSetupAccountId(id)
            setDismissedSetup(false)
            mutate("/api/whatsapp/accounts")
          }}
        />
      )}
    </div>
  )
}

function SetupGuideCard({
  setup,
  onVerify,
  onDismiss,
  verifying,
  verifyResult,
}: {
  setup: SetupInfo
  onVerify: () => void
  onDismiss: () => void
  verifying: boolean
  verifyResult?: string
}) {
  return (
    <div className="mb-6 bg-gradient-to-br from-[#f0fdf4] to-[#fafaf8] rounded-xl border border-[#16a34a]/20 p-6">
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#16a34a]/10 flex items-center justify-center">
            <MessageSquare size={20} className="text-[#16a34a]" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-[#111111]" style={{ fontFamily: "var(--font-outfit)" }}>
              Pengaturan WhatsApp Business
            </h2>
            <p className="text-xs text-[#404942] mt-0.5">
              Nomor: <span className="font-mono font-medium">{setup.displayPhoneNumber}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {verifyResult === "success" ? (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
              <CheckCircle size={12} /> Terverifikasi
            </span>
          ) : verifyResult ? (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-medium">
              Gagal — coba lagi
            </span>
          ) : null}
          <button onClick={onDismiss} className="p-1.5 rounded-lg hover:bg-[#e5e2dd] text-[#8a8580]" title="Tutup">
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="space-y-4 mb-5">
        <div className="flex items-start gap-3">
          <div className="w-6 h-6 rounded-full bg-[#16a34a] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">1</div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-[#111111] mb-1">Setel Webhook URL di Meta Developer Console</p>
            <p className="text-xs text-[#404942] mb-2">
              Buka konsol Meta → pilih aplikasi WhatsApp → Konfigurasi Webhook → masukkan URL berikut:
            </p>
            <div className="bg-white rounded-lg border border-[#e5e2dd] px-3 py-2 flex items-center justify-between gap-2">
              <code className="text-xs font-mono text-[#404942] truncate">{setup.webhookUrl}</code>
              <CopyButton text={setup.webhookUrl} />
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="w-6 h-6 rounded-full bg-[#16a34a] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">2</div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-[#111111] mb-1">Masukkan Verify Token</p>
            <p className="text-xs text-[#404942] mb-2">
              Di kolom verify token di Meta Console, salin kode ini:
            </p>
            <div className="bg-white rounded-lg border border-[#e5e2dd] px-3 py-2 flex items-center justify-between gap-2">
              <code className="text-xs font-mono text-[#404942] font-semibold">{setup.verifyToken}</code>
              <CopyButton text={setup.verifyToken} />
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="w-6 h-6 rounded-full bg-[#16a34a] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">3</div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-[#111111] mb-1">Langganan Webhook</p>
            <p className="text-xs text-[#404942]">
              Di Meta Developer Console → Konfigurasi Webhook → klik &quot;Subscribe&quot; untuk nomor ini.
              Ini memungkinkan Meta mengirim pesan masuk ke akun Anda.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="w-6 h-6 rounded-full bg-[#16a34a] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">4</div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-[#111111] mb-1">Verifikasi Koneksi</p>
            <p className="text-xs text-[#404942] mb-3">
              Setelah menyelesaikan langkah di atas, klik tombol berikut untuk menguji koneksi WhatsApp:
            </p>
            <button
              onClick={onVerify}
              disabled={verifying}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#16a34a] hover:bg-[#15803d] text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-50"
            >
              {verifying ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
              {verifying ? "Menguji koneksi..." : "Verifikasi Koneksi WhatsApp"}
            </button>
            {verifyResult === "success" && (
              <p className="text-xs text-green-600 mt-2 font-medium">
                Koneksi berhasil! WhatsApp sudah siap menerima pesan.
              </p>
            )}
            {verifyResult && verifyResult !== "success" && (
              <p className="text-xs text-red-500 mt-2">{verifyResult}</p>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-[#16a34a]/10 pt-4 flex items-center justify-between">
        <a
          href="https://developers.facebook.com/docs/whatsapp"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-[#8a8580] hover:text-primary inline-flex items-center gap-1"
        >
          Dokumentasi Meta <ExternalLink size={10} />
        </a>
        <a
          href="https://business.facebook.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-[#e5e2dd] rounded-lg text-xs font-medium text-[#404942] hover:bg-[#f5f4f0] transition-colors"
        >
          <ExternalLink size={12} />
          Buka Meta Console
        </a>
      </div>
    </div>
  )
}

function AddChannelModal({
  onClose,
  onCreated,
}: {
  onClose: () => void
  onCreated: (accountId: string) => void
}) {
  const [phoneNumberId, setPhoneNumberId] = useState("")
  const [wabaId, setWabaId] = useState("")
  const [accessToken, setAccessToken] = useState("")
  const [appId, setAppId] = useState("")
  const [appSecret, setAppSecret] = useState("")
  const [displayPhoneNumber, setDisplayPhoneNumber] = useState("")
  const [businessName, setBusinessName] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/whatsapp/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumberId, wabaId, accessToken, appId, appSecret, displayPhoneNumber, businessName }),
      })
      const d = await res.json()
      if (!res.ok) {
        setError(d.error || "Gagal menambahkan saluran")
        return
      }
      onCreated(d.account.id)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-xl border border-border p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-on-surface">Hubungkan WhatsApp Business</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-accent text-muted-foreground">
            <X size={18} />
          </button>
        </div>

        <p className="text-sm text-on-surface-variant mb-4">
          Dapatkan kredensial dari{" "}
          <a
            href="https://developers.facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            Meta Developer Console
          </a>
          . Access token dan app secret akan dienkripsi sebelum disimpan.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-on-surface mb-1">Phone Number ID</label>
            <input
              type="text"
              value={phoneNumberId}
              onChange={(e) => setPhoneNumberId(e.target.value)}
              required
              placeholder="xxxxxxxxxxxxxxxxxx"
              className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-on-surface mb-1">WhatsApp Business Account ID (WABA ID)</label>
            <input
              type="text"
              value={wabaId}
              onChange={(e) => setWabaId(e.target.value)}
              required
              placeholder="xxxxxxxxxxxxxxxxxx"
              className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-on-surface mb-1">Permanent Access Token</label>
            <textarea
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
              required
              rows={3}
              placeholder="EAAAf..."
              className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none font-mono"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-on-surface mb-1">App ID</label>
            <input
              type="text"
              value={appId}
              onChange={(e) => setAppId(e.target.value)}
              required
              placeholder="xxxxxxxxxxxxxxxxxx"
              className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-on-surface mb-1">App Secret</label>
            <input
              type="text"
              value={appSecret}
              onChange={(e) => setAppSecret(e.target.value)}
              required
              placeholder="xxxxxxxxxxxxxxxxxx"
              className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-on-surface mb-1">Display Phone Number</label>
            <input
              type="text"
              value={displayPhoneNumber}
              onChange={(e) => setDisplayPhoneNumber(e.target.value)}
              required
              placeholder="+6281234567890"
              className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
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
              className="flex-1 py-2.5 bg-primary hover:bg-primary-600 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : null}
              {loading ? "Menyimpan..." : "Hubungkan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

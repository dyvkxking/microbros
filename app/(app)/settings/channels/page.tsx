"use client"
import useSWR from "swr"
import { useState } from "react"
import { WhatsAppStatus } from "@/components/settings/whatsapp-status"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function ChannelsPage() {
  const { data, isLoading, mutate } = useSWR("/api/webhook/wa/status", fetcher)
  const [showConnect, setShowConnect] = useState(false)
  const [connectForm, setConnectForm] = useState({ phoneNumberId: "", waBusinessAcct: "", accessToken: "" })
  const [connectLoading, setConnectLoading] = useState(false)
  const [connectError, setConnectError] = useState("")
  const [connectSuccess, setConnectSuccess] = useState(false)

  async function handleConnect(e: React.FormEvent) {
    e.preventDefault()
    setConnectLoading(true)
    setConnectError("")
    const res = await fetch("/api/webhook/wa/connect", {
      method: "POST",
      body: JSON.stringify(connectForm),
    })
    setConnectLoading(false)
    if (res.ok) {
      setConnectSuccess(true)
      setShowConnect(false)
      setConnectForm({ phoneNumberId: "", waBusinessAcct: "", accessToken: "" })
      mutate()
    } else {
      setConnectError("Koneksi gagal. Periksa kembali ID dan token Anda.")
    }
  }

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-[#f0ede8] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#f0ede8] flex items-center justify-between">
          <div className="text-sm font-bold text-[#111]">Saluran WhatsApp</div>
          <Button onClick={() => setShowConnect(true)} className="bg-[#111] hover:bg-[#333] text-white rounded-lg text-sm font-semibold px-4 py-2">
            Hubungkan WhatsApp
          </Button>
        </div>
        <div className="p-5">
          {isLoading ? <Skeleton className="h-40" /> : <WhatsAppStatus accounts={data?.accounts || []} />}
        </div>
      </div>

      {/* Connect Modal */}
      {showConnect && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setShowConnect(false)}>
          <div className="bg-white rounded-xl w-full max-w-md p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <h3 className="text-base font-bold text-[#111] mb-2">Hubungkan WhatsApp Business</h3>
            <p className="text-sm text-[#888] mb-5 leading-relaxed">
              Dapatkan Phone Number ID dan Access Token dari Meta Business Console untuk menghubungkan akun WhatsApp Anda.
            </p>
            <form onSubmit={handleConnect} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#999] block mb-1.5">Phone Number ID</label>
                <Input value={connectForm.phoneNumberId} onChange={e => setConnectForm({ ...connectForm, phoneNumberId: e.target.value })} placeholder="Contoh: 101234567890" required className="rounded-lg border-[#e0ddd8] bg-[#f7f5f2] text-sm" />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#999] block mb-1.5">WhatsApp Business Account ID</label>
                <Input value={connectForm.waBusinessAcct} onChange={e => setConnectForm({ ...connectForm, waBusinessAcct: e.target.value })} placeholder="Contoh: 987654321098" required className="rounded-lg border-[#e0ddd8] bg-[#f7f5f2] text-sm" />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#999] block mb-1.5">Access Token</label>
                <Input value={connectForm.accessToken} onChange={e => setConnectForm({ ...connectForm, accessToken: e.target.value })} placeholder="Token dari Meta Business" required className="rounded-lg border-[#e0ddd8] bg-[#f7f5f2] text-sm" />
              </div>
              {connectError && <p className="text-sm text-[#ba1a1a]">{connectError}</p>}
              {connectSuccess && <p className="text-sm text-[#3a7a55]">WhatsApp berhasil terhubung!</p>}
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowConnect(false)} className="flex-1 rounded-lg">Batal</Button>
                <Button type="submit" disabled={connectLoading} className="flex-1 bg-[#111] hover:bg-[#333] text-white rounded-lg font-semibold">
                  {connectLoading ? "Menghubungkan..." : "Hubungkan"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
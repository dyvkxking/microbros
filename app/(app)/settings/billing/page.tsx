"use client"
import { Badge } from "@/components/ui/badge"

export default function BillingPage() {
  const plan = "free"
  const messagesUsed = 47
  const messageLimit = 100
  const isTrial = false

  return (
    <div className="space-y-5">
      {/* Plan Card */}
      <div className="bg-white rounded-xl border border-[#f0ede8] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#f0ede8]">
          <div className="text-sm font-bold text-[#111]">Paket Langganan</div>
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg font-bold text-[#111]">Paket Gratis</span>
                {isTrial && <Badge className="bg-yellow-100 text-yellow-700 text-xs">Trial</Badge>}
              </div>
              <p className="text-sm text-[#888]">Terakhir diperbarui hari ini</p>
            </div>
            <button className="bg-[#111] hover:bg-[#333] text-white rounded-lg text-sm font-semibold px-4 py-2">
              Upgrade Paket
            </button>
          </div>
          <div className="bg-[#f7f5f2] rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-[#111]">Pengiriman Pesan</span>
              <span className="text-sm text-[#666]">{messagesUsed} / {messageLimit}</span>
            </div>
            <div className="w-full bg-[#e0ddd8] rounded-full h-2 mb-3">
              <div
                className="bg-[#25D366] h-2 rounded-full"
                style={{ width: `${Math.min((messagesUsed / messageLimit) * 100, 100)}%` }}
              />
            </div>
            <p className="text-xs text-[#999]">{messageLimit - messagesUsed} pesan tersisa bulan ini</p>
          </div>
        </div>
      </div>

      {/* Usage Stats */}
      <div className="bg-white rounded-xl border border-[#f0ede8] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#f0ede8]">
          <div className="text-sm font-bold text-[#111]">Penggunaan Bulan Ini</div>
        </div>
        <div className="p-5 grid grid-cols-3 gap-4">
          <div className="text-center p-4 bg-[#f7f5f2] rounded-lg">
            <div className="text-2xl font-bold text-[#111]">{messagesUsed}</div>
            <div className="text-xs text-[#888] mt-1">Pesan Terkirim</div>
          </div>
          <div className="text-center p-4 bg-[#f7f5f2] rounded-lg">
            <div className="text-2xl font-bold text-[#111]">12</div>
            <div className="text-xs text-[#888] mt-1">Percakapan</div>
          </div>
          <div className="text-center p-4 bg-[#f7f5f2] rounded-lg">
            <div className="text-2xl font-bold text-[#111]">3</div>
            <div className="text-xs text-[#888] mt-1">Pesanan</div>
          </div>
        </div>
      </div>

      {/* Payment History */}
      <div className="bg-white rounded-xl border border-[#f0ede8] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#f0ede8]">
          <div className="text-sm font-bold text-[#111]">Riwayat Pembayaran</div>
        </div>
        <div className="p-10 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#f0ede8] flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-2xl text-[#bbb]">receipt_long</span>
          </div>
          <h3 className="text-sm font-bold text-[#111] mb-1">Belum Ada Pembayaran</h3>
          <p className="text-xs text-[#aaa] max-w-xs mx-auto leading-relaxed">
            Riwayat transaksi dan tagihan akan muncul di sini setelah Anda upgrade ke paket berbayar.
          </p>
        </div>
      </div>
    </div>
  )
}
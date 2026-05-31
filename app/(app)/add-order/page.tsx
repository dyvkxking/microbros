"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import useSWR from "swr"
import { ArrowLeft, ShoppingCart, User, Loader2, CheckCircle2, XCircle } from "lucide-react"
import { Card } from "@/components/design-system"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

interface Customer {
  id: string
  name: string | null
  phone: string
}

interface CustomersResponse {
  customers: Customer[]
}

const ORDER_CATEGORIES = [
  "Makanan & Minuman",
  "Fashion & Pakaian",
  "Elektronik",
  "Kebutuhan Rumah Tangga",
  "Kecantikan & Skincare",
  "Hobi & Hiburan",
  "Jasa",
  "Lainnya",
]

export default function AddOrderPage() {
  const router = useRouter()
  const [customerId, setCustomerId] = useState("")
  const [category, setCategory] = useState("")
  const [amount, setAmount] = useState("")
  const [description, setDescription] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  const { data } = useSWR<CustomersResponse>("/api/customers?limit=100", fetcher)
  const customers = data?.customers || []

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: "", // No conversation for manual order
          customerId,
          amount: parseFloat(amount),
          category,
          description: description || undefined,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || "Gagal menambahkan pesanan")
        return
      }

      setSuccess(true)
      setTimeout(() => router.push("/orders"), 1500)
    } catch {
      setError("Terjadi kesalahan jaringan")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      {/* Header */}
      <div className="bg-white border-b border-[#e5e2dd] px-6 py-4">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <Link
            href="/orders"
            className="p-2 rounded-xl hover:bg-[#f0ede8] text-[#8a8580] transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <h1
            className="text-xl font-semibold text-[#111111]"
            style={{ fontFamily: "var(--font-outfit)" }}
          >
            Tambah Pesanan
          </h1>
        </div>
      </div>

      <div className="p-6 max-w-lg mx-auto">
        {success ? (
          <Card className="!p-8 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#dcfce7] flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 size={24} className="text-[#16a34a]" />
            </div>
            <h2 className="text-lg font-semibold text-[#111111]">Pesanan Dicatat</h2>
            <p className="text-sm text-[#8a8580] mt-1">Mengalihkan ke daftar pesanan...</p>
          </Card>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Card>
              <div className="space-y-4">
                {/* Customer */}
                <div>
                  <label className="block text-xs font-semibold text-[#404942] mb-1.5 uppercase tracking-wide">
                    Pelanggan <span className="text-[#dc2626]">*</span>
                  </label>
                  <div className="relative">
                    <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a8580]" />
                    <select
                      value={customerId}
                      onChange={(e) => setCustomerId(e.target.value)}
                      required
                      className="w-full pl-8 pr-4 py-3 rounded-xl border border-[#e5e2dd] bg-[#fafaf8] text-[#111111] text-sm focus:outline-none focus:ring-2 focus:ring-[#3a7a55]/20 focus:border-[#3a7a55] transition-all appearance-none"
                    >
                      <option value="">Pilih pelanggan</option>
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name || c.phone} {c.name ? `(${c.phone})` : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                  {customers.length === 0 && (
                    <p className="text-xs text-[#8a8580] mt-1">
                      Belum ada pelanggan.{" "}
                      <Link href="/add-customer" className="text-[#3a7a55] hover:underline">
                        Tambah pelanggan dulu
                      </Link>
                    </p>
                  )}
                </div>

                {/* Category */}
                <div>
                  <label className="block text-xs font-semibold text-[#404942] mb-1.5 uppercase tracking-wide">
                    Kategori <span className="text-[#dc2626]">*</span>
                  </label>
                  <div className="relative">
                    <ShoppingCart size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a8580]" />
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      required
                      className="w-full pl-8 pr-4 py-3 rounded-xl border border-[#e5e2dd] bg-[#fafaf8] text-[#111111] text-sm focus:outline-none focus:ring-2 focus:ring-[#3a7a55]/20 focus:border-[#3a7a55] transition-all appearance-none"
                    >
                      <option value="">Pilih kategori</option>
                      {ORDER_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Amount */}
                <div>
                  <label className="block text-xs font-semibold text-[#404942] mb-1.5 uppercase tracking-wide">
                    Total Pesanan (Rp) <span className="text-[#dc2626]">*</span>
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0"
                    required
                    min="0"
                    step="1000"
                    className="w-full px-4 py-3 rounded-xl border border-[#e5e2dd] bg-[#fafaf8] text-[#111111] text-sm placeholder:text-[#8a8580] focus:outline-none focus:ring-2 focus:ring-[#3a7a55]/20 focus:border-[#3a7a55] transition-all"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-semibold text-[#404942] mb-1.5 uppercase tracking-wide">
                    Catatan <span className="text-[#8a8580] font-normal">(opsional)</span>
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Item yang dipesan, detail pengiriman, dll."
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl border border-[#e5e2dd] bg-[#fafaf8] text-[#111111] text-sm placeholder:text-[#8a8580] focus:outline-none focus:ring-2 focus:ring-[#3a7a55]/20 focus:border-[#3a7a55] transition-all resize-none"
                  />
                </div>
              </div>
            </Card>

            {error && (
              <div className="flex items-center gap-2 px-4 py-3 bg-[#fee2e2] border border-[#fecaca] rounded-xl text-sm text-[#dc2626]">
                <XCircle size={14} />
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <Link
                href="/orders"
                className="flex-1 py-3 px-4 text-center border border-[#e5e2dd] text-[#404942] text-sm font-semibold rounded-xl hover:bg-[#f5f4f0] transition-colors"
              >
                Batal
              </Link>
              <button
                type="submit"
                disabled={loading || !customerId || !category || !amount}
                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-[#3a7a55] hover:bg-[#1a5e3a] disabled:bg-[#f0ede8] text-white disabled:text-[#8a8580] text-sm font-semibold rounded-xl transition-all shadow-sm"
              >
                {loading ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  "Catat Pesanan"
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

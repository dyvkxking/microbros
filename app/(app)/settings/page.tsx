"use client"
import useSWR from "swr"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useState } from "react"

const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function SettingsPage() {
  const { data, isLoading } = useSWR("/api/tenant", fetcher)
  const business = data?.business
  const [saved, setSaved] = useState(false)

  async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    setSaved(false)
    const res = await fetch("/api/tenant", { method: "PATCH", body: JSON.stringify({ name: (form.elements.namedItem("name") as HTMLInputElement).value, phone: (form.elements.namedItem("phone") as HTMLInputElement).value }) })
    if (res.ok) { setSaved(true); setTimeout(() => setSaved(false), 3000) }
  }

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-[#f0ede8] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#f0ede8]">
          <div className="text-sm font-bold text-[#111]">Informasi Bisnis</div>
        </div>
        <div className="p-5">
          {isLoading ? <Skeleton className="h-32" /> : (
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#999] block mb-1.5">Nama Bisnis</label>
                <Input name="name" defaultValue={business?.name || ""} className="rounded-lg border-[#e0ddd8] bg-[#f7f5f2] text-sm" />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#999] block mb-1.5">Telepon</label>
                <Input name="phone" defaultValue={business?.phone || ""} className="rounded-lg border-[#e0ddd8] bg-[#f7f5f2] text-sm" />
              </div>
              <Button type="submit" className="bg-[#111] hover:bg-[#333] text-white rounded-lg text-sm font-semibold px-6">
                Simpan Perubahan
              </Button>
              {saved && <p className="text-sm text-[#3a7a55] font-medium">Perubahan tersimpan!</p>}
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
"use client"
import useSWR from "swr"
import { useState } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function TeamPage() {
  const { data, isLoading, mutate } = useSWR("/api/tenant/team", fetcher)
  const [showModal, setShowModal] = useState(false)
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteName, setInviteName] = useState("")
  const [inviteRole, setInviteRole] = useState("staff")
  const [inviteLoading, setInviteLoading] = useState(false)
  const [inviteError, setInviteError] = useState("")

  async function removeUser(userId: string) {
    await fetch(`/api/tenant/team/${userId}`, { method: "DELETE" })
    mutate()
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault()
    setInviteLoading(true)
    setInviteError("")
    const res = await fetch("/api/tenant/team", {
      method: "POST",
      body: JSON.stringify({ email: inviteEmail, name: inviteName, role: inviteRole }),
    })
    setInviteLoading(false)
    if (res.ok) {
      setShowModal(false)
      setInviteEmail("")
      setInviteName("")
      setInviteRole("staff")
      mutate()
    } else {
      setInviteError("Gagal mengundang. Email mungkin sudah terdaftar.")
    }
  }

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-[#f0ede8] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#f0ede8] flex items-center justify-between">
          <div className="text-sm font-bold text-[#111]">Anggota Tim</div>
          <Button onClick={() => setShowModal(true)} className="bg-[#111] hover:bg-[#333] text-white rounded-lg text-sm font-semibold px-4 py-2">
            Undang Anggota
          </Button>
        </div>
        <div className="p-5">
          {isLoading ? <Skeleton className="h-20" /> : (
            <div className="space-y-3">
              {(data?.users || []).map((user: any) => (
                <div key={user.id} className="flex items-center justify-between py-3 border-b border-[#f0ede8] last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#f0ede8] flex items-center justify-center text-sm font-semibold text-[#666]">
                      {user.name?.[0]?.toUpperCase() || "?"}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#111]">{user.name}</div>
                      <div className="text-xs text-[#aaa]">{user.email} · {user.role}</div>
                    </div>
                  </div>
                  {user.role !== "owner" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeUser(user.id)}
                      className="text-[#ba1a1a] hover:text-[#ba1a1a] hover:bg-[#ffdad6] text-sm"
                    >
                      Hapus
                    </Button>
                  )}
                </div>
              ))}
              {(!data?.users || data.users.length === 0) && (
                <div className="text-sm text-[#aaa] italic py-4 text-center">Belum ada anggota tim.</div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Invite Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-xl w-full max-w-md p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <h3 className="text-base font-bold text-[#111] mb-5">Undang Anggota Baru</h3>
            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#999] block mb-1.5">Nama</label>
                <Input value={inviteName} onChange={e => setInviteName(e.target.value)} placeholder="Nama lengkap" required className="rounded-lg border-[#e0ddd8] bg-[#f7f5f2] text-sm" />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#999] block mb-1.5">Email</label>
                <Input type="email" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} placeholder="email@bisnis.com" required className="rounded-lg border-[#e0ddd8] bg-[#f7f5f2] text-sm" />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#999] block mb-1.5">Role</label>
                <select value={inviteRole} onChange={e => setInviteRole(e.target.value)} className="w-full rounded-lg border border-[#e0ddd8] bg-[#f7f5f2] text-sm px-3 py-2">
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              {inviteError && <p className="text-sm text-[#ba1a1a]">{inviteError}</p>}
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowModal(false)} className="flex-1 rounded-lg">Batal</Button>
                <Button type="submit" disabled={inviteLoading} className="flex-1 bg-[#111] hover:bg-[#333] text-white rounded-lg font-semibold">
                  {inviteLoading ? "Mengirim..." : "Kirim Undangan"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
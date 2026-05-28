"use client"

import { useState } from "react"
import useSWR, { useSWRConfig } from "swr"
import { Plus, Mail, MoreVertical, Shield, Loader2, X, CheckCircle2 } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

interface TeamMember {
  id: string
  name: string | null
  email: string
  role: "owner" | "admin" | "agent"
  createdAt: string
}

interface TeamResponse {
  users: TeamMember[]
}

const roleLabels: Record<string, string> = {
  owner: "Owner",
  admin: "Admin",
  agent: "Agent",
}

const roleColors: Record<string, string> = {
  owner: "bg-yellow-100 text-yellow-700",
  admin: "bg-blue-100 text-blue-700",
  agent: "bg-gray-100 text-gray-700",
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export default function TeamPage() {
  const { mutate } = useSWRConfig()
  const [showInvite, setShowInvite] = useState(false)
  const [inviteName, setInviteName] = useState("")
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteRole, setInviteRole] = useState("agent")
  const [inviteLoading, setInviteLoading] = useState(false)
  const [inviteError, setInviteError] = useState("")
  const [inviteSuccess, setInviteSuccess] = useState("")

  const { data, isLoading } = useSWR<TeamResponse>("/api/tenant/team", fetcher)
  const members = data?.users || []

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault()
    if (!inviteEmail) return

    setInviteLoading(true)
    setInviteError("")
    setInviteSuccess("")

    try {
      const res = await fetch("/api/tenant/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: inviteName, email: inviteEmail, role: inviteRole }),
      })

      const resData = await res.json()

      if (!res.ok) {
        setInviteError(resData.error || "Gagal mengundang anggota")
        return
      }

      setInviteSuccess(`Undangan terkirim ke ${inviteEmail}. Password sementara: ${resData.tempPassword}`)
      setInviteName("")
      setInviteEmail("")
      setInviteRole("agent")
      mutate("/api/tenant/team")

      setTimeout(() => {
        setShowInvite(false)
        setInviteSuccess("")
      }, 4000)
    } catch {
      setInviteError("Terjadi kesalahan. Coba lagi.")
    } finally {
      setInviteLoading(false)
    }
  }

  async function handleRemove(memberId: string) {
    if (!confirm("Yakin ingin menghapus anggota ini?")) return

    try {
      await fetch(`/api/tenant/team/${memberId}`, { method: "DELETE" })
      mutate("/api/tenant/team")
    } catch {
      // silently fail
    }
  }

  return (
    <div className="p-6 max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <h1
          className="text-2xl font-semibold text-on-surface"
          style={{ fontFamily: "Instrument Serif, serif" }}
        >
          Tim
        </h1>
        <button
          onClick={() => setShowInvite(true)}
          className="px-4 py-2 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
        >
          <Plus size={16} />
          Undang Anggota
        </button>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 size={20} className="animate-spin text-muted-foreground" />
          </div>
        ) : members.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-sm text-on-surface-variant">Belum ada anggota tim</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-background">
                <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Anggota
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Peran
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Bergabung
                </th>
                <th className="px-5 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {members.map((member) => (
                <tr key={member.id} className="hover:bg-accent/50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-medium">
                        {(member.name || member.email).charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-on-surface">
                          {member.name || member.email}
                        </p>
                        <p className="text-xs text-muted-foreground">{member.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        roleColors[member.role] || "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {roleLabels[member.role] || member.role}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-xs text-on-surface-variant">
                      {formatDate(member.createdAt)}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {member.role !== "owner" ? (
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleRemove(member.id)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-red-500 transition-colors"
                        >
                          <MoreVertical size={14} />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Shield size={14} />
                        <span className="text-xs">Owner</span>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Invite Modal */}
      {showInvite && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card rounded-xl border border-border p-6 w-full max-w-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-on-surface">Undang Anggota Tim</h2>
              <button
                onClick={() => {
                  setShowInvite(false)
                  setInviteError("")
                  setInviteSuccess("")
                }}
                className="p-1 rounded-lg hover:bg-accent text-muted-foreground"
              >
                <X size={18} />
              </button>
            </div>

            {inviteSuccess && (
              <div className="mb-4 bg-green-50 border border-green-200 rounded-lg px-4 py-3 text-sm text-green-700 flex items-start gap-2">
                <CheckCircle2 size={16} className="flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Berhasil!</p>
                  <p className="text-xs mt-0.5">{inviteSuccess}</p>
                </div>
              </div>
            )}

            {inviteError && (
              <div className="mb-4 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
                {inviteError}
              </div>
            )}

            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1.5">Nama</label>
                <input
                  type="text"
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  placeholder="Nama lengkap"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1.5">Email</label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="email@company.com"
                  required
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1.5">Peran</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm"
                >
                  <option value="agent">Agent — bisa lihat & balas pesan</option>
                  <option value="admin">Admin — bisa kelola pelanggan & pesanan</option>
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowInvite(false)
                    setInviteError("")
                    setInviteSuccess("")
                  }}
                  className="flex-1 py-2.5 border border-border rounded-lg text-sm font-medium hover:bg-accent transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={inviteLoading}
                  className="flex-1 py-2.5 bg-primary hover:bg-primary-600 disabled:bg-muted text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                >
                  {inviteLoading && <Loader2 size={14} className="animate-spin" />}
                  {inviteLoading ? "Mengirim..." : "Kirim Undangan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
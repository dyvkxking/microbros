"use client"

import { useState } from "react"
import { Plus, Mail, MoreVertical, Shield, Loader2 } from "lucide-react"

interface TeamMember {
  id: string
  name: string
  email: string
  role: "owner" | "admin" | "agent"
  status: "active" | "invited"
  lastActive: string
}

const mockMembers: TeamMember[] = [
  {
    id: "1",
    name: "Ahmad Wijaya",
    email: "ahmad@wajaya.id",
    role: "owner",
    status: "active",
    lastActive: "Online",
  },
  {
    id: "2",
    name: "Dewi Lestari",
    email: "dewi@wajaya.id",
    role: "admin",
    status: "active",
    lastActive: "2 hours ago",
  },
  {
    id: "3",
    name: "Budi Santoso",
    email: "budi@wajaya.id",
    role: "agent",
    status: "active",
    lastActive: "5 min ago",
  },
  {
    id: "4",
    name: "Rina Marlina",
    email: "rina@wajaya.id",
    role: "agent",
    status: "invited",
    lastActive: "Pending invite",
  },
]

const roleColors: Record<string, string> = {
  owner: "bg-yellow-100 text-yellow-700",
  admin: "bg-blue-100 text-blue-700",
  agent: "bg-gray-100 text-gray-700",
}

export default function TeamPage() {
  const [members, setMembers] = useState(mockMembers)
  const [showInvite, setShowInvite] = useState(false)
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteRole, setInviteRole] = useState("agent")

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault()
    if (!inviteEmail) return

    const newMember: TeamMember = {
      id: Date.now().toString(),
      name: inviteEmail.split("@")[0],
      email: inviteEmail,
      role: inviteRole as "admin" | "agent",
      status: "invited",
      lastActive: "Pending invite",
    }
    setMembers([...members, newMember])
    setInviteEmail("")
    setShowInvite(false)
  }

  function handleRemove(id: string) {
    setMembers(members.filter((m) => m.id !== id))
  }

  return (
    <div className="p-6 max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-on-surface" style={{ fontFamily: "Instrument Serif, serif" }}>
          Team
        </h1>
        <button
          onClick={() => setShowInvite(true)}
          className="px-4 py-2 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
        >
          <Plus size={16} />
          Invite Member
        </button>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-background">
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Member</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Role</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Status</th>
              <th className="px-5 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wide">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {members.map((member) => (
              <tr key={member.id} className="hover:bg-accent/50 transition-colors">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-medium">
                      {member.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-on-surface">{member.name}</p>
                      <p className="text-xs text-muted-foreground">{member.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${roleColors[member.role]}`}>
                    {member.role}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${member.status === "active" ? "bg-green-500" : "bg-yellow-500"}`} />
                    <span className="text-xs text-on-surface-variant">{member.lastActive}</span>
                  </div>
                </td>
                <td className="px-5 py-4 text-right">
                  {member.role !== "owner" ? (
                    <div className="flex items-center justify-end gap-1">
                      <button className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground">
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
      </div>

      {/* Invite Modal */}
      {showInvite && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card rounded-xl border border-border p-6 w-full max-w-sm">
            <h2 className="text-lg font-semibold text-on-surface mb-4">Invite Team Member</h2>
            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1.5">Email</label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="colleague@email.com"
                  required
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1.5">Role</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm"
                >
                  <option value="agent">Agent</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInvite(false)}
                  className="flex-1 py-2.5 border border-border rounded-lg text-sm font-medium hover:bg-accent transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-primary hover:bg-primary-600 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  Send Invite
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
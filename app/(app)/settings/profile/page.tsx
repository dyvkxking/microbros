"use client"

import { useState } from "react"
import { Save, Upload } from "lucide-react"

const mockUser = {
  name: "Ahmad Wijaya",
  email: "ahmad@wajaya.id",
  phone: "+6281234567890",
  role: "Owner",
  avatar: null,
  businessName: "Wijaya Elektronik",
  timezone: "Asia/Jakarta (WIB)",
  language: "Indonesian",
}

export default function ProfilePage() {
  const [user, setUser] = useState(mockUser)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await new Promise((r) => setTimeout(r, 1000))
    setSaving(false)
  }

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-semibold text-on-surface mb-6" style={{ fontFamily: "Instrument Serif, serif" }}>
        Profile Settings
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Avatar */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary text-2xl font-medium">
              {user.name.charAt(0)}
            </div>
            <div>
              <p className="text-sm font-medium text-on-surface">{user.name}</p>
              <p className="text-xs text-muted-foreground mb-2">{user.role}</p>
              <button
                type="button"
                className="text-xs text-primary hover:text-primary-600 font-medium flex items-center gap-1"
              >
                <Upload size={12} />
                Change photo
              </button>
            </div>
          </div>
        </div>

        {/* Personal Info */}
        <div className="bg-card rounded-xl border border-border p-6 space-y-4">
          <h2 className="text-sm font-semibold text-on-surface">Personal Information</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5">Full Name</label>
              <input
                type="text"
                value={user.name}
                onChange={(e) => setUser({ ...user, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5">Email</label>
              <input
                type="email"
                value={user.email}
                onChange={(e) => setUser({ ...user, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5">Phone</label>
              <input
                type="text"
                value={user.phone}
                onChange={(e) => setUser({ ...user, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5">Role</label>
              <input
                type="text"
                value={user.role}
                disabled
                className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-muted text-muted-foreground text-sm"
              />
            </div>
          </div>
        </div>

        {/* Business Info */}
        <div className="bg-card rounded-xl border border-border p-6 space-y-4">
          <h2 className="text-sm font-semibold text-on-surface">Business Information</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5">Business Name</label>
              <input
                type="text"
                value={user.businessName}
                onChange={(e) => setUser({ ...user, businessName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5">Timezone</label>
              <select
                value={user.timezone}
                onChange={(e) => setUser({ ...user, timezone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
              >
                <option>Asia/Jakarta (WIB)</option>
                <option>Asia/Makassar (WITA)</option>
                <option>Asia/Jayapura (WIT)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5">Language</label>
              <select
                value={user.language}
                onChange={(e) => setUser({ ...user, language: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
              >
                <option>Indonesian</option>
                <option>English</option>
              </select>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-primary hover:bg-primary-600 disabled:bg-muted text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            {saving ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save size={16} />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
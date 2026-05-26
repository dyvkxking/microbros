"use client"

import { useState } from "react"
import { Eye, EyeOff, Shield, Smartphone, Key, Loader2 } from "lucide-react"

export default function SecurityPage() {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [mfaEnabled, setMfaEnabled] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleEnableMFA() {
    setLoading(true)
    await new Promise((r) => setTimeout(r, 1000))
    setMfaEnabled(!mfaEnabled)
    setLoading(false)
  }

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-semibold text-on-surface mb-6" style={{ fontFamily: "Instrument Serif, serif" }}>
        Security Settings
      </h1>

      <div className="space-y-6">
        {/* Change Password */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center gap-2 mb-4">
            <Key size={18} className="text-primary" />
            <h2 className="text-sm font-semibold text-on-surface">Change Password</h2>
          </div>

          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5">Current Password</label>
              <div className="relative">
                <input
                  type={showCurrentPassword ? "text" : "password"}
                  placeholder="Enter current password"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-border bg-background text-on-surface text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-on-surface"
                >
                  {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5">New Password</label>
              <div className="relative">
                <input
                  type={showNewPassword ? "text" : "password"}
                  placeholder="Min. 8 characters"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-border bg-background text-on-surface text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-on-surface"
                >
                  {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5">Confirm New Password</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter new password"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-border bg-background text-on-surface text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-on-surface"
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="button"
              className="px-5 py-2.5 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Update Password
            </button>
          </form>
        </div>

        {/* Two-Factor Authentication */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center gap-2 mb-4">
            <Smartphone size={18} className="text-primary" />
            <h2 className="text-sm font-semibold text-on-surface">Two-Factor Authentication</h2>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-on-surface">
                {mfaEnabled ? "2FA is enabled" : "2FA is disabled"}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {mfaEnabled
                  ? "Your account is protected with two-factor authentication"
                  : "Add an extra layer of security to your account"}
              </p>
            </div>
            <button
              onClick={handleEnableMFA}
              disabled={loading}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors flex items-center gap-2 ${
                mfaEnabled
                  ? "bg-red-50 hover:bg-red-100 text-red-600 border border-red-200"
                  : "bg-primary hover:bg-primary-600 text-white"
              }`}
            >
              {loading ? (
                <Loader2 size={14} className="animate-spin" />
              ) : mfaEnabled ? (
                "Disable 2FA"
              ) : (
                "Enable 2FA"
              )}
            </button>
          </div>
        </div>

        {/* Active Sessions */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center gap-2 mb-4">
            <Shield size={18} className="text-primary" />
            <h2 className="text-sm font-semibold text-on-surface">Active Sessions</h2>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-border">
              <div>
                <p className="text-sm font-medium text-on-surface">Chrome on MacOS</p>
                <p className="text-xs text-muted-foreground">Jakarta, Indonesia • Current session</p>
              </div>
              <span className="text-xs text-green-600 font-medium">Active</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium text-on-surface">Safari on iPhone</p>
                <p className="text-xs text-muted-foreground">Jakarta, Indonesia • 2 hours ago</p>
              </div>
              <button className="text-xs text-red-500 hover:text-red-600 font-medium">Revoke</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
"use client"

import { useState } from "react"
import { Brain, MessageSquare, Clock, Tag, Loader2 } from "lucide-react"

export default function AIPage() {
  const [autoReply, setAutoReply] = useState(true)
  const [workingHours, setWorkingHours] = useState(true)
  const [loading, setLoading] = useState(false)

  async function handleSave() {
    setLoading(true)
    await new Promise((r) => setTimeout(r, 1000))
    setLoading(false)
  }

  const intentTypes = [
    { name: "Order", color: "bg-green-100 text-green-700", count: 45 },
    { name: "Product Inquiry", color: "bg-blue-100 text-blue-700", count: 32 },
    { name: "Complaint", color: "bg-red-100 text-red-700", count: 12 },
    { name: "Follow Up", color: "bg-yellow-100 text-yellow-700", count: 18 },
    { name: "General", color: "bg-gray-100 text-gray-700", count: 23 },
  ]

  return (
    <div className="p-6 max-w-3xl">
      <h1 className="text-2xl font-semibold text-on-surface mb-6" style={{ fontFamily: "Instrument Serif, serif" }}>
        AI & Automation
      </h1>

      <div className="space-y-6">
        {/* Auto-Reply Settings */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare size={18} className="text-primary" />
            <h2 className="text-sm font-semibold text-on-surface">Auto-Reply</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-on-surface">Enable Auto-Reply</p>
                <p className="text-xs text-muted-foreground mt-0.5">Automatically respond to customer messages</p>
              </div>
              <button
                onClick={() => setAutoReply(!autoReply)}
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  autoReply ? "bg-primary" : "bg-muted"
                }`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    autoReply ? "left-6" : "left-1"
                  }`}
                />
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5">Default Response Style</label>
              <select className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm">
                <option>Friendly & Professional</option>
                <option>Formal</option>
                <option>Casual</option>
              </select>
            </div>
          </div>
        </div>

        {/* Working Hours */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center gap-2 mb-4">
            <Clock size={18} className="text-primary" />
            <h2 className="text-sm font-semibold text-on-surface">Working Hours</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-on-surface">Respect Working Hours</p>
                <p className="text-xs text-muted-foreground mt-0.5">Only send auto-replies during business hours</p>
              </div>
              <button
                onClick={() => setWorkingHours(!workingHours)}
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  workingHours ? "bg-primary" : "bg-muted"
                }`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    workingHours ? "left-6" : "left-1"
                  }`}
                />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1.5">Start Time</label>
                <input type="time" defaultValue="08:00" className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1.5">End Time</label>
                <input type="time" defaultValue="18:00" className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5">Off Hours Message</label>
              <textarea
                placeholder="Maaf, kami saat ini sedang offline. Pesan Anda akan dibalas saat jam kerja."
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm placeholder:text-muted-foreground resize-none"
              />
            </div>
          </div>
        </div>

        {/* Intent Classification */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center gap-2 mb-4">
            <Tag size={18} className="text-primary" />
            <h2 className="text-sm font-semibold text-on-surface">Intent Classification</h2>
          </div>

          <p className="text-xs text-muted-foreground mb-4">
            AI automatically classifies incoming messages into categories for better routing and response.
          </p>

          <div className="space-y-2">
            {intentTypes.map((intent) => (
              <div key={intent.name} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${intent.color}`}>
                    {intent.name}
                  </span>
                </div>
                <span className="text-sm text-on-surface-variant">{intent.count} this week</span>
              </div>
            ))}
          </div>
        </div>

        {/* AI Model */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center gap-2 mb-4">
            <Brain size={18} className="text-primary" />
            <h2 className="text-sm font-semibold text-on-surface">AI Model</h2>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-on-surface">Google Gemini 2.0 Flash</p>
              <p className="text-xs text-muted-foreground mt-0.5">Currently active</p>
            </div>
            <button className="px-4 py-2 text-sm font-medium border border-border rounded-lg hover:bg-accent transition-colors">
              Change Model
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-6 py-2.5 bg-primary hover:bg-primary-600 disabled:bg-muted text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : null}
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  )
}
"use client"

import { useState } from "react"
import { Link2, CheckCircle, AlertCircle, RefreshCw } from "lucide-react"

interface Channel {
  id: string
  name: string
  phone: string
  status: "connected" | "disconnected" | "error"
  lastSync: string
  messageCount: number
}

const mockChannels: Channel[] = [
  {
    id: "1",
    name: "WhatsApp Business",
    phone: "+6281234567890",
    status: "connected",
    lastSync: "2 min ago",
    messageCount: 1247,
  },
  {
    id: "2",
    name: "WhatsApp Business",
    phone: "+6289876543210",
    status: "disconnected",
    lastSync: "3 days ago",
    messageCount: 89,
  },
]

export default function ChannelsPage() {
  const [channels, setChannels] = useState(mockChannels)

  function getStatusIcon(status: string) {
    switch (status) {
      case "connected":
        return <CheckCircle size={14} className="text-green-600" />
      case "disconnected":
        return <AlertCircle size={14} className="text-gray-400" />
      case "error":
        return <AlertCircle size={14} className="text-red-500" />
      default:
        return null
    }
  }

  return (
    <div className="p-6 max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-on-surface" style={{ fontFamily: "Instrument Serif, serif" }}>
          Channels
        </h1>
        <button className="px-4 py-2 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2">
          <Link2 size={16} />
          Add Channel
        </button>
      </div>

      <div className="space-y-4">
        {channels.map((channel) => (
          <div key={channel.id} className="bg-card rounded-xl border border-border p-5">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-green-600">
                    <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" fill="currentColor" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-on-surface">{channel.name}</p>
                  <p className="text-xs text-muted-foreground">{channel.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {getStatusIcon(channel.status)}
                <span className={`text-xs font-medium capitalize ${
                  channel.status === "connected" ? "text-green-600" :
                  channel.status === "error" ? "text-red-500" : "text-gray-500"
                }`}>
                  {channel.status}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 py-3 border-t border-border">
              <div>
                <p className="text-xs text-muted-foreground">Last Sync</p>
                <p className="text-sm font-medium text-on-surface">{channel.lastSync}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Messages</p>
                <p className="text-sm font-medium text-on-surface">{channel.messageCount.toLocaleString()}</p>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground">
                  <RefreshCw size={14} />
                </button>
                <button className="px-3 py-1.5 text-xs font-medium border border-border rounded-lg hover:bg-accent transition-colors">
                  Configure
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
        <p className="text-sm text-blue-700">
          <strong>Need help connecting WhatsApp?</strong> Follow our step-by-step guide to connect your WhatsApp Business account.
        </p>
        <button className="mt-2 text-xs text-primary hover:text-primary-600 font-medium">
          View setup guide →
        </button>
      </div>
    </div>
  )
}
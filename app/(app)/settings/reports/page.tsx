"use client"

import { useState } from "react"
import { BarChart3, Download, Calendar, TrendingUp, MessageSquare, Users, ShoppingCart } from "lucide-react"

const mockMetrics = {
  conversations: { value: "1,247", change: "+12.5%" },
  customers: { value: "89", change: "+8.2%" },
  orders: { value: "156", change: "+5.3%" },
  responseRate: { value: "94.7%", change: "+2.4%" },
}

const mockWeeklyData = [
  { day: "Mon", conversations: 45, orders: 12 },
  { day: "Tue", conversations: 62, orders: 18 },
  { day: "Wed", conversations: 58, orders: 15 },
  { day: "Thu", conversations: 71, orders: 22 },
  { day: "Fri", conversations: 83, orders: 28 },
  { day: "Sat", conversations: 95, orders: 31 },
  { day: "Sun", conversations: 68, orders: 19 },
]

export default function ReportsPage() {
  const [period, setPeriod] = useState("7d")
  const [activeTab, setActiveTab] = useState("overview")

  const maxConversations = Math.max(...mockWeeklyData.map((d) => d.conversations))

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-on-surface" style={{ fontFamily: "Instrument Serif, serif" }}>
          Reports & Analytics
        </h1>
        <div className="flex items-center gap-2">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="px-3 py-2 rounded-lg border border-border bg-background text-on-surface text-sm"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <button className="px-4 py-2 border border-border rounded-lg text-sm font-medium hover:bg-accent transition-colors flex items-center gap-2">
            <Download size={14} />
            Export
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border mb-6">
        {["overview", "conversations", "customers", "orders"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors capitalize ${
              activeTab === tab
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-on-surface"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Overview Metrics */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {Object.entries(mockMetrics).map(([key, data]) => {
          const icons: Record<string, React.ReactNode> = {
            conversations: <MessageSquare size={16} />,
            customers: <Users size={16} />,
            orders: <ShoppingCart size={16} />,
            responseRate: <TrendingUp size={16} />,
          }
          return (
            <div key={key} className="bg-card rounded-xl border border-border p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  {icons[key]}
                </div>
              </div>
              <p className="text-2xl font-semibold text-on-surface">{data.value}</p>
              <p className="text-xs text-green-600 font-medium mt-1">{data.change}</p>
              <p className="text-xs text-muted-foreground capitalize mt-0.5">{key}</p>
            </div>
          )
        })}
      </div>

      {/* Chart */}
      <div className="bg-card rounded-xl border border-border p-6 mb-6">
        <h2 className="text-sm font-semibold text-on-surface mb-4">Conversations & Orders</h2>
        <div className="flex items-end gap-4 h-48">
          {mockWeeklyData.map((d) => (
            <div key={d.day} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full flex gap-2 items-end flex-1">
                <div
                  className="flex-1 bg-primary/20 rounded-t-md relative"
                  style={{ height: `${(d.conversations / maxConversations) * 100}%` }}
                >
                  <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-xs text-on-surface">
                    {d.conversations}
                  </div>
                </div>
                <div
                  className="flex-1 bg-primary rounded-t-md relative"
                  style={{ height: `${(d.orders / maxConversations) * 100}%` }}
                >
                  <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-xs text-white">
                    {d.orders}
                  </div>
                </div>
              </div>
              <span className="text-xs text-muted-foreground">{d.day}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-center gap-6 mt-4">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded bg-primary/20" />
            <span className="text-xs text-muted-foreground">Conversations</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded bg-primary" />
            <span className="text-xs text-muted-foreground">Orders</span>
          </div>
        </div>
      </div>

      {/* Top Products */}
      <div className="bg-card rounded-xl border border-border p-6">
        <h2 className="text-sm font-semibold text-on-surface mb-4">Top Products This Week</h2>
        <div className="space-y-3">
          {["Product A", "Product B", "Product C"].map((product, index) => (
            <div key={product} className="flex items-center justify-between py-2 border-b border-border last:border-0">
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-muted-foreground w-4">{index + 1}</span>
                <span className="text-sm font-medium text-on-surface">{product}</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-medium text-on-surface">{48 - index * 12} sold</span>
                <span className="text-xs text-green-600 ml-2">Rp {(48 - index * 12) * 150000}.000</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
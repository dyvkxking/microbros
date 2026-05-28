"use client"

import { useState } from "react"
import Link from "next/link"
import { X, Brain, TrendingUp, MessageSquare, Users, ShoppingCart, Loader2 } from "lucide-react"

export default function AIInsightsPage() {
  const [loading, setLoading] = useState(true)

  useState(() => {
    const timer = setTimeout(() => setLoading(false), 800)
    return () => clearTimeout(timer)
  })

  const insights = [
    {
      type: "order",
      title: "Peak Order Time",
      description: "Most orders are placed between 9-11 AM. Consider boosting AI auto-reply during this window.",
      icon: ShoppingCart,
      color: "bg-green-100 text-green-700",
    },
    {
      type: "complaint",
      title: "Complaint Pattern",
      description: "15% of complaints relate to shipping delays on weekends. Consider adding shipping notifications.",
      icon: MessageSquare,
      color: "bg-yellow-100 text-yellow-700",
    },
    {
      type: "customer",
      title: "Customer Retention",
      description: "Returning customers have 40% higher avg order value. VIP tagging could boost retention.",
      icon: Users,
      color: "bg-blue-100 text-blue-700",
    },
    {
      type: "response",
      title: "Response Rate",
      description: "Your response rate is 12% higher than similar businesses. Great job!",
      icon: TrendingUp,
      color: "bg-purple-100 text-purple-700",
    },
  ]

  const recommendations = [
    {
      title: "Enable weekend auto-reply",
      description: "22% of customer messages on weekends get no response. AI can fill this gap.",
      priority: "high",
    },
    {
      title: "Add product recommendations",
      description: "Customers who receive AI product suggestions have 30% higher cart value.",
      priority: "medium",
    },
    {
      title: "Setup follow-up messages",
      description: "Orders without follow-up have 25% lower repeat rate. AI can automate this.",
      priority: "low",
    },
  ]

  const priorityColors: Record<string, string> = {
    high: "bg-red-100 text-red-700",
    medium: "bg-yellow-100 text-yellow-700",
    low: "bg-green-100 text-green-700",
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Brain size={20} />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-on-surface" style={{ fontFamily: "Instrument Serif, serif" }}>
                AI Insights
              </h1>
              <p className="text-xs text-muted-foreground">Powered by BalasBro AI</p>
            </div>
          </div>
          <Link href="/dashboard" className="p-2 rounded-lg hover:bg-accent transition-colors text-muted-foreground">
            <X size={20} />
          </Link>
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-6 space-y-6">
        {/* Key Insights */}
        <div>
          <h2 className="text-sm font-semibold text-on-surface mb-3">Key Insights</h2>
          <div className="space-y-3">
            {insights.map((insight, index) => (
              <div key={index} className="bg-card rounded-xl border border-border p-5">
                <div className="flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${insight.color}`}>
                    <insight.icon size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-on-surface">{insight.title}</p>
                    <p className="text-xs text-on-surface-variant mt-1">{insight.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recommendations */}
        <div>
          <h2 className="text-sm font-semibold text-on-surface mb-3">Recommendations</h2>
          <div className="bg-card rounded-xl border border-border divide-y divide-border">
            {recommendations.map((rec, index) => (
              <div key={index} className="p-5">
                <div className="flex items-start justify-between mb-1">
                  <p className="text-sm font-medium text-on-surface">{rec.title}</p>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${priorityColors[rec.priority]}`}>
                    {rec.priority}
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant">{rec.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-5 text-center">
          <Brain size={24} className="text-primary mx-auto mb-2" />
          <p className="text-sm font-medium text-on-surface mb-1">Unlock deeper insights</p>
          <p className="text-xs text-on-surface-variant mb-4">
            Upgrade to Pro for advanced AI analysis and custom recommendations
          </p>
          <Link
            href="/settings/billing"
            className="inline-block px-5 py-2 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Upgrade to Pro
          </Link>
        </div>
      </div>
    </div>
  )
}
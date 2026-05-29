"use client"

import { useState } from "react"
import Link from "next/link"
import {
  X,
  Brain,
  TrendingUp,
  TrendingDown,
  MessageSquare,
  Users,
  ShoppingCart,
  Loader2,
  ArrowRight,
  Zap,
  BarChart3,
} from "lucide-react"
import { Card, IntentBadge } from "@/components/design-system"

export default function AIInsightsPage() {
  const [loading] = useState(false)

  const insights = [
    {
      type: "order",
      title: "Peak Order Time",
      description:
        "Most orders are placed between 9-11 AM. Consider boosting AI auto-reply during this window.",
      icon: <ShoppingCart size={18} />,
      color: "green",
    },
    {
      type: "complaint",
      title: "Complaint Pattern",
      description:
        "15% of complaints relate to shipping delays on weekends. Consider adding shipping notifications.",
      icon: <MessageSquare size={18} />,
      color: "yellow",
    },
    {
      type: "customer",
      title: "Customer Retention",
      description:
        "Returning customers have 40% higher avg order value. VIP tagging could boost retention.",
      icon: <Users size={18} />,
      color: "blue",
    },
    {
      type: "response",
      title: "Response Rate",
      description:
        "Your response rate is 12% higher than similar businesses. Great job!",
      icon: <TrendingUp size={18} />,
      color: "green",
    },
  ]

  const recommendations = [
    {
      title: "Enable weekend auto-reply",
      description:
        "22% of customer messages on weekends get no response. AI can fill this gap.",
      priority: "high" as const,
    },
    {
      title: "Add product recommendations",
      description:
        "Customers who receive AI product suggestions have 30% higher cart value.",
      priority: "medium" as const,
    },
    {
      title: "Setup follow-up messages",
      description:
        "Orders without follow-up have 25% lower repeat rate. AI can automate this.",
      priority: "low" as const,
    },
  ]

  const priorityStyles = {
    high: "bg-[#fee2e2] text-[#dc2626]",
    medium: "bg-[#fef9c3] text-[#ca8a04]",
    low: "bg-[#dcfce7] text-[#16a34a]",
  }

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      {/* Header */}
      <div className="bg-white border-b border-[#e5e2dd] px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#3a7a55]/10 flex items-center justify-center text-[#3a7a55]">
              <Brain size={20} />
            </div>
            <div>
              <h1
                className="text-xl font-semibold text-[#111111]"
                style={{ fontFamily: "'Instrument Serif', serif" }}
              >
                AI Insights
              </h1>
              <p className="text-xs text-[#8a8580]">Powered by BalasBro AI</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/settings/ai"
              className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#e5e2dd] bg-white text-[#404942] text-sm hover:bg-[#f5f4f0] transition-colors"
            >
              <Zap size={14} />
              Pengaturan AI
            </Link>
            <Link
              href="/dashboard"
              className="p-2 rounded-xl hover:bg-[#f5f4f0] transition-colors text-[#8a8580]"
            >
              <X size={20} />
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-6 space-y-6">
        {/* Intent Distribution */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-xl bg-[#3a7a55]/10 flex items-center justify-center text-[#3a7a55]">
              <BarChart3 size={16} />
            </div>
            <h2 className="text-sm font-semibold text-[#111111]">Distribusi Intent AI</h2>
          </div>
          <div className="space-y-3">
            {[
              { label: "ORDER", count: 47, color: "ORDER" },
              { label: "PRODUCT_INQUIRY", count: 31, color: "PRODUCT_INQUIRY" },
              { label: "GENERAL", count: 15, color: "GENERAL" },
              { label: "FOLLOW_UP", count: 5, color: "FOLLOW_UP" },
              { label: "COMPLAINT", count: 2, color: "COMPLAINT" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3">
                <IntentBadge intent={item.color} />
                <div className="flex-1 h-2 bg-[#f0ede8] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#3a7a55] rounded-full"
                    style={{ width: `${item.count}%` }}
                  />
                </div>
                <span className="text-xs text-[#8a8580] w-6 text-right">{item.count}%</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Key Insights */}
        <div>
          <h2 className="text-sm font-semibold text-[#111111] mb-3">Key Insights</h2>
          <div className="space-y-3">
            {insights.map((insight, index) => {
              const iconBg = {
                green: "bg-[#dcfce7] text-[#16a34a]",
                yellow: "bg-[#fef9c3] text-[#ca8a04]",
                blue: "bg-[#dbeafe] text-[#2563eb]",
              }
              return (
                <Card key={index}>
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg[insight.color as keyof typeof iconBg]}`}
                    >
                      {insight.icon}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-[#111111]">{insight.title}</p>
                      <p className="text-xs text-[#8a8580] mt-1 leading-relaxed">
                        {insight.description}
                      </p>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>

        {/* Recommendations */}
        <div>
          <h2 className="text-sm font-semibold text-[#111111] mb-3">Recommendations</h2>
          <Card className="!p-0 divide-y divide-[#f0ede8]">
            {recommendations.map((rec, index) => (
              <div key={index} className="px-5 py-4">
                <div className="flex items-start justify-between mb-1">
                  <p className="text-sm font-medium text-[#111111]">{rec.title}</p>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                      priorityStyles[rec.priority]
                    }`}
                  >
                    {rec.priority === "high"
                      ? "Tinggi"
                      : rec.priority === "medium"
                      ? "Sedang"
                      : "Rendah"}
                  </span>
                </div>
                <p className="text-xs text-[#8a8580]">{rec.description}</p>
              </div>
            ))}
          </Card>
        </div>

        {/* CTA */}
        <Card className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#3a7a55]/10 flex items-center justify-center mx-auto mb-3">
            <Brain size={24} className="text-[#3a7a55]" />
          </div>
          <p className="text-sm font-semibold text-[#111111] mb-1">Unlock deeper insights</p>
          <p className="text-xs text-[#8a8580] mb-4">
            Upgrade to Pro for advanced AI analysis and custom recommendations
          </p>
          <Link
            href="/settings/billing"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#3a7a55] hover:bg-[#1a5e3a] text-white text-sm font-semibold rounded-xl transition-all shadow-sm"
          >
            Upgrade to Pro
            <ArrowRight size={14} />
          </Link>
        </Card>
      </div>
    </div>
  )
}
"use client"

import { useState } from "react"
import { AlertTriangle, Plus, Loader2 } from "lucide-react"

interface EscalationRule {
  id: string
  name: string
  trigger: string
  action: string
  target: string
  enabled: boolean
}

const mockRules: EscalationRule[] = [
  {
    id: "1",
    name: "Complaint Auto-Escalate",
    trigger: "Intent = COMPLAINT",
    action: "Assign to owner",
    target: "Ahmad Wijaya",
    enabled: true,
  },
  {
    id: "2",
    name: "Slow Response Alert",
    trigger: "No response > 30 min",
    action: "Send notification",
    target: "Dewi Lestari",
    enabled: true,
  },
  {
    id: "3",
    name: "VIP Customer Priority",
    trigger: "Customer tag = VIP",
    action: "Auto-assign to admin",
    target: "Dewi Lestari",
    enabled: false,
  },
]

export default function EscalationPage() {
  const [rules, setRules] = useState(mockRules)

  function toggleRule(id: string) {
    setRules(rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)))
  }

  return (
    <div className="p-6 max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-on-surface" style={{ fontFamily: "Instrument Serif, serif" }}>
          Escalation Rules
        </h1>
        <button className="px-4 py-2 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2">
          <Plus size={16} />
          Add Rule
        </button>
      </div>

      <p className="text-sm text-on-surface-variant mb-6">
        Automatically escalate conversations based on specific triggers.
      </p>

      <div className="space-y-3">
        {rules.map((rule) => (
          <div key={rule.id} className="bg-card rounded-xl border border-border p-5">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${rule.enabled ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                  <AlertTriangle size={18} />
                </div>
                <div>
                  <p className="text-sm font-medium text-on-surface">{rule.name}</p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700">{rule.trigger}</span>
                    <span className="text-xs text-muted-foreground">→</span>
                    <span className="text-xs text-on-surface-variant">{rule.action}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Target: {rule.target}</p>
                </div>
              </div>
              <button
                onClick={() => toggleRule(rule.id)}
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  rule.enabled ? "bg-primary" : "bg-muted"
                }`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    rule.enabled ? "left-6" : "left-1"
                  }`}
                />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
        <p className="text-sm text-yellow-800">
          <strong>Pro tip:</strong> Keep your escalation rules simple. Complex rules with multiple conditions may cause unexpected behavior.
        </p>
      </div>
    </div>
  )
}
"use client"

import { useState } from "react"
import Link from "next/link"
import { X, Send, Users, Search, Check, Loader2 } from "lucide-react"

interface Contact {
  id: string
  name: string
  phone: string
  selected: boolean
}

const mockContacts: Contact[] = [
  { id: "1", name: "Siti Rahayu", phone: "+6281234567890", selected: false },
  { id: "2", name: "Budi Santoso", phone: "+6289876543210", selected: false },
  { id: "3", name: "Dewi Lestari", phone: "+6282345678901", selected: false },
  { id: "4", name: "Ahmad Rizki", phone: "+6283456789012", selected: false },
  { id: "5", name: "Rina Marlina", phone: "+6284567890123", selected: false },
]

export default function BulkMessagePage() {
  const [contacts, setContacts] = useState(mockContacts)
  const [search, setSearch] = useState("")
  const [message, setMessage] = useState("")
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const filtered = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search)
  )

  function toggleContact(id: string) {
    setContacts(contacts.map((c) => (c.id === id ? { ...c, selected: !c.selected } : c)))
  }

  function selectAll() {
    const allSelected = filtered.every((c) => c.selected)
    setContacts(
      contacts.map((c) =>
        filtered.find((f) => f.id === c.id) ? { ...c, selected: !allSelected } : c
      )
    )
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!message.trim() || contacts.filter((c) => c.selected).length === 0) return

    setSending(true)
    await new Promise((r) => setTimeout(r, 1500))
    setSending(false)
    setSent(true)
    setTimeout(() => setSent(false), 3000)
    setMessage("")
    setContacts(contacts.map((c) => ({ ...c, selected: false })))
  }

  const selectedCount = contacts.filter((c) => c.selected).length

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-on-surface" style={{ fontFamily: "Instrument Serif, serif" }}>
              Bulk Message
            </h1>
            <span className="text-xs text-muted-foreground">Send to multiple customers</span>
          </div>
          <Link href="/dashboard" className="p-2 rounded-lg hover:bg-accent transition-colors text-muted-foreground">
            <X size={20} />
          </Link>
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-6">
        {/* Recipients */}
        <div className="bg-card rounded-xl border border-border p-5 mb-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Users size={16} className="text-primary" />
              <span className="text-sm font-medium text-on-surface">Recipients</span>
            </div>
            <button onClick={selectAll} className="text-xs text-primary hover:text-primary-600 font-medium">
              {filtered.every((c) => c.selected) ? "Deselect all" : "Select all"}
            </button>
          </div>

          <div className="relative mb-3">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search contacts..."
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-background text-on-surface text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
          </div>

          <div className="space-y-2 max-h-48 overflow-auto">
            {filtered.map((contact) => (
              <div
                key={contact.id}
                onClick={() => toggleContact(contact.id)}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent cursor-pointer transition-colors"
              >
                <div
                  className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                    contact.selected ? "bg-primary border-primary" : "border-border"
                  }`}
                >
                  {contact.selected && <Check size={12} className="text-white" />}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-on-surface">{contact.name}</p>
                  <p className="text-xs text-muted-foreground">{contact.phone}</p>
                </div>
              </div>
            ))}
          </div>

          {selectedCount > 0 && (
            <p className="text-xs text-primary font-medium mt-3">
              {selectedCount} recipient{selectedCount > 1 ? "s" : ""} selected
            </p>
          )}
        </div>

        {/* Message */}
        <form onSubmit={handleSend} className="bg-card rounded-xl border border-border p-5">
          <label className="block text-sm font-medium text-on-surface mb-2">Message</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your message here..."
            rows={5}
            className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors resize-none mb-4"
          />

          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {message.length} characters
            </span>
            <button
              type="submit"
              disabled={sending || !message.trim() || selectedCount === 0}
              className="px-5 py-2.5 bg-primary hover:bg-primary-600 disabled:bg-muted text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
            >
              {sending ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Sending...
                </>
              ) : sent ? (
                <>
                  <Check size={16} />
                  Sent!
                </>
              ) : (
                <>
                  <Send size={16} />
                  Send to {selectedCount} recipient{selectedCount > 1 ? "s" : ""}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
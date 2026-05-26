"use client"

import { useState } from "react"
import Link from "next/link"
import { Search, Plus, Phone, Mail, MessageSquare } from "lucide-react"

interface Customer {
  id: string
  name: string
  phone: string
  email?: string
  totalOrders: number
  totalSpent: string
  lastOrder: string
  status: "active" | "inactive"
  joinedAt: string
}

const mockCustomers: Customer[] = [
  {
    id: "1",
    name: "Siti Rahayu",
    phone: "+6281234567890",
    email: "siti@email.com",
    totalOrders: 12,
    totalSpent: "Rp 4.250.000",
    lastOrder: "2 days ago",
    status: "active",
    joinedAt: "Jan 2024",
  },
  {
    id: "2",
    name: "Budi Santoso",
    phone: "+6289876543210",
    totalOrders: 5,
    totalSpent: "Rp 1.750.000",
    lastOrder: "1 week ago",
    status: "active",
    joinedAt: "Mar 2024",
  },
  {
    id: "3",
    name: "Dewi Lestari",
    phone: "+6282345678901",
    email: "dewi.lestari@gmail.com",
    totalOrders: 8,
    totalSpent: "Rp 2.800.000",
    lastOrder: "3 days ago",
    status: "active",
    joinedAt: "Feb 2024",
  },
  {
    id: "4",
    name: "Ahmad Rizki",
    phone: "+6283456789012",
    totalOrders: 3,
    totalSpent: "Rp 950.000",
    lastOrder: "2 weeks ago",
    status: "inactive",
    joinedAt: "Apr 2024",
  },
  {
    id: "5",
    name: "Rina Marlina",
    phone: "+6284567890123",
    email: "rina.m@email.com",
    totalOrders: 15,
    totalSpent: "Rp 5.600.000",
    lastOrder: "1 day ago",
    status: "active",
    joinedAt: "Nov 2023",
  },
]

export default function CustomersPage() {
  const [search, setSearch] = useState("")
  const [activeTab, setActiveTab] = useState("all")

  const filtered = mockCustomers.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search)
    const matchesTab =
      activeTab === "all" || (activeTab === "active" && c.status === "active") || (activeTab === "inactive" && c.status === "inactive")
    return matchesSearch && matchesTab
  })

  const tabs = [
    { label: "All", value: "all" },
    { label: "Active", value: "active" },
    { label: "Inactive", value: "inactive" },
  ]

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border bg-card">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-semibold text-on-surface" style={{ fontFamily: "Instrument Serif, serif" }}>
            Customers
          </h1>
          <Link
            href="/add-customer"
            className="px-4 py-2 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            <Plus size={16} />
            Add Customer
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 border-b border-border -mb-4">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.value
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-on-surface"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="px-6 py-3 border-b border-border bg-background">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or phone number..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-background text-on-surface text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
          />
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full">
          <thead className="bg-background sticky top-0">
            <tr className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wide border-b border-border">
              <th className="px-6 py-3">Customer</th>
              <th className="px-6 py-3">Contact</th>
              <th className="px-6 py-3">Orders</th>
              <th className="px-6 py-3">Total Spent</th>
              <th className="px-6 py-3">Last Order</th>
              <th className="px-6 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((customer) => (
              <tr key={customer.id} className="hover:bg-accent transition-colors">
                <td className="px-6 py-4">
                  <Link href={`/customers/${customer.id}`} className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-medium">
                      {customer.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-on-surface">{customer.name}</p>
                      <p className="text-xs text-muted-foreground">Since {customer.joinedAt}</p>
                    </div>
                  </Link>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1.5">
                      <Phone size={12} className="text-muted-foreground" />
                      <span className="text-sm text-on-surface">{customer.phone}</span>
                    </div>
                    {customer.email && (
                      <div className="flex items-center gap-1.5">
                        <Mail size={12} className="text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">{customer.email}</span>
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm font-medium text-on-surface">{customer.totalOrders}</span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm font-medium text-on-surface">{customer.totalSpent}</span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm text-on-surface-variant">{customer.lastOrder}</span>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      customer.status === "active"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {customer.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-center px-6">
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-3">
              <MessageSquare size={24} className="text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-on-surface">No customers found</p>
            <p className="text-xs text-muted-foreground mt-1">Try adjusting your search</p>
          </div>
        )}
      </div>
    </div>
  )
}
"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, Phone, Mail, MapPin, Clock, ShoppingCart, MoreVertical, Truck, CheckCircle } from "lucide-react"

const mockOrder = {
  id: "ORD-001",
  date: "26 May 2026, 10:30 AM",
  customerName: "Siti Rahayu",
  customerPhone: "+6281234567890",
  customerEmail: "siti.rahayu@email.com",
  customerAddress: "Jl. Sudirman No. 45, Bandung, Jawa Barat 40112",
  status: "pending",
  paymentMethod: "Bank Transfer - BCA",
  items: [
    { name: "Product A", quantity: 2, price: "Rp 150.000", total: "Rp 300.000" },
    { name: "Product B", quantity: 1, price: "Rp 150.000", total: "Rp 150.000" },
  ],
  subtotal: "Rp 450.000",
  shipping: "Rp 15.000",
  total: "Rp 465.000",
  note: "Mohon dikirim sebelum jam 3 sore",
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  processing: "bg-blue-100 text-blue-700",
  shipped: "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
}

const statusSteps = ["pending", "processing", "shipped", "delivered"]

export default function OrderDetailPage({ params }: { params: { id: string } }) {
  const [order] = useState(mockOrder)
  const currentStep = statusSteps.indexOf(order.status)

  return (
    <div className="flex-1 overflow-auto">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border bg-card flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/orders"
            className="p-1.5 rounded-lg hover:bg-accent transition-colors text-muted-foreground"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-lg font-semibold text-on-surface" style={{ fontFamily: "Instrument Serif, serif" }}>
              Order {order.id}
            </h1>
            <p className="text-xs text-muted-foreground">{order.date}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-medium px-3 py-1 rounded-full ${statusColors[order.status]}`}>
            {order.status}
          </span>
          <button className="p-2 rounded-lg hover:bg-accent transition-colors text-muted-foreground">
            <MoreVertical size={18} />
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Progress Tracker */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center justify-between">
            {statusSteps.map((step, index) => {
              const isCompleted = index <= currentStep
              const isCurrent = index === currentStep
              return (
                <div key={step} className="flex items-center flex-1">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        isCompleted
                          ? "bg-primary text-white"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {isCompleted ? <CheckCircle size={16} /> : <div className="w-2 h-2 rounded-full bg-current" />}
                    </div>
                    <span className={`text-xs mt-1.5 capitalize ${isCurrent ? "text-primary font-medium" : "text-muted-foreground"}`}>
                      {step}
                    </span>
                  </div>
                  {index < statusSteps.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-2 ${index < currentStep ? "bg-primary" : "bg-muted"}`} />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Customer & Shipping */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-card rounded-xl border border-border p-5">
            <h3 className="text-sm font-semibold text-on-surface mb-3">Customer</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-medium">
                  {order.customerName.charAt(0)}
                </div>
                <span className="text-sm font-medium text-on-surface">{order.customerName}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-muted-foreground" />
                <span className="text-sm text-on-surface">{order.customerPhone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-muted-foreground" />
                <span className="text-sm text-on-surface">{order.customerEmail}</span>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-5">
            <h3 className="text-sm font-semibold text-on-surface mb-3">Shipping Address</h3>
            <div className="flex items-start gap-2">
              <MapPin size={14} className="text-muted-foreground mt-0.5" />
              <span className="text-sm text-on-surface">{order.customerAddress}</span>
            </div>
            <div className="mt-3 pt-3 border-t border-border">
              <p className="text-xs text-muted-foreground mb-1">Payment Method</p>
              <p className="text-sm font-medium text-on-surface">{order.paymentMethod}</p>
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="bg-card rounded-xl border border-border">
          <div className="px-5 py-4 border-b border-border">
            <h3 className="text-sm font-semibold text-on-surface">Order Items</h3>
          </div>
          <div className="divide-y divide-border">
            {order.items.map((item, index) => (
              <div key={index} className="px-5 py-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                  <ShoppingCart size={18} className="text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-on-surface">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{item.quantity}x @ {item.price}</p>
                </div>
                <span className="text-sm font-medium text-on-surface">{item.total}</span>
              </div>
            ))}
          </div>
          <div className="px-5 py-4 bg-background border-t border-border space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="text-on-surface">{order.subtotal}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Shipping</span>
              <span className="text-on-surface">{order.shipping}</span>
            </div>
            <div className="flex justify-between text-sm font-semibold pt-2 border-t border-border">
              <span className="text-on-surface">Total</span>
              <span className="text-primary">{order.total}</span>
            </div>
          </div>
        </div>

        {/* Note */}
        {order.note && (
          <div className="bg-card rounded-xl border border-border p-5">
            <h3 className="text-sm font-semibold text-on-surface mb-2">Note</h3>
            <p className="text-sm text-on-surface-variant">{order.note}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          {order.status === "pending" && (
            <>
              <button className="flex-1 py-2.5 px-4 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2">
                <Truck size={16} />
                Process Order
              </button>
              <button className="py-2.5 px-4 border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-medium rounded-lg transition-colors">
                Cancel
              </button>
            </>
          )}
          {order.status === "processing" && (
            <button className="flex-1 py-2.5 px-4 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2">
              <Truck size={16} />
              Mark as Shipped
            </button>
          )}
          {order.status === "shipped" && (
            <button className="flex-1 py-2.5 px-4 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2">
              <CheckCircle size={16} />
              Mark as Delivered
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
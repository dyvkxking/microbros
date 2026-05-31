"use client"

import * as React from "react"
import Link from "next/link"

export function AuthNavBar() {
  return (
    <nav className="px-6 py-4 border-b border-border bg-card">
      <div className="max-w-md mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2C6.48 2 2 6.48 2 12c0 1.54.36 2.98.97 4.29L2 22l5.71-.97A9.96 9.96 0 0012 22c5.52 0 10-4.48 10-10S17.52 2 12 2z"
                fill="#25D366"
              />
              <path
                d="M8 10.5c0-1.1.9-2 2-2h4c1.1 0 2 .9 2 2v5c0 1.1-.9 2-2 2h-4c-1.1 0-2-.9-2-2v-5z"
                fill="white"
              />
            </svg>
          </div>
          <span
            className="text-base font-semibold text-on-surface"
            style={{ fontFamily: "var(--font-outfit)" }}
          >
            BalasBro.ai
          </span>
        </Link>
      </div>
    </nav>
  )
}

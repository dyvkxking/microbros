"use client"

import { SWRConfig } from "swr"

function fetcher(url: string) {
  return fetch(url).then(async (res) => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return res.json()
  })
}

export function SWRProvider({ children }: { children: React.ReactNode }) {
  return (
    <SWRConfig
      value={{
        fetcher,
        // Dedupe requests within window focus
        dedupingInterval: 5000,
        // Don't revalidate on focus for better UX (less jitter)
        revalidateOnFocus: false,
        // Don't revalidate on reconnect (SWR handles this automatically)
        revalidateOnReconnect: true,
        // Retry failed requests 2 times
        errorRetryCount: 2,
        // Exponential backoff for retries (max 10 seconds)
        errorRetryInterval: 5000,
        // Keep data fresh for 30 seconds (ideal for dashboards)
        keepPreviousData: true,
      }}
    >
      {children}
    </SWRConfig>
  )
}
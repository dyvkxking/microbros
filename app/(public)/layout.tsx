"use client"

import dynamic from "next/dynamic"

const NavBar = dynamic(() => import("@/components/landing/nav-bar").then((m) => m.NavBar), {
  ssr: true,
  loading: () => <div className="h-16 bg-white" />,
})

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <NavBar />
      <main className="pt-16">{children}</main>
    </>
  )
}

import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

// Optimize font loading with display swap and preload
const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  title: "BalasBro.ai — Intelligent Efficiency for Business",
  description: "AI-powered WhatsApp automation for businesses.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={outfit.variable}>
      <body className="min-h-full flex flex-col antialiased">{children}</body>
    </html>
  );
}
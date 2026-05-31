import type { NextConfig } from "next"

const config: NextConfig = {
  // ===== DOCKER / CLOUD RUN =====
  output: "standalone",

  // ===== PERFORMANCE OPTIMIZATIONS =====

  // Enable React strict mode for better development detection of side effects
  reactStrictMode: true,

  // Production source maps for better debugging
  productionBrowserSourceMaps: false,

  // ===== IMAGE OPTIMIZATION =====
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
      {
        protocol: "https",
        hostname: "api.stripe.com",
      },
    ],
  },

  // ===== COMPILER OPTIMIZATIONS =====
  compiler: {
    // Remove console logs in production
    removeConsole: process.env.NODE_ENV === "production"
      ? { exclude: ["error", "warn"] }
      : false,
  },

  // ===== EXPERIMENTAL FEATURES =====
  experimental: {
    // Optimize package imports
    optimizePackageImports: [
      "lucide-react",
      "@radix-ui/react-accordion",
      "@radix-ui/react-tabs",
      "@radix-ui/react-separator",
      "date-fns",
      "sonner",
      "class-variance-authority",
      "clsx",
      "tailwind-merge",
    ],
  },

  // ===== HEADERS =====
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store, must-revalidate" },
        ],
      },
    ]
  },

  // ===== REDIRECTS =====
  async redirects() {
    return [
      {
        source: "/app/:path*",
        destination: "/:path*",
        permanent: false,
      },
    ]
  },
}

export default config
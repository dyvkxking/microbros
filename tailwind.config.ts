import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#1a5e3a",      // deep forest green
          50: "#e8f5ee",
          100: "#d1ebdd",
          500: "#1a5e3a",
          600: "#164d31",
          700: "#123e28",
        },
        accent: {
          DEFAULT: "#d4a843",      // Indonesian gold
          50: "#fdf8e8",
          100: "#f9efd1",
          500: "#d4a843",
          600: "#b8923a",
        },
        background: "#faf8f5",       // warm off-white
        foreground: "#1a1a1a",
        border: "#e8e4df",
        card: "#ffffff",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      borderRadius: {
        card: "8px",
        btn: "6px",
        input: "4px",
      },
    },
  },
  plugins: [],
};

export default config;
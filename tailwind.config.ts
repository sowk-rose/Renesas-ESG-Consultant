import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          50: "#f7f8fa",
          100: "#e8ebf0",
          200: "#c9d0dc",
          300: "#a4aebf",
          400: "#7d89a1",
          500: "#5f6b85",
          600: "#4a5469",
          700: "#3b4455",
          800: "#2b323f",
          900: "#1a1f28",
        },
        accent: {
          DEFAULT: "#c41230",
          muted: "#9a0e26",
        },
        forest: "#0f5132",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
} satisfies Config;

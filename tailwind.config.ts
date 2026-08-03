import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#F5F5F5",
        "canvas-muted": "#EFEFEA",
        surface: "#FFFFFF",
        ink: {
          DEFAULT: "#18181B",
          muted: "#71717A",
          subtle: "#A1A1AA",
        },
        editorial: {
          border: "#E4E4E7",
          hairline: "rgba(228, 228, 231, 0.8)",
          accent: "#27272A",
        },
        orb: {
          mint: "rgba(167, 243, 208, 0.35)",
          peach: "rgba(254, 215, 170, 0.35)",
          lavender: "rgba(221, 214, 254, 0.35)",
          sky: "rgba(186, 230, 253, 0.35)",
          rose: "rgba(254, 205, 211, 0.35)",
        }
      },
      fontFamily: {
        serif: ["var(--font-serif)", "EB Garamond", "Garamond", "Georgia", "serif"],
        sans: ["var(--font-sans)", "Inter", "system-ui", "-apple-system", "sans-serif"],
      },
      borderRadius: {
        pill: "9999px",
        card: "1rem",
      },
      boxShadow: {
        minimal: "0 1px 2px 0 rgba(0, 0, 0, 0.03)",
        card: "0 2px 8px -2px rgba(0, 0, 0, 0.04), 0 1px 3px 0 rgba(0, 0, 0, 0.02)",
      },
      animation: {
        pulseSlow: "pulseSlow 8s ease-in-out infinite alternate",
        float: "float 10s ease-in-out infinite",
      },
      keyframes: {
        pulseSlow: {
          "0%": { transform: "scale(1) translate(0px, 0px)", opacity: "0.6" },
          "100%": { transform: "scale(1.15) translate(20px, -20px)", opacity: "0.9" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        }
      }
    },
  },
  plugins: [],
};

export default config;

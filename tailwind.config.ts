import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: "#ffffff",
          secondary: "#f8f9fa",
          tertiary: "#f1f3f5",
          border: "#e9ecef",
        },
        "surface-dark": {
          DEFAULT: "#1a1b1e",
          secondary: "#25262b",
          tertiary: "#2c2e33",
          border: "#373a40",
        },
        accent: {
          DEFAULT: "#228be6",
          hover: "#1c7ed6",
          muted: "#dbe4ff",
        },
        priority: {
          high: "#fa5252",
          medium: "#fd7e14",
          low: "#228be6",
        },
      },
      animation: {
        "check-strike": "checkStrike 0.4s ease-out forwards",
        "fade-in": "fadeIn 0.2s ease-out",
        "slide-in": "slideIn 0.25s ease-out",
      },
      keyframes: {
        checkStrike: {
          "0%": { textDecorationColor: "transparent", opacity: "1" },
          "50%": { textDecorationColor: "currentColor", opacity: "0.7" },
          "100%": { textDecorationColor: "currentColor", opacity: "0.5" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideIn: {
          "0%": { transform: "translateX(16px)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};

export default config;

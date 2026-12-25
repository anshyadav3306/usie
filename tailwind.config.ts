import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f7f5f3",
          100: "#efebe7",
          200: "#e2d9d2",
          300: "#cab9ad",
          400: "#ac9386",
          500: "#8e7467",
          600: "#775e53",
          700: "#5f4b43",
        },
        blush: { 50: "#faf6f3", 100: "#f2e9e3", 200: "#e8d7cf" },
        ink: { DEFAULT: "#292521", soft: "#514a44", muted: "#817970" },
      },
      fontFamily: { sans: ["var(--font-nunito)", "system-ui", "sans-serif"] },
      borderRadius: { bubble: "20px" },
      boxShadow: {
        soft: "0 2px 8px rgba(41, 37, 33, 0.08)",
        card: "0 1px 3px rgba(41, 37, 33, 0.06)",
      },
    },
  },
  plugins: [],
};
export default config;

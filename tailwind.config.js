/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Dark, ink-like backgrounds with a warm gold accent.
        ink: {
          950: "#0b0b0e",
          900: "#121212",
          800: "#181818",
          700: "#1f1f22",
          600: "#2a2a2e",
          500: "#3a3a40",
        },
        // Gold amber: reads like gilt lettering on a clothbound spine.
        accent: {
          DEFAULT: "#e0b344",
          hover: "#f0c257",
          muted: "#8a6d1e",
        },
        // Parchment cream for quotes and paper-like moments. Sits naturally
        // next to the gold accent, both drawn from the same warm family.
        parchment: {
          DEFAULT: "#e9d6a7",
          soft: "#d9c48c",
          deep: "#7a6a45",
        },
        text: {
          primary: "#ffffff",
          secondary: "#b3b3b3",
          muted: "#7a7a7a",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-sans)",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 8px 24px rgba(0,0,0,0.5)",
        glow: "0 0 48px rgba(224, 179, 68, 0.28)",
      },
      animation: {
        "pulse-soft": "pulseSoft 2.5s ease-in-out infinite",
        float: "float 6s ease-in-out infinite",
        "drift-a": "driftA 14s ease-in-out infinite",
        "drift-b": "driftB 19s ease-in-out infinite",
        "drift-c": "driftC 23s ease-in-out infinite",
        "book-float": "bookFloat 16s ease-in-out infinite",
        "book-float-reverse": "bookFloatReverse 21s ease-in-out infinite",
        "holo-shimmer": "holoShimmer 9s ease-in-out infinite",
      },
      keyframes: {
        pulseSoft: {
          "0%, 100%": { opacity: 0.7, transform: "scale(1)" },
          "50%": { opacity: 1, transform: "scale(1.04)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        driftA: {
          "0%, 100%": { transform: "translate(0, 0)" },
          "50%": { transform: "translate(10px, -14px)" },
        },
        driftB: {
          "0%, 100%": { transform: "translate(0, 0)" },
          "50%": { transform: "translate(-12px, 10px)" },
        },
        driftC: {
          "0%, 100%": { transform: "translate(0, 0) rotate(-1deg)" },
          "50%": { transform: "translate(8px, -10px) rotate(1deg)" },
        },
        bookFloat: {
          "0%, 100%": { transform: "translateY(0) rotate(4deg)" },
          "50%": { transform: "translateY(-12px) rotate(6deg)" },
        },
        bookFloatReverse: {
          "0%, 100%": { transform: "translateY(0) rotate(-8deg)" },
          "50%": { transform: "translateY(-10px) rotate(-10deg)" },
        },
        holoShimmer: {
          "0%, 100%": { filter: "hue-rotate(0deg)", opacity: "0.9" },
          "50%": { filter: "hue-rotate(25deg)", opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        surface: "var(--surface)",
        text: "var(--text)",
        "text-muted": "var(--text-muted)",
        primary: {
          DEFAULT: "var(--primary)",
          fg: "var(--primary-fg)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          fg: "var(--accent-fg)",
        },
        danger: {
          DEFAULT: "var(--danger)",
          fg: "var(--danger-fg)",
        },
        highlight: {
          DEFAULT: "var(--highlight)",
          fg: "var(--highlight-fg)",
        },
        success: {
          DEFAULT: "var(--success)",
          fg: "var(--success-fg)",
        },
        info: {
          DEFAULT: "var(--info)",
          fg: "var(--info-fg)",
        },
        "disabled-bg": "var(--disabled-bg)",
        "disabled-fg": "var(--disabled-fg)",
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        sans: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
}

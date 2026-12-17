/** @type {import('tailwindcss').Config} */
// Colors read CSS variables defined in src/index.css so they support opacity
// modifiers (bg-accent/10) and can be re-themed without touching components.
const token = (name) => `rgb(var(--color-${name}) / <alpha-value>)`;

// eslint-disable-next-line no-undef
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: token("paper"),
        sunken: token("sunken"),
        raised: token("raised"),
        ink: token("ink"),
        muted: token("muted"),
        line: token("line"),
        "line-strong": token("line-strong"),
        accent: token("accent"),
        "accent-strong": token("accent-strong"),
        ok: token("ok"),
        warn: token("warn"),
        danger: token("danger"),
        code: {
          bg: token("code-bg"),
          fg: token("code-fg"),
          keyword: token("code-keyword"),
          string: token("code-string"),
          number: token("code-number"),
          builtin: token("code-builtin"),
          comment: token("code-comment"),
        },
      },
      fontFamily: {
        display: ["var(--font-display)"],
        sans: ["var(--font-sans)"],
        mono: ["var(--font-mono)"],
      },
      fontSize: {
        display: [
          "clamp(2.25rem, 1.4rem + 3.6vw, 4rem)",
          { lineHeight: "1.05", letterSpacing: "-0.02em" },
        ],
        title: [
          "clamp(1.5rem, 1.2rem + 1.2vw, 2.25rem)",
          { lineHeight: "1.15", letterSpacing: "-0.01em" },
        ],
      },
      borderRadius: {
        control: "var(--radius-control)",
        card: "var(--radius-card)",
      },
      boxShadow: {
        raised: "var(--shadow-raised)",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-in-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: 0, transform: "translateY(10px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

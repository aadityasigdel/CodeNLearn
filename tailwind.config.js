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
        "reveal-up": "revealUp 0.5s cubic-bezier(0.4,0,0.2,1) both",
        drift: "drift 6s ease-in-out infinite",
        twinkle: "twinkle 2.4s ease-in-out infinite",
        "badge-pop": "badgePop 0.5s cubic-bezier(0.34,1.56,0.64,1) forwards",
        ripple: "ripple 0.7s ease-out forwards",
        "draw-check": "drawPath 0.35s ease-out forwards",
        spark: "spark 0.5s ease-out forwards",
        shake: "shake 0.4s ease-in-out",
        shimmer: "shimmer 1.6s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: 0, transform: "translateY(10px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        revealUp: {
          "0%": { opacity: 0, transform: "translateY(16px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        drift: {
          "0%, 100%": { opacity: 0.35, transform: "translateX(0)" },
          "50%": { opacity: 0.7, transform: "translateX(2px)" },
        },
        twinkle: {
          "0%, 100%": { opacity: 0.25, transform: "scale(0.8)" },
          "50%": { opacity: 1, transform: "scale(1.15)" },
        },
        badgePop: {
          "0%": { opacity: 0, transform: "scale(0.5)" },
          "60%": { opacity: 1, transform: "scale(1.08)" },
          "100%": { opacity: 1, transform: "scale(1)" },
        },
        ripple: {
          "0%": { opacity: 0.5, transform: "scale(0.6)" },
          "100%": { opacity: 0, transform: "scale(1.5)" },
        },
        drawPath: {
          to: { strokeDashoffset: 0 },
        },
        spark: {
          "0%": { opacity: 1, transform: "scale(0.3) translateY(0)" },
          "100%": { opacity: 0, transform: "scale(1) translateY(-6px)" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%": { transform: "translateX(-4px)" },
          "40%": { transform: "translateX(4px)" },
          "60%": { transform: "translateX(-2px)" },
          "80%": { transform: "translateX(2px)" },
        },
        shimmer: {
          to: { transform: "translateX(100%)" },
        },
      },
    },
  },
  plugins: [],
};

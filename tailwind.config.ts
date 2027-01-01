import type { Config } from "tailwindcss";

// Every color comes from a variable in globals.css, which has a light and a dark value.
export default {
  darkMode: "class",
  content: ["./src/app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        page: "var(--page)",
        panel: "var(--panel)",
        ink: "var(--ink)",
        soft: "var(--soft)",
        line: "var(--line)",
        pick: "var(--pick)",
        action: "var(--action)",
        "on-action": "var(--on-action)",
        accent: "var(--accent)",
        danger: "var(--danger)",
        ember: "#F2622E",
        night: "#343A86",
        midnight: "#171A3D",
        peach: "#FFE3D3",
        rust: "#6E2105",
      },
      fontFamily: {
        sans: ["var(--font-onest)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;

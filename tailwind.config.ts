import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        base: "#0A2647",
        panel: "#0D2E52",
        panelAlt: "#0F3460",
        line: "#1B4A73",
        lineBright: "#2C6E9B",
        muted: "#5A87AA",
        mutedBright: "#6FA3C7",
        paper: "#E8DCC8",
        paperBright: "#F5EFE0",
        amber: "#FFB000",
      },
      fontFamily: {
        mono: ["'JetBrains Mono'", "'Space Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;

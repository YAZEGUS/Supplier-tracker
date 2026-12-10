import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: { extend: { colors: { ink: "#14161a", panel: "#1d2025", line: "#2e333a", accent: "#f2b632", ok: "#5fcf8a", late: "#ff7a59" } } },
  plugins: [],
} satisfies Config;

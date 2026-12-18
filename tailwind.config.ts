import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#071B33",
          light: "#0D2747",
          deep: "#041122"
        },
        steel: {
          DEFAULT: "#123C63",
          light: "#1C5385"
        },
        silver: {
          DEFAULT: "#BFC8D2",
          light: "#E4E9EF",
          dark: "#8A97A6"
        },
        graphite: {
          DEFAULT: "#171C22",
          light: "#222933",
          border: "#2B3440"
        },
        amberaccent: {
          DEFAULT: "#F28C28",
          hover: "#D97716"
        }
      },
      fontFamily: {
        heading: ["var(--font-sora)", "var(--font-space-grotesk)", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-ibm-plex-mono)", "monospace"]
      },
      backgroundImage: {
        "metallic-grid":
          "linear-gradient(to right, rgba(191,200,210,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(191,200,210,0.06) 1px, transparent 1px)",
        "navy-radial":
          "radial-gradient(circle at 20% 20%, rgba(18,60,99,0.45), rgba(7,27,51,0.98) 65%)"
      },
      backgroundSize: {
        "grid-48": "48px 48px"
      }
    }
  },
  plugins: []
};

export default config;

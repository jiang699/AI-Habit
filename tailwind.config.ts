import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#17211f",
        moss: "#41695d",
        leaf: "#3d8f72",
        mint: "#dcefe7",
        coral: "#dc685f",
        sun: "#e9b44c"
      },
      boxShadow: {
        soft: "0 18px 50px rgba(23, 33, 31, 0.12)"
      }
    }
  },
  plugins: []
};

export default config;

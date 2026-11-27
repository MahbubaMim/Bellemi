import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        blush: "#F8E1E7",
        rose: "#E8A0B4",
        mauve: "#B98B9C",
        ivory: "#FFF8F3",
        gold: "#C9A66B",
        champagne: "#C9A66B",
        "champagne-light": "#DFCA9B",
        plum: "#3D2B3A",
        "plum-light": "#594254",
        brand: {
          blush: "#F8E1E7",
          rose: "#E8A0B4",
          mauve: "#B98B9C",
          ivory: "#FFF8F3",
          gold: "#C9A66B",
          champagne: "#C9A66B",
          "champagne-light": "#DFCA9B",
          plum: "#3D2B3A",
          "plum-light": "#594254",
        },
      },
      fontFamily: {
        serif: ['"Times New Roman"', "Times", "Georgia", "serif"],
        playfair: ['"Times New Roman"', "Times", "Georgia", "serif"],
        sans: ['"Times New Roman"', "Times", "Georgia", "serif"],
        poppins: ['"Times New Roman"', "Times", "Georgia", "serif"],
      },
      boxShadow: {
        "2xs": "0 1px 2px 0 rgba(61, 43, 58, 0.05)",
        xs: "0 1px 3px 0 rgba(61, 43, 58, 0.07), 0 1px 2px -1px rgba(61, 43, 58, 0.05)",
        soft: "0 4px 20px -2px rgba(61, 43, 58, 0.06), 0 2px 6px -1px rgba(61, 43, 58, 0.04)",
        hover: "0 12px 30px -4px rgba(61, 43, 58, 0.12), 0 4px 10px -2px rgba(61, 43, 58, 0.06)",
        luxury: "0 20px 40px -10px rgba(61, 43, 58, 0.15)",
      },
    },
  },
  plugins: [],
};

export default config;

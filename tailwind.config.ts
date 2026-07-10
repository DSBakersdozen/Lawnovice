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
        sage: "#6d7f68",
        mint: "#d8ebe2",
        ochre: "#c18a28",
        coral: "#c95f4a"
      }
    }
  },
  plugins: []
};

export default config;

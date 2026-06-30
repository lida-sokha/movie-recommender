import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        "bg-deep": "#140E1F",         // overall page background — deep violet-black
        "bg-panel": "#1C1530",        // card backgrounds, sidebar
        "bg-panel-raised": "#251B3D", // poster placeholder, input fields
        marquee: "#9B5DE5",           // purple accent (buttons, tag pills, progress bar)
        "marquee-bright": "#B98EF0",  // lighter purple (hover states, glow)
        velvet: "#F2545B",            // warm coral-red, kept for error states
        cream: "#F4F1FA",             // main text — cool-toned off-white
        muted: "#9890AC",             // secondary text, like the sidebar nav labels
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
        mono: ["var(--font-mono)"],
      },
    },
  },
  plugins: [],
};
export default config;

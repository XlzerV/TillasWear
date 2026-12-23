/** Design tokens mirrored in src/app/globals.css (@theme + :root). */
export const tokens = {
  colors: {
    obsidian: "#0E1113",
    slate: {
      900: "#151B1F",
      800: "#1D262B",
      700: "#2A353B",
      600: "#3A474E",
    },
    forest: "#0D5C34",
    gold: "#D4AF37",
    white: "#FFFFFF",
    muted: "rgba(255,255,255,.65)",
    hairline: "rgba(255,255,255,.12)",
  },
  radius: {
    button: "8px",
    card: "18px",
    input: "8px",
  },
  motion: {
    fast: "300ms",
    base: "400ms",
    slow: "500ms",
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
  typography: {
    display: "'Archivo Variable', 'Archivo', sans-serif",
    displayWidth: 125,
    displayWeight: 900,
    body: "'Inter Variable', 'Inter', sans-serif",
  },
} as const;

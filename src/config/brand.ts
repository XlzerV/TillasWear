/**
 * TILLASWEAR — single source of truth for brand identity.
 * All copy, marks, palette and media paths live here.
 */
export const brand = {
  name: "TILLASWEAR",
  headerWordmark: "TILLASWEAR",
  heroWordmark: "TILLAS",
  slogan: "ROOTS NEVER FADE",
  origin: "DJURDJURA · KABYLIE · ALGÉRIE",
  /** @deprecated legacy aliases used by pre-rebuild pages */
  wordmark: "TILLAS",
  collection: "IDURAR — 01",
  country: "DZ",
  currency: "DA",
  currencyCode: "DZD",
  freeShippingThreshold: 3,
  description:
    "Premium Kabyle-heritage streetwear. 100% premium cotton, 340 GSM heavyweight fleece, boxy oversized fit.",
  email: "tillaswear@gmail.com",
  phone: "+213783252230",
  whatsappNumber: "213783252230",
  domain: "https://tillaswearstore.vercel.app",
  socials: {
    instagram: "https://instagram.com/tillaswear",
    tiktok: "https://tiktok.com/@tillaswear",
    facebook: "https://facebook.com/tillaswear",
    x: "https://x.com/tillaswear",
  },
  colors: {
    background: "#0E1113",
    surface: "#151B1F",
    foreground: "#FFFFFF",
    accent: "#D4AF37",
    forest: "#0D5C34",
  },
  assets: {
    logo: "/brand/logo.jpg",
    logoSymbol: "/brand/logo.jpg",
    favicon: "/brand/favicon-32.png",
    icon192: "/brand/icon-192.png",
    appleIcon: "/brand/apple-touch-icon.png",
    og: "/brand/og.jpg",
    heroBg: "/brand/hero-bg.jpg",
    hoodieFront: "/brand/poster-tillas.jpg",
    hoodieBack: "/brand/hoodie-back.jpg",
    posterIdurar: "/brand/poster-idurar.jpg",
    posterTillas: "/brand/poster-tillas.jpg",
    story: "/images/about.jpg",
    kabylie: "/images/hero-2.jpg",
  },
} as const;

export const palette = {
  obsidian: "#0E1113",
  slate900: "#151B1F",
  slate800: "#1D262B",
  slate700: "#2A353B",
  slate600: "#3A474E",
  forest: "#0D5C34",
  gold: "#D4AF37",
  white: "#FFFFFF",
  muted: "rgba(255,255,255,.65)",
  hairline: "rgba(255,255,255,.12)",
} as const;

export type ColorwayKey = "obsidian-green-yellow" | "obsidian-gold";

export type HeroColorway = {
  id: ColorwayKey;
  name: string;
  nameAr: string;
  swatch: { primary: string; secondary: string; label: string };
  front: string;
  back: string;
};

export const heroColorways: HeroColorway[] = [
  {
    id: "obsidian-green-yellow",
    name: "Obsidian Green & Yellow",
    nameAr: "أوبسيديان أخضر وأصفر",
    swatch: { primary: palette.forest, secondary: palette.gold, label: "Obsidian Green & Yellow" },
    front: brand.assets.hoodieFront,
    back: brand.assets.hoodieBack,
  },
  {
    id: "obsidian-gold",
    name: "Obsidian Gold",
    nameAr: "أوبسيديان ذهبي",
    swatch: { primary: palette.obsidian, secondary: palette.gold, label: "Obsidian Gold" },
    front: brand.assets.hoodieFront,
    back: brand.assets.hoodieBack,
  },
];

export const hoodieSpecs =
  "100% Premium Cotton · 340 GSM · Boxy Oversized Fit";

export const paletteLegend = [
  { name: "OBSIDIAN BLACK", hex: "#0E1113" },
  { name: "FOREST GREEN", hex: "#0D5C34" },
  { name: "KABYLE GOLD", hex: "#D4AF37" },
] as const;

export const craftDetails = [
  "100% PREMIUM COTTON",
  "HEAVYWEIGHT FLEECE",
  "BOXY OVERSIZED FIT",
  "UNISEX DESIGN",
] as const;

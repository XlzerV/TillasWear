/**
 * TILLASWEAR — single source of truth for brand identity, drop and products.
 * One drop: DJURDJURA 01. Two hoodies: Black-Gold and Black-Green-Yellow.
 */
export const brand = {
  name: "TILLASWEAR",
  headerWordmark: "TILLASWEAR",
  heroWordmark: "TILLAS",
  slogan: "ROOTS NEVER FADE",
  origin: "DJURDJURA · KABYLIE · ALGÉRIE",
  drop: "DJURDJURA 01",
  tagline: "Culture. Identité. Style.",
  domain: "https://tillaswearstore.vercel.app",
  founded: "2025",
  city: "Alger",
  country: "Algérie",
  countryAr: "الجزائر",
  /** @deprecated legacy alias */
  collection: "DJURDJURA 01",
  /** @deprecated legacy alias */
  wordmark: "TILLAS",
  currency: "DA",
  currencyCode: "DZD",
  price: 6500,
  freeShippingThreshold: 3,
  description:
    "Premium Kabyle-heritage streetwear. 100% premium cotton, 340 GSM heavyweight fleece, boxy oversized fit.",
  email: "tillaswear@gmail.com",
  phone: "+213783252230",
  whatsappNumber: "213783252230",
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
    og: "/brand/hero-bg.jpg",
    heroBg: "/brand/hero-bg.jpg",
    background: "/brand/background.jpg",
    mountains: "/brand/mountains.jpg",
    kabylie: "/brand/hero-bg.jpg",
    /** @deprecated legacy aliases */
    hero: "/brand/hero-bg.jpg",
    poster: "/brand/hero-bg.jpg",
    product: "/brand/hoodie-black-gold.jpg",
    hoodieBlackGold: "/brand/hoodie-black-gold.jpg",
    hoodieBlackGreenYellow: "/brand/hoodie-black-green-yellow.jpg",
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

export type ColorwayKey = "black-green-yellow" | "black-gold";

export type HeroColorway = {
  id: ColorwayKey;
  slug: string;
  name: string;
  nameAr: string;
  swatch: { primary: string; secondary: string; label: string };
  front: string;
  back: string;
};

/** The two official hoodies of drop DJURDJURA 01. */
export const heroColorways: HeroColorway[] = [
  {
    id: "black-green-yellow",
    slug: "hoodie-black-green-yellow",
    name: "Black-Green-Yellow",
    nameAr: "أسود-أخضر-أصفر",
    swatch: { primary: palette.forest, secondary: palette.gold, label: "Black-Green-Yellow" },
    front: brand.assets.hoodieBlackGreenYellow,
    back: brand.assets.hoodieBlackGreenYellow,
  },
  {
    id: "black-gold",
    slug: "hoodie-black-gold",
    name: "Black-Gold",
    nameAr: "أسود-ذهبي",
    swatch: { primary: palette.obsidian, secondary: palette.gold, label: "Black-Gold" },
    front: brand.assets.hoodieBlackGold,
    back: brand.assets.hoodieBlackGold,
  },
];

export const dropProducts = heroColorways.map((colorway) => ({
  slug: colorway.slug,
  name: `Hoodie TILLAS — ${colorway.name}`,
  nameAr: `هودي تيلاس — ${colorway.nameAr}`,
  colorway: colorway.name,
  image: colorway.front,
  price: brand.price,
}));

/** Default DTF print supplement in DA; editable by the owner in /admin/parametres. */
export const defaultDtfFee = 500;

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

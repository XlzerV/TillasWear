/**
 * TillasWear brand identity.
 *
 * This is the single source of truth for the brand name, wordmark, slogan,
 * origin line and brand assets. Change it here and the storefront updates.
 */
export const brand = {
  name: "TillasWear",
  wordmark: "TILLAS",
  slogan: "ROOTS NEVER FADE",
  origin: "JURJURA · KABYLIE · ALGÉRIE",
  tagline: "Culture. Identité. Style.",
  domain: "WWW.TILLASWEAR.COM",
  collection: "IDURAR — 01",
  founded: "2025",
  city: "Alger",
  country: "Algérie",
  countryAr: "الجزائر",
  email: "hello@tillaswear.com",
  colors: {
    background: "#0A0A0A",
    surface: "#111111",
    line: "#1F1F1F",
    cream: "#F5EFE0",
    muted: "#9A9486",
    gold: "#C9A44C",
    highlight: "#FFE01B",
  },
  assets: {
    logo: "/brand/logo.jpg",
    favicon: "/brand/favicon-32.png",
    appleIcon: "/brand/apple-touch-icon.png",
    icon192: "/brand/icon-192.png",
    icon512: "/brand/icon-512.png",
    og: "/brand/og.jpg",
    hero: "/brand/poster-idurar.jpg",
    poster: "/brand/poster-tillas.jpg",
    product: "/brand/hoodie-back.jpg",
  },
} as const;

export type Brand = typeof brand;

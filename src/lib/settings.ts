import { prisma } from "./prisma";

export type StoreSettings = {
  id: number;
  announcement: string;
  announcementAr: string;
  announcementEnabled: boolean;
  freeShippingThreshold: number;
  whatsappNumber: string;
  contactEmail: string;
  contactPhone: string;
  ownerEmail: string;
  telegramBotToken: string;
  telegramChatId: string;
  facebookPixel: string;
  tiktokPixel: string;
  socialFacebook: string;
  socialInstagram: string;
  socialTwitter: string;
  socialTiktok: string;
  metaTitle: string;
  metaDescription: string;
  defaultHomeFee: number;
  defaultDeskFee: number;
  dtfFee: number;
  updatedAt?: Date;
};

export const DEFAULT_SETTINGS: StoreSettings = {
  id: 1,
  announcement: "Livraison gratuite à partir de 3 articles commandés",
  announcementAr: "التوصيل مجاني ابتداءً من 3 قطع",
  announcementEnabled: true,
  freeShippingThreshold: 3,
  whatsappNumber: "213783252230",
  contactEmail: "tillaswear@gmail.com",
  contactPhone: "+213783252230",
  ownerEmail: "hello@tillaswear.com",
  telegramBotToken: "",
  telegramChatId: "",
  facebookPixel: "",
  tiktokPixel: "",
  socialFacebook: "https://facebook.com/tillaswear",
  socialInstagram: "https://instagram.com/tillaswear",
  socialTwitter: "https://x.com/tillaswear",
  socialTiktok: "https://tiktok.com/@tillaswear",
  metaTitle: "TillasWear — Culture. Identité. Style.",
  metaDescription:
    "Streetwear algérien inspiré de notre culture et de notre identité. Livraison partout en Algérie, paiement à la livraison.",
  defaultHomeFee: 700,
  defaultDeskFee: 450,
  dtfFee: 500,
};

export async function getSettings(): Promise<StoreSettings> {
  try {
    const settings = await prisma.setting.findUnique({ where: { id: 1 } });
    if (settings) return settings as StoreSettings;

    const created = await prisma.setting.create({
      data: { id: 1 },
    });
    return created as StoreSettings;
  } catch {
    // Graceful fallback while the database is temporarily unreachable.
    // Avoid console.error so Next.js does not raise a client-visible error overlay.
    console.warn("Settings unavailable; using defaults");
    return DEFAULT_SETTINGS;
  }
}

export function getAnnouncement(settings: StoreSettings, locale: string) {
  if (locale === "ar" && settings.announcementAr) {
    return settings.announcementAr;
  }
  return settings.announcement;
}

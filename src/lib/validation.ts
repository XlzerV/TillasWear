import { z } from "zod";
import { ALGERIA_PHONE_REGEX } from "./algeria";

const turnstileToken = z.string().trim().max(4096).optional();

export const newsletterSchema = z.object({
  email: z
    .string()
    .trim()
    .min(5, "Email invalide")
    .max(254, "Email trop long")
    .email("Adresse email invalide")
    .transform((value) => value.toLowerCase()),
  locale: z.enum(["fr", "en", "ar"]).default("fr"),
  turnstileToken,
});

export const cartItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(20),
  size: z.string().trim().max(30).default(""),
  color: z.string().trim().max(50).default(""),
  dtf: z.boolean().default(false),
});

export const checkoutSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Le nom doit contenir au moins 3 caractères")
    .max(100, "Nom trop long"),
  phone: z
    .string()
    .trim()
    .transform((value) => value.replace(/[\s.-]/g, ""))
    .refine((value) => ALGERIA_PHONE_REGEX.test(value), {
      message: "Numéro de téléphone algérien invalide",
    }),
  email: z
    .union([z.string().trim().email("Email invalide"), z.literal("")])
    .optional()
    .default(""),
  wilayaCode: z.coerce.number().int().min(1).max(69),
  commune: z.string().trim().min(1, "Commune requise").max(120),
  address: z
    .string()
    .trim()
    .min(8, "Adresse trop courte")
    .max(500, "Adresse trop longue"),
  deliveryType: z.enum(["home", "desk"]),
  notes: z.string().trim().max(800, "Notes trop longues").optional().default(""),
  items: z.array(cartItemSchema).min(1, "Panier vide").max(40),
  turnstileToken,
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type CartItemInput = z.infer<typeof cartItemSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Email invalide").max(254),
  password: z.string().min(1, "Mot de passe requis").max(200),
  totpCode: z.string().trim().regex(/^\d{6}$/).optional(),
  totpChallenge: z.string().trim().max(2048).optional(),
  turnstileToken,
});

export const trackOrderSchema = z.object({
  orderNumber: z.string().trim().min(6).max(40),
  phone: z
    .string()
    .trim()
    .max(30)
    .transform((value) => value.replace(/[\s.-]/g, ""))
    .refine((value) => value.length >= 8 && value.length <= 20),
  turnstileToken,
});

export const totpSetupSchema = z.object({
  secret: z.string().trim().regex(/^[A-Z2-7]{32}$/),
  code: z.string().trim().regex(/^\d{6}$/),
});

export const totpDisableSchema = z.object({
  password: z.string().min(1).max(200),
  code: z.string().trim().regex(/^\d{6}$/),
});

/** Shared Zod schemas for admin server actions (Zod/Prisma-only). */
export const adminProductSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug invalide"),
  name: z.string().trim().min(2).max(200),
  nameAr: z.string().trim().max(200).default(""),
  description: z.string().trim().max(3000).default(""),
  descriptionAr: z.string().trim().max(3000).default(""),
  category: z.string().trim().min(1).max(80),
  price: z.coerce.number().int().min(0).max(10_000_000),
  compareAtPrice: z
    .preprocess((value) => (value === "" || value === null || value === undefined ? null : value),
      z.coerce.number().int().min(0).max(10_000_000).nullable())
    .default(null),
  dtfEnabled: z.boolean().default(false),
  dtfFee: z
    .preprocess((value) => (value === "" || value === null || value === undefined ? null : value),
      z.coerce.number().int().min(0).max(10_000_000).nullable())
    .default(null),
  stock: z.coerce.number().int().min(0).max(1_000_000),
  visible: z.boolean().default(true),
  featured: z.boolean().default(false),
  images: z.array(z.string().trim().max(500)).max(8).default([]),
  sizes: z.array(z.string().trim().max(30)).max(20).default([]),
  colors: z.array(z.string().trim().max(50)).max(20).default([]),
});

export const adminCollectionSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug invalide"),
  title: z.string().trim().min(2).max(200),
  titleAr: z.string().trim().max(200).default(""),
  description: z.string().trim().max(3000).default(""),
  descriptionAr: z.string().trim().max(3000).default(""),
  images: z.array(z.string().trim().max(500)).max(8).default([]),
  featuredProductId: z.string().trim().max(100).nullable().optional(),
  visible: z.boolean().default(true),
  position: z.coerce.number().int().min(0).max(1000).default(0),
});

export const adminSettingsSchema = z.object({
  announcement: z.string().trim().min(1, "Annonce requise").max(300),
  announcementAr: z.string().trim().max(300).default(""),
  announcementEnabled: z.boolean().default(true),
  freeShippingThreshold: z.coerce.number().int().min(1).max(20),
  whatsappNumber: z.string().trim().min(6, "Numéro WhatsApp invalide").max(30),
  contactEmail: z.string().trim().email("Email de contact invalide"),
  contactPhone: z.string().trim().max(30),
  ownerEmail: z.string().trim().email("Email propriétaire invalide"),
  socialFacebook: z.string().trim().max(300),
  socialInstagram: z.string().trim().max(300),
  socialTwitter: z.string().trim().max(300),
  socialTiktok: z.string().trim().max(300),
  facebookPixel: z.string().trim().max(100),
  tiktokPixel: z.string().trim().max(100),
  telegramBotToken: z.string().trim().max(300),
  telegramChatId: z.string().trim().max(100),
  metaTitle: z.string().trim().max(200),
  metaDescription: z.string().trim().max(500),
  defaultHomeFee: z.coerce.number().int().min(0).max(100000),
  defaultDeskFee: z.coerce.number().int().min(0).max(100000),
  dtfFee: z.coerce.number().int().min(0).max(100000),
});

export const orderStatusSchema = z.enum([
  "new",
  "confirmed",
  "shipped",
  "delivered",
  "returned",
  "cancelled",
]);

export const adminIdSchema = z.string().trim().min(1).max(100);

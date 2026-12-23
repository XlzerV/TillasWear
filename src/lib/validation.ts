import { z } from "zod";
import { ALGERIA_PHONE_REGEX } from "./algeria";

export const newsletterSchema = z.object({
  email: z
    .string()
    .trim()
    .min(5, "Email invalide")
    .max(254, "Email trop long")
    .email("Adresse email invalide")
    .transform((value) => value.toLowerCase()),
  locale: z.enum(["fr", "ar"]).default("fr"),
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
  wilayaCode: z.coerce.number().int().min(1).max(200),
  commune: z.string().trim().min(1, "Commune requise").max(120),
  address: z
    .string()
    .trim()
    .min(8, "Adresse trop courte")
    .max(500, "Adresse trop longue"),
  deliveryType: z.enum(["home", "desk"]),
  notes: z.string().trim().max(800, "Notes trop longues").optional().default(""),
  items: z.array(cartItemSchema).min(1, "Panier vide").max(40),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type CartItemInput = z.infer<typeof cartItemSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Email invalide"),
  password: z.string().min(6, "Mot de passe trop court").max(200),
});

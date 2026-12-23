"use server";

import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getWilayaName } from "@/lib/algeria";
import { slugify, stringifyArray } from "@/lib/utils";

export type FormState = { error?: string; success?: string };

const ALLOWED_IMAGES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

function readNumber(value: FormDataEntryValue | null, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

async function collectImages(formData: FormData): Promise<string[]> {
  const existing = String(formData.get("existingImages") || "[]");
  let images: string[] = [];
  try {
    const parsed = JSON.parse(existing);
    if (Array.isArray(parsed)) images = parsed.filter((x) => typeof x === "string");
  } catch {
    images = [];
  }

  const urls = String(formData.get("imageUrls") || "")
    .split(/\r?\n/)
    .map((url) => url.trim())
    .filter((url) => url.startsWith("http://") || url.startsWith("https://") || url.startsWith("/"));

  const files = formData
    .getAll("images")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);

  if (files.length > 0) {
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    for (const file of files) {
      if (file.size > 8 * 1024 * 1024) {
        throw new Error("Chaque image doit faire moins de 8 Mo.");
      }
      const extension = ALLOWED_IMAGES[file.type];
      if (!extension) {
        throw new Error("Format d'image non supporté (JPG, PNG, WebP ou AVIF).");
      }
      const fileName = `${Date.now()}-${randomUUID()}.${extension}`;
      const buffer = Buffer.from(await file.arrayBuffer());
      try {
        await writeFile(path.join(uploadDir, fileName), buffer);
      } catch {
        throw new Error(
          "L'upload local a échoué. Sur Vercel, utilisez plutôt une URL d'image externe.",
        );
      }
      images.push(`/uploads/${fileName}`);
    }
  }

  return Array.from(new Set([...images, ...urls])).slice(0, 8);
}

function emptyToNull(value: FormDataEntryValue | null) {
  const text = String(value || "").trim();
  return text ? text : null;
}

const productSchema = z.object({
  name: z.string().trim().min(2, "Nom trop court").max(140),
  nameAr: z.string().trim().max(140).default(""),
  description: z.string().trim().max(8000).default(""),
  descriptionAr: z.string().trim().max(8000).default(""),
  category: z.string().trim().min(1, "Catégorie requise").max(80),
  price: z.coerce.number().int().min(0).max(10_000_000),
  stock: z.coerce.number().int().min(0).max(100_000),
  visible: z.coerce.boolean(),
  featured: z.coerce.boolean(),
});

function parseBoolean(value: FormDataEntryValue | null) {
  return value === "on" || value === "true" || value === "1";
}

export async function saveProduct(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const id = emptyToNull(formData.get("id"));

  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    nameAr: formData.get("nameAr") || "",
    description: formData.get("description") || "",
    descriptionAr: formData.get("descriptionAr") || "",
    category: formData.get("category"),
    price: formData.get("price"),
    stock: formData.get("stock"),
    visible: parseBoolean(formData.get("visible")),
    featured: parseBoolean(formData.get("featured")),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Champs invalides." };
  }

  const customSizes = String(formData.get("customSizes") || "")
    .split(/[,\s]+/)
    .map((size) => size.trim())
    .filter(Boolean);
  const sizes = Array.from(
    new Set([...formData.getAll("sizes").map(String), ...customSizes]),
  );
  const colors = Array.from(
    new Set(
      String(formData.get("colors") || "")
        .split(",")
        .map((color) => color.trim())
        .filter(Boolean),
    ),
  );

  const compareAt = formData.get("compareAtPrice");
  const compareAtPrice =
    compareAt && String(compareAt).trim() ? Math.max(0, Number(compareAt) || 0) : null;

  let images: string[];
  try {
    images = await collectImages(formData);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Impossible d'ajouter les images." };
  }

  if (images.length === 0) {
    return { error: "Ajoutez au moins une image." };
  }

  const slug =
    slugify(String(formData.get("slug") || "")) || slugify(parsed.data.name);
  if (!slug) return { error: "Le slug est invalide." };

  const payload = {
    name: parsed.data.name,
    nameAr: parsed.data.nameAr,
    slug,
    description: parsed.data.description,
    descriptionAr: parsed.data.descriptionAr,
    category: parsed.data.category,
    price: parsed.data.price,
    compareAtPrice,
    images: stringifyArray(images),
    sizes: stringifyArray(sizes),
    colors: stringifyArray(colors),
    stock: parsed.data.stock,
    visible: parsed.data.visible,
    featured: parsed.data.featured,
  };

  try {
    if (id) {
      await prisma.product.update({ where: { id }, data: payload });
    } else {
      await prisma.product.create({ data: payload });
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "Ce slug est déjà utilisé. Choisissez-en un autre." };
    }
    console.error("saveProduct", error);
    return { error: "Impossible d'enregistrer le produit." };
  }

  revalidatePath("/admin/produits");
  revalidatePath("/fr/boutique");
  revalidatePath("/ar/boutique");
  redirect(`/admin/produits?success=${id ? "modifie" : "cree"}`);
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  if (!id) return;
  await prisma.product.delete({ where: { id } });
  revalidatePath("/admin/produits");
  revalidatePath("/fr/boutique");
  revalidatePath("/ar/boutique");
  redirect("/admin/produits?success=supprime");
}

export async function toggleProduct(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) return;
  await prisma.product.update({
    where: { id },
    data: { visible: !product.visible },
  });
  revalidatePath("/admin/produits");
  revalidatePath("/fr/boutique");
  revalidatePath("/ar/boutique");
}

const collectionSchema = z.object({
  title: z.string().trim().min(2, "Titre trop court").max(140),
  titleAr: z.string().trim().max(140).default(""),
  description: z.string().trim().max(4000).default(""),
  descriptionAr: z.string().trim().max(4000).default(""),
  position: z.coerce.number().int().min(0).max(100),
});

export async function saveCollection(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const id = emptyToNull(formData.get("id"));
  const parsed = collectionSchema.safeParse({
    title: formData.get("title"),
    titleAr: formData.get("titleAr") || "",
    description: formData.get("description") || "",
    descriptionAr: formData.get("descriptionAr") || "",
    position: formData.get("position") || 0,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Champs invalides." };
  }

  let images: string[];
  try {
    images = await collectImages(formData);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Impossible d'ajouter les images." };
  }

  if (images.length === 0) return { error: "Ajoutez au moins une image à la collection." };

  const slug =
    slugify(String(formData.get("slug") || "")) || slugify(parsed.data.title);
  if (!slug) return { error: "Le slug est invalide." };

  const payload = {
    title: parsed.data.title,
    titleAr: parsed.data.titleAr,
    slug,
    description: parsed.data.description,
    descriptionAr: parsed.data.descriptionAr,
    images: stringifyArray(images),
    featuredProductId: emptyToNull(formData.get("featuredProductId")),
    visible: parseBoolean(formData.get("visible")),
    position: parsed.data.position,
  };

  try {
    if (id) {
      await prisma.collection.update({ where: { id }, data: payload });
    } else {
      await prisma.collection.create({ data: payload });
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "Ce slug est déjà utilisé." };
    }
    console.error("saveCollection", error);
    return { error: "Impossible d'enregistrer la collection." };
  }

  revalidatePath("/admin/collections");
  revalidatePath("/fr");
  revalidatePath("/ar");
  redirect(`/admin/collections?success=${id ? "modifiee" : "creee"}`);
}

export async function deleteCollection(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  if (!id) return;
  await prisma.collection.delete({ where: { id } });
  revalidatePath("/admin/collections");
  revalidatePath("/fr");
  revalidatePath("/ar");
  redirect("/admin/collections?success=supprimee");
}

const orderStatuses = ["new", "confirmed", "shipped", "delivered", "returned", "cancelled"];
const closedOrderStatuses = ["cancelled", "returned"];

export async function updateOrderStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "");
  if (!id || !orderStatuses.includes(status)) {
    redirect("/admin/commandes");
  }

  let failure: "missing" | "stock" | "conflict" | null = null;

  try {
    failure = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id },
        include: { items: true },
      });

      if (!order) return "missing";
      if (order.status === status) return null;

      const wasClosed = closedOrderStatuses.includes(order.status);
      const willClose = closedOrderStatuses.includes(status);

      if (wasClosed !== willClose) {
        for (const item of order.items) {
          if (!item.productId || item.quantity <= 0) continue;

          if (willClose) {
            await tx.product.updateMany({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity } },
            });
          } else {
            const updated = await tx.product.updateMany({
              where: { id: item.productId, stock: { gte: item.quantity } },
              data: { stock: { decrement: item.quantity } },
            });
            if (updated.count === 0) {
              throw new Error("STOCK_UNAVAILABLE");
            }
          }
        }
      }

      const updatedOrder = await tx.order.updateMany({
        where: { id, status: order.status },
        data: { status },
      });
      if (updatedOrder.count === 0) {
        throw new Error("STATUS_CHANGED");
      }

      return null;
    });
  } catch (error) {
    if (error instanceof Error && error.message === "STOCK_UNAVAILABLE") {
      failure = "stock";
    } else if (error instanceof Error && error.message === "STATUS_CHANGED") {
      failure = "conflict";
    } else {
      throw error;
    }
  }

  revalidatePath("/admin/commandes");
  revalidatePath(`/admin/commandes/${id}`);
  revalidatePath("/admin");

  if (failure === "missing") redirect("/admin/commandes");
  if (failure === "stock") redirect(`/admin/commandes/${id}?error=stock`);
  if (failure === "conflict") redirect(`/admin/commandes/${id}?error=conflict`);
  redirect(`/admin/commandes/${id}?saved=1`);
}

export async function saveDeliveryFees(formData: FormData) {
  await requireAdmin();
  const updates: { wilayaCode: number; homeFee: number; deskFee: number; active: boolean }[] = [];

  for (let code = 1; code <= 58; code += 1) {
    updates.push({
      wilayaCode: code,
      homeFee: Math.max(0, readNumber(formData.get(`home-${code}`))),
      deskFee: Math.max(0, readNumber(formData.get(`desk-${code}`))),
      active: parseBoolean(formData.get(`active-${code}`)),
    });
  }

  await prisma.$transaction(
    updates.map((fee) =>
      prisma.deliveryFee.upsert({
        where: { wilayaCode: fee.wilayaCode },
        update: { homeFee: fee.homeFee, deskFee: fee.deskFee, active: fee.active },
        create: { ...fee, wilayaName: getWilayaName(fee.wilayaCode) },
      }),
    ),
  );

  revalidatePath("/admin/livraison");
  revalidatePath("/fr/checkout");
  revalidatePath("/ar/checkout");
  redirect("/admin/livraison?success=1");
}

const settingsSchema = z.object({
  announcement: z.string().trim().min(1, "Annonce requise").max(300),
  announcementAr: z.string().trim().max(300).default(""),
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
  metaDescription: z.string().trim().max(400),
  defaultHomeFee: z.coerce.number().int().min(0).max(100000),
  defaultDeskFee: z.coerce.number().int().min(0).max(100000),
  dtfFee: z.coerce.number().int().min(0).max(100000),
});

export async function saveSettings(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = settingsSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Champs invalides." };
  }

  try {
    await prisma.setting.upsert({
      where: { id: 1 },
      update: {
        ...parsed.data,
        announcementEnabled: parseBoolean(formData.get("announcementEnabled")),
      },
      create: {
        id: 1,
        ...parsed.data,
        announcementEnabled: parseBoolean(formData.get("announcementEnabled")),
      },
    });
  } catch (error) {
    console.error("saveSettings", error);
    return { error: "Impossible d'enregistrer les paramètres." };
  }

  revalidatePath("/", "layout");
  redirect("/admin/parametres?success=1");
}

export async function deleteSubscriber(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  if (!id) return;
  await prisma.newsletterSubscriber.delete({ where: { id } });
  revalidatePath("/admin/newsletter");
}

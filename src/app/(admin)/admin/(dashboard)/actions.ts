"use server";

import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requirePermission } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import {
  adminCollectionSchema,
  adminIdSchema,
  adminProductSchema,
  adminSettingsSchema,
  orderStatusSchema,
} from "@/lib/validation";
import { prisma } from "@/lib/prisma";
import { getWilayaName, wilayas } from "@/lib/algeria";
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
    const blobToken = process.env.BLOB_READ_WRITE_TOKEN;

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

      // On Vercel, the filesystem is read-only/ephemeral: persist to Vercel Blob.
      if (blobToken) {
        try {
          const blob = await put(`uploads/${fileName}`, buffer, {
            access: "public",
            contentType: file.type,
            token: blobToken,
            addRandomSuffix: false,
          });
          images.push(blob.url);
        } catch {
          throw new Error(
            "L'upload vers Vercel Blob a échoué. Vérifiez BLOB_READ_WRITE_TOKEN ou utilisez une URL d'image externe.",
          );
        }
        continue;
      }

      if (process.env.VERCEL) {
        throw new Error(
          "Upload non configuré sur Vercel : créez un store Vercel Blob et ajoutez BLOB_READ_WRITE_TOKEN, ou collez une URL d'image externe.",
        );
      }

      const uploadDir = path.join(process.cwd(), "public", "uploads");
      try {
        await mkdir(uploadDir, { recursive: true });
        await writeFile(path.join(uploadDir, fileName), buffer);
      } catch {
        throw new Error("L'upload local a échoué. Vérifiez les permissions du dossier public/uploads.");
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

const closedOrderStatuses = ["cancelled", "returned"];

function parseBoolean(value: FormDataEntryValue | null) {
  return value === "on" || value === "true" || value === "1";
}

export async function saveProduct(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requirePermission("products:write");
  const id = emptyToNull(formData.get("id"));

  const parsed = adminProductSchema.safeParse({
    slug: slugify(String(formData.get("slug") || "")) || slugify(String(formData.get("name") || "")),
    name: formData.get("name"),
    nameAr: formData.get("nameAr") || "",
    description: formData.get("description") || "",
    descriptionAr: formData.get("descriptionAr") || "",
    category: formData.get("category"),
    price: formData.get("price"),
    compareAtPrice: emptyToNull(formData.get("compareAtPrice")),
    dtfEnabled: parseBoolean(formData.get("dtfEnabled")),
    dtfFee: emptyToNull(formData.get("dtfFee")),
    stock: formData.get("stock"),
    visible: parseBoolean(formData.get("visible")),
    featured: parseBoolean(formData.get("featured")),
    images: [],
    sizes: [],
    colors: [],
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

  let images: string[];
  try {
    images = await collectImages(formData);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Impossible d'ajouter les images." };
  }

  if (images.length === 0) {
    return { error: "Ajoutez au moins une image." };
  }

  const payload = {
    name: parsed.data.name,
    nameAr: parsed.data.nameAr,
    slug: parsed.data.slug,
    description: parsed.data.description,
    descriptionAr: parsed.data.descriptionAr,
    category: parsed.data.category,
    price: parsed.data.price,
    compareAtPrice: parsed.data.compareAtPrice,
    dtfEnabled: parsed.data.dtfEnabled,
    dtfFee: parsed.data.dtfEnabled ? parsed.data.dtfFee : null,
    images: stringifyArray(images),
    sizes: stringifyArray(sizes),
    colors: stringifyArray(colors),
    stock: parsed.data.stock,
    visible: parsed.data.visible,
    featured: parsed.data.featured,
  };

  let productId = id;
  try {
    if (id) {
      await prisma.product.update({ where: { id }, data: payload });
    } else {
      const created = await prisma.product.create({ data: payload });
      productId = created.id;
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "Ce slug est déjà utilisé. Choisissez-en un autre." };
    }
    console.error("saveProduct", error);
    return { error: "Impossible d'enregistrer le produit." };
  }

  await logAudit({
    actor: session,
    action: id ? "admin.product.update" : "admin.product.create",
    entityType: "product",
    entityId: productId || "",
    metadata: {
      slug: payload.slug,
      price: payload.price,
      stock: payload.stock,
      dtfEnabled: payload.dtfEnabled,
      dtfFee: payload.dtfFee,
    },
  });

  revalidatePath("/admin/produits");
  revalidatePath("/fr/boutique");
  revalidatePath("/ar/boutique");
  redirect(`/admin/produits?success=${id ? "modifie" : "cree"}`);
}

export async function deleteProduct(formData: FormData) {
  const session = await requirePermission("products:write");
  const parsed = adminIdSchema.safeParse(formData.get("id") || "");
  if (!parsed.success) return;
  await prisma.product.delete({ where: { id: parsed.data } });
  await logAudit({
    actor: session,
    action: "admin.product.delete",
    entityType: "product",
    entityId: parsed.data,
  });
  revalidatePath("/admin/produits");
  revalidatePath("/fr/boutique");
  revalidatePath("/ar/boutique");
  redirect("/admin/produits?success=supprime");
}

export async function toggleProduct(formData: FormData) {
  const session = await requirePermission("products:write");
  const parsed = adminIdSchema.safeParse(formData.get("id") || "");
  if (!parsed.success) return;
  const product = await prisma.product.findUnique({ where: { id: parsed.data } });
  if (!product) return;
  await prisma.product.update({
    where: { id: parsed.data },
    data: { visible: !product.visible },
  });
  await logAudit({
    actor: session,
    action: "admin.product.toggle",
    entityType: "product",
    entityId: parsed.data,
    metadata: { visible: !product.visible },
  });
  revalidatePath("/admin/produits");
  revalidatePath("/fr/boutique");
  revalidatePath("/ar/boutique");
}

export async function saveCollection(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requirePermission("collections:write");
  const id = emptyToNull(formData.get("id"));
  const parsed = adminCollectionSchema.safeParse({
    slug: slugify(String(formData.get("slug") || "")) || slugify(String(formData.get("title") || "")),
    title: formData.get("title"),
    titleAr: formData.get("titleAr") || "",
    description: formData.get("description") || "",
    descriptionAr: formData.get("descriptionAr") || "",
    images: [],
    featuredProductId: emptyToNull(formData.get("featuredProductId")),
    visible: parseBoolean(formData.get("visible")),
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

  const payload = {
    title: parsed.data.title,
    titleAr: parsed.data.titleAr,
    slug: parsed.data.slug,
    description: parsed.data.description,
    descriptionAr: parsed.data.descriptionAr,
    images: stringifyArray(images),
    featuredProductId: parsed.data.featuredProductId,
    visible: parsed.data.visible,
    position: parsed.data.position,
  };

  let collectionId = id;
  try {
    if (id) {
      await prisma.collection.update({ where: { id }, data: payload });
    } else {
      const created = await prisma.collection.create({ data: payload });
      collectionId = created.id;
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "Ce slug est déjà utilisé." };
    }
    console.error("saveCollection", error);
    return { error: "Impossible d'enregistrer la collection." };
  }

  await logAudit({
    actor: session,
    action: id ? "admin.collection.update" : "admin.collection.create",
    entityType: "collection",
    entityId: collectionId || "",
    metadata: { slug: payload.slug },
  });

  revalidatePath("/admin/collections");
  revalidatePath("/fr");
  revalidatePath("/ar");
  redirect(`/admin/collections?success=${id ? "modifiee" : "creee"}`);
}

export async function deleteCollection(formData: FormData) {
  const session = await requirePermission("collections:write");
  const parsed = adminIdSchema.safeParse(formData.get("id") || "");
  if (!parsed.success) return;
  await prisma.collection.delete({ where: { id: parsed.data } });
  await logAudit({
    actor: session,
    action: "admin.collection.delete",
    entityType: "collection",
    entityId: parsed.data,
  });
  revalidatePath("/admin/collections");
  revalidatePath("/fr");
  revalidatePath("/ar");
  redirect("/admin/collections?success=supprimee");
}

export async function updateOrderStatus(formData: FormData) {
  const session = await requirePermission("orders:write");
  const idParse = adminIdSchema.safeParse(formData.get("id") || "");
  const statusParse = orderStatusSchema.safeParse(formData.get("status"));
  if (!idParse.success || !statusParse.success) {
    redirect("/admin/commandes");
  }
  const id = idParse.data;
  const status = statusParse.data;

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

  await logAudit({
    actor: session,
    action: "admin.order.status",
    entityType: "order",
    entityId: id,
    metadata: { status },
  });

  revalidatePath("/admin/commandes");
  revalidatePath(`/admin/commandes/${id}`);
  revalidatePath("/admin");

  if (failure === "missing") redirect("/admin/commandes");
  if (failure === "stock") redirect(`/admin/commandes/${id}?error=stock`);
  if (failure === "conflict") redirect(`/admin/commandes/${id}?error=conflict`);
  redirect(`/admin/commandes/${id}?saved=1`);
}

export async function saveDeliveryFees(formData: FormData) {
  const session = await requirePermission("delivery:write");
  const updates: {
    wilayaCode: number;
    parentWilayaCode: number | null;
    homeFee: number;
    deskFee: number;
    active: boolean;
  }[] = [];

  for (const wilaya of wilayas) {
    const code = wilaya.code;
    updates.push({
      wilayaCode: code,
      parentWilayaCode: wilaya.parentWilayaCode,
      homeFee: Math.max(0, readNumber(formData.get(`home-${code}`))),
      deskFee: Math.max(0, readNumber(formData.get(`desk-${code}`))),
      active: parseBoolean(formData.get(`active-${code}`)),
    });
  }

  await prisma.$transaction(
    updates.map((fee) =>
      prisma.deliveryFee.upsert({
        where: { wilayaCode: fee.wilayaCode },
        update: {
          homeFee: fee.homeFee,
          deskFee: fee.deskFee,
          active: fee.active,
          parentWilayaCode: fee.parentWilayaCode,
        },
        create: { ...fee, wilayaName: getWilayaName(fee.wilayaCode) },
      }),
    ),
  );

  await logAudit({
    actor: session,
    action: "admin.delivery.update",
    entityType: "delivery",
    metadata: { wilayas: updates.length },
  });

  revalidatePath("/admin/livraison");
  revalidatePath("/fr/checkout");
  revalidatePath("/ar/checkout");
  redirect("/admin/livraison?success=1");
}

export async function saveSettings(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requirePermission("settings:write");
  const raw = Object.fromEntries(formData.entries());
  const parsed = adminSettingsSchema.safeParse(raw);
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

  await logAudit({
    actor: session,
    action: "admin.settings.update",
    entityType: "setting",
    entityId: "1",
    metadata: { dtfFee: parsed.data.dtfFee, announcementEnabled: parsed.data.announcementEnabled },
  });

  revalidatePath("/", "layout");
  redirect("/admin/parametres?success=1");
}

export async function deleteSubscriber(formData: FormData) {
  const session = await requirePermission("newsletter:write");
  const parsed = adminIdSchema.safeParse(formData.get("id") || "");
  if (!parsed.success) return;
  await prisma.newsletterSubscriber.delete({ where: { id: parsed.data } });
  await logAudit({
    actor: session,
    action: "admin.subscriber.delete",
    entityType: "newsletterSubscriber",
    entityId: parsed.data,
  });
  revalidatePath("/admin/newsletter");
}

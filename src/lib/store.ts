import type { Collection, Order, OrderItem, Product } from "@prisma/client";
import { prisma } from "./prisma";
import { getSettings, type StoreSettings } from "./settings";
import { parseJsonArray } from "./utils";
import { wilayas } from "./algeria";

export type StoreProduct = Product & {
  imagesList: string[];
  sizesList: string[];
  colorsList: string[];
};

export type StoreCollection = Collection & {
  imagesList: string[];
  featuredProduct: StoreProduct | null;
};

export type StoreOrder = Order & {
  items: OrderItem[];
};

export function serializeProduct(product: Product): StoreProduct {
  return {
    ...product,
    imagesList: parseJsonArray(product.images),
    sizesList: parseJsonArray(product.sizes),
    colorsList: parseJsonArray(product.colors),
  };
}

/** Effective DTF supplement for a product; per-product value overrides the global setting. */
export function productDtfFee(
  product: Pick<Product, "dtfFee">,
  settings: Pick<StoreSettings, "dtfFee">,
): number {
  return product.dtfFee ?? settings.dtfFee;
}

export async function getStoreProducts(options?: {
  category?: string;
  size?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  limit?: number;
}): Promise<StoreProduct[]> {
  try {
    const products = await prisma.product.findMany({
      where: {
        visible: true,
        ...(options?.category ? { category: options.category } : {}),
        ...(options?.minPrice !== undefined || options?.maxPrice !== undefined
          ? {
              price: {
                ...(options?.minPrice !== undefined ? { gte: options.minPrice } : {}),
                ...(options?.maxPrice !== undefined ? { lte: options.maxPrice } : {}),
              },
            }
          : {}),
      },
      orderBy:
        options?.sort === "price-asc"
          ? { price: "asc" }
          : options?.sort === "price-desc"
            ? { price: "desc" }
            : options?.sort === "name-asc"
              ? { name: "asc" }
              : { createdAt: "desc" },
      take: options?.limit,
    });

    const serialized = products.map(serializeProduct);
    return options?.size
      ? serialized.filter((product) => product.sizesList.includes(options.size!))
      : serialized;
  } catch {
    console.warn("Products unavailable");
    return [];
  }
}

export async function getProductBySlug(slug: string): Promise<StoreProduct | null> {
  try {
    const product = await prisma.product.findFirst({
      where: { slug, visible: true },
    });
    return product ? serializeProduct(product) : null;
  } catch {
    console.warn("Product unavailable");
    return null;
  }
}

export async function getRelatedProducts(product: StoreProduct, limit = 4) {
  try {
    const products = await prisma.product.findMany({
      where: {
        visible: true,
        id: { not: product.id },
        category: product.category,
      },
      take: limit,
      orderBy: { createdAt: "desc" },
    });
    return products.map(serializeProduct);
  } catch {
    return [];
  }
}

export async function getFeaturedCollection(): Promise<StoreCollection | null> {
  try {
    const collection = await prisma.collection.findFirst({
      where: { visible: true },
      orderBy: [{ position: "asc" }, { createdAt: "desc" }],
      include: { featuredProduct: true },
    });
    if (!collection) return null;
    return {
      ...collection,
      imagesList: parseJsonArray(collection.images),
      featuredProduct: collection.featuredProduct
        ? serializeProduct(collection.featuredProduct)
        : null,
    };
  } catch (error) {
    console.error("Unable to load collection", error);
    return null;
  }
}

export async function getCategories(): Promise<string[]> {
  try {
    const rows = await prisma.product.findMany({
      where: { visible: true },
      select: { category: true },
      distinct: ["category"],
      orderBy: { category: "asc" },
    });
    return rows.map((row) => row.category).filter(Boolean);
  } catch {
    return [];
  }
}

export async function getDeliveryFees(settings?: StoreSettings) {
  const storeSettings = settings ?? (await getSettings());
  let rows: { wilayaCode: number; wilayaName: string; homeFee: number; deskFee: number; active: boolean }[] =
    [];

  try {
    rows = await prisma.deliveryFee.findMany({ orderBy: { wilayaCode: "asc" } });
  } catch {
    console.warn("Delivery fees unavailable");
  }

  const map = new Map(rows.map((row) => [row.wilayaCode, row]));
  return wilayas.map((wilaya) => {
    const code = wilaya.code;
    const row = map.get(code);
    return {
      wilayaCode: code,
      homeFee: row?.homeFee ?? storeSettings.defaultHomeFee,
      deskFee: row?.deskFee ?? storeSettings.defaultDeskFee,
      active: row?.active ?? true,
    };
  });
}

export async function getOrderByNumber(orderNumber: string): Promise<StoreOrder | null> {
  try {
    return await prisma.order.findUnique({
      where: { orderNumber },
      include: { items: true },
    });
  } catch {
    console.warn("Order unavailable");
    return null;
  }
}

export async function getDashboardStats() {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  try {
    const [ordersToday, revenueAgg, totalOrders, newOrders, subscribers, products] =
      await Promise.all([
        prisma.order.count({ where: { createdAt: { gte: startOfDay } } }),
        prisma.order.aggregate({
          where: { status: { notIn: ["cancelled", "returned"] } },
          _sum: { total: true },
        }),
        prisma.order.count(),
        prisma.order.count({ where: { status: "new" } }),
        prisma.newsletterSubscriber.count(),
        prisma.product.count(),
      ]);

    const topItems = await prisma.orderItem.groupBy({
      by: ["name"],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    });

    return {
      ordersToday,
      revenue: revenueAgg._sum.total ?? 0,
      totalOrders,
      newOrders,
      subscribers,
      products,
      topItems: topItems.map((item) => ({
        name: item.name,
        quantity: item._sum.quantity ?? 0,
      })),
    };
  } catch (error) {
    console.error("Unable to load dashboard stats", error);
    return {
      ordersToday: 0,
      revenue: 0,
      totalOrders: 0,
      newOrders: 0,
      subscribers: 0,
      products: 0,
      topItems: [] as { name: string; quantity: number }[],
    };
  }
}

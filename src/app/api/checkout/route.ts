import { NextResponse } from "next/server";
import { checkoutSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { getSettings } from "@/lib/settings";
import { prisma } from "@/lib/prisma";
import {
  communeName,
  isValidCommune,
  wilayas,
} from "@/lib/algeria";
import { generateOrderNumber, parseJsonArray } from "@/lib/utils";
import { productDtfFee } from "@/lib/store";
import { notifyOwner } from "@/lib/notifications";
import { verifyTurnstile } from "@/lib/turnstile";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const ip = getClientIp(request);

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(payload);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message || "Informations invalides." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const data = parsed.data;
  if (!(await verifyTurnstile(data.turnstileToken, request))) {
    return NextResponse.json(
      { error: "Vérification de sécurité échouée. Réessayez." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }
  const limit = await checkRateLimit(
    `checkout:${ip}:${data.phone}`,
    5,
    10 * 60 * 1000,
  );
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Trop de tentatives. Vérifiez votre commande ou contactez-nous sur WhatsApp." },
      {
        status: 429,
        headers: {
          "Retry-After": String(limit.retryAfter),
          "Cache-Control": "no-store",
        },
      },
    );
  }

  const wilaya = wilayas.find((item) => item.code === data.wilayaCode);
  if (!wilaya || !isValidCommune(data.wilayaCode, data.commune)) {
    return NextResponse.json(
      { error: "La wilaya ou la commune sélectionnée est invalide." },
      { status: 400 },
    );
  }

  const productIds = Array.from(new Set(data.items.map((item) => item.productId)));
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, visible: true },
  });
  const productMap = new Map(products.map((product) => [product.id, product]));

  const requestedQuantities = new Map<string, number>();
  for (const item of data.items) {
    const product = productMap.get(item.productId);
    if (!product) {
      return NextResponse.json(
        { error: "Une pièce de votre panier n'est plus disponible. Actualisez la page." },
        { status: 409 },
      );
    }

    const sizes = parseJsonArray(product.sizes);
    const colors = parseJsonArray(product.colors);
    if (sizes.length > 0 && !sizes.includes(item.size)) {
      return NextResponse.json(
        { error: `La taille sélectionnée pour « ${product.name} » n'est plus disponible.` },
        { status: 409 },
      );
    }
    if (colors.length > 0 && !colors.includes(item.color)) {
      return NextResponse.json(
        { error: `La couleur sélectionnée pour « ${product.name} » n'est plus disponible.` },
        { status: 409 },
      );
    }
    if (item.dtf && !product.dtfEnabled) {
      return NextResponse.json(
        { error: `La finition DTF n'est pas disponible pour « ${product.name} ».` },
        { status: 400 },
      );
    }

    requestedQuantities.set(
      product.id,
      (requestedQuantities.get(product.id) ?? 0) + item.quantity,
    );
  }

  for (const [productId, quantity] of requestedQuantities) {
    const product = productMap.get(productId)!;
    if (product.stock < quantity) {
      return NextResponse.json(
        { error: `Stock insuffisant pour « ${product.name} ».` },
        { status: 409 },
      );
    }
  }

  const settings = await getSettings();
  const fee = await prisma.deliveryFee.findUnique({
    where: { wilayaCode: data.wilayaCode },
  });

  if (fee && !fee.active) {
    return NextResponse.json(
      { error: "La livraison n'est pas disponible pour cette wilaya." },
      { status: 400 },
    );
  }

  const itemsCount = data.items.reduce((sum, item) => sum + item.quantity, 0);
  const lineUnitPrice = (item: (typeof data.items)[number]) => {
    const product = productMap.get(item.productId)!;
    return product.price + (item.dtf ? productDtfFee(product, settings) : 0);
  };
  const subtotal = data.items.reduce(
    (sum, item) => sum + lineUnitPrice(item) * item.quantity,
    0,
  );

  const baseDeliveryFee =
    data.deliveryType === "home"
      ? (fee?.homeFee ?? settings.defaultHomeFee)
      : (fee?.deskFee ?? settings.defaultDeskFee);
  const deliveryFee = itemsCount >= settings.freeShippingThreshold ? 0 : baseDeliveryFee;
  const total = subtotal + deliveryFee;
  const orderNumber = generateOrderNumber();
  const commune = communeName(data.wilayaCode, data.commune, "fr");

  try {
    const order = await prisma.$transaction(async (tx) => {
      for (const [productId, quantity] of requestedQuantities) {
        const updated = await tx.product.updateMany({
          where: { id: productId, stock: { gte: quantity } },
          data: { stock: { decrement: quantity } },
        });
        if (updated.count === 0) {
          throw new Error("STOCK_CHANGED");
        }
      }

      return tx.order.create({
        data: {
          orderNumber,
          fullName: data.fullName,
          phone: data.phone,
          email: data.email || "",
          wilayaCode: data.wilayaCode,
          parentWilayaCode: wilaya.parentWilayaCode,
          wilayaName: wilaya.name,
          commune,
          address: data.address,
          deliveryType: data.deliveryType,
          notes: data.notes || "",
          subtotal,
          deliveryFee,
          total,
          itemsCount,
          status: "new",
          items: {
            create: data.items.map((item) => {
              const product = productMap.get(item.productId)!;
              return {
                productId: product.id,
                name: product.name,
                slug: product.slug,
                image: parseJsonArray(product.images)[0] || "",
                price: lineUnitPrice(item),
                quantity: item.quantity,
                size: item.size,
                color: item.color,
                dtf: item.dtf,
                dtfFee: item.dtf ? productDtfFee(product, settings) : 0,
              };
            }),
          },
        },
        include: { items: true },
      });
    });

    await notifyOwner(settings, {
      orderNumber: order.orderNumber,
      fullName: order.fullName,
      phone: order.phone,
      wilayaName: order.wilayaName,
      commune: order.commune,
      address: order.address,
      deliveryType: order.deliveryType,
      notes: order.notes,
      subtotal: order.subtotal,
      deliveryFee: order.deliveryFee,
      total: order.total,
      items: order.items.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        dtf: item.dtf,
        price: item.price,
      })),
    });

    return NextResponse.json(
      { ok: true, orderNumber: order.orderNumber },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof Error && error.message === "STOCK_CHANGED") {
      return NextResponse.json(
        { error: "Le stock a changé pendant votre commande. Vérifiez votre panier." },
        { status: 409 },
      );
    }
    console.error("Checkout error", error);
    return NextResponse.json(
      { error: "La commande n'a pas pu être enregistrée. Réessayez." },
      { status: 500 },
    );
  }
}

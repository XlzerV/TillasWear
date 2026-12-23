import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";

const trackSchema = z.object({
  orderNumber: z.string().trim().min(6).max(40),
  phone: z
    .string()
    .trim()
    .max(30)
    .transform((value) => value.replace(/[\s.-]/g, ""))
    .refine((value) => value.length >= 8 && value.length <= 20),
});

function normalizePhone(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits.startsWith("213") ? `0${digits.slice(3)}` : digits;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`track:${ip}`, 10, 10 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Trop de tentatives. Réessayez plus tard." },
      { status: 429, headers: { "Cache-Control": "no-store" } },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = trackSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Numéro de commande ou téléphone invalide." },
      { status: 400 },
    );
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber: parsed.data.orderNumber },
    select: { phone: true },
  });

  const valid =
    order &&
    normalizePhone(order.phone) === normalizePhone(parsed.data.phone) &&
    normalizePhone(order.phone).length === 10;

  if (!valid) {
    return NextResponse.json(
      { error: "Aucune commande ne correspond à ces informations." },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    { ok: true },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}

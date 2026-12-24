import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { newsletterSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";
import { verifyTurnstile } from "@/lib/turnstile";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = await checkRateLimit(`newsletter:${ip}`, 5, 10 * 60 * 1000);

  if (!limit.ok) {
    return NextResponse.json(
      { error: "Trop de tentatives. Réessayez plus tard." },
      {
        status: 429,
        headers: {
          "Retry-After": String(limit.retryAfter),
          "Cache-Control": "no-store",
        },
      },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = newsletterSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Adresse email invalide." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }
  if (!(await verifyTurnstile(parsed.data.turnstileToken, request))) {
    return NextResponse.json(
      { error: "Vérification de sécurité échouée." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    await prisma.newsletterSubscriber.create({
      data: {
        email: parsed.data.email,
        locale: parsed.data.locale,
      },
    });
    return NextResponse.json(
      { ok: true },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { error: "Cette adresse est déjà inscrite." },
        { status: 409, headers: { "Cache-Control": "no-store" } },
      );
    }
    console.error("Newsletter subscribe error", error);
    return NextResponse.json(
      { error: "Une erreur est survenue." },
      { status: 500 },
    );
  }
}

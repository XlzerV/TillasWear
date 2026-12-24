import "server-only";

import { prisma } from "./prisma";

/**
 * Database-backed fixed-window rate limiter (Prisma-only).
 * Shared across every Vercel/serverless instance.
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): Promise<{ ok: boolean; remaining: number; retryAfter: number }> {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + windowMs);

  try {
    // Single atomic statement: create the window or increment/reset it in place.
    await prisma.$executeRaw`
      INSERT INTO "rate_limits" ("key", "count", "windowStart", "expiresAt")
      VALUES (${key}, 1, ${now}, ${expiresAt})
      ON CONFLICT ("key") DO UPDATE
      SET "count" = CASE WHEN "rate_limits"."expiresAt" <= ${now} THEN 1 ELSE "rate_limits"."count" + 1 END,
          "windowStart" = CASE WHEN "rate_limits"."expiresAt" <= ${now} THEN ${now} ELSE "rate_limits"."windowStart" END,
          "expiresAt" = CASE WHEN "rate_limits"."expiresAt" <= ${now} THEN ${expiresAt} ELSE "rate_limits"."expiresAt" END
    `;

    const row = await prisma.rateLimit.findUnique({ where: { key } });
    if (!row || row.expiresAt <= now) {
      return { ok: true, remaining: limit - 1, retryAfter: 0 };
    }
    if (row.count > limit) {
      return {
        ok: false,
        remaining: 0,
        retryAfter: Math.ceil((row.expiresAt.getTime() - now.getTime()) / 1000),
      };
    }
    return { ok: true, remaining: Math.max(0, limit - row.count), retryAfter: 0 };
  } catch {
    // Availability over strictness when the database is temporarily unreachable.
    console.warn("Rate limit store unavailable");
    return { ok: true, remaining: limit, retryAfter: 0 };
  }
}

export function getClientIp(request: Request): string {
  // Vercel/Cloudflare set these trusted headers; x-forwarded-for may contain
  // client-supplied prefixes, so prefer the trusted value or the last hop.
  return (
    request.headers.get("x-real-ip") ||
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ||
    "unknown"
  ).slice(0, 64);
}

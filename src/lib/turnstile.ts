import "server-only";

import { z } from "zod";
import { getClientIp } from "./rate-limit";

const verifyResponseSchema = z.object({ success: z.boolean() });

export function isTurnstileEnabled(): boolean {
  return Boolean(process.env.TURNSTILE_SECRET_KEY);
}

/** Verify a Cloudflare Turnstile token when configured; no-op until keys are set. */
export async function verifyTurnstile(
  token: unknown,
  request?: Request,
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (typeof token !== "string" || !token.trim()) return false;

  try {
    const body = new URLSearchParams({ secret, response: token.trim() });
    if (request) {
      const ip = getClientIp(request);
      if (ip !== "unknown") body.set("remoteip", ip);
    }
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
        cache: "no-store",
      },
    );
    const parsed = verifyResponseSchema.safeParse(await response.json().catch(() => null));
    return response.ok && parsed.success && parsed.data.success;
  } catch {
    return false;
  }
}

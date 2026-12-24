import "server-only";
import { headers } from "next/headers";

/** Per-request CSP nonce injected by src/middleware.ts. */
export async function getCspNonce(): Promise<string | undefined> {
  return (await headers()).get("x-nonce") ?? undefined;
}

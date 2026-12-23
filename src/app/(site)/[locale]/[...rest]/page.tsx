import type { Metadata } from "next";
import { NotFoundContent } from "@/components/site/not-found-content";

export function generateMetadata(): Metadata {
  return {
    title: "404",
    robots: { index: false, follow: false },
  };
}

/**
 * Catch-all for unknown localized routes: render the branded 404 directly so
 * the loading boundary always resolves to real, localized content.
 */
export default function CatchAllPage() {
  return <NotFoundContent />;
}

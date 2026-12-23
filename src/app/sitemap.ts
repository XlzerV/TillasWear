import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

const locales = ["fr", "en", "ar"] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const now = new Date();

  let products: { slug: string; updatedAt: Date }[] = [];
  try {
    products = await prisma.product.findMany({
      where: { visible: true },
      select: { slug: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
    });
  } catch {
    products = [];
  }

  const staticPaths = [
    { path: "", priority: 1, changeFrequency: "weekly" as const },
    { path: "/boutique", priority: 0.9, changeFrequency: "daily" as const },
    { path: "/a-propos", priority: 0.5, changeFrequency: "monthly" as const },
    { path: "/kabylie", priority: 0.5, changeFrequency: "monthly" as const },
  ];

  const languagesFor = (path: string) =>
    Object.fromEntries(locales.map((locale) => [locale, `${baseUrl}/${locale}${path}`]));

  const entries: MetadataRoute.Sitemap = [];

  for (const { path, priority, changeFrequency } of staticPaths) {
    for (const locale of locales) {
      entries.push({
        url: `${baseUrl}/${locale}${path}`,
        lastModified: now,
        changeFrequency,
        priority,
        alternates: { languages: languagesFor(path) },
      });
    }
  }

  for (const product of products) {
    const path = `/produit/${product.slug}`;
    for (const locale of locales) {
      entries.push({
        url: `${baseUrl}/${locale}${path}`,
        lastModified: product.updatedAt,
        changeFrequency: "weekly",
        priority: 0.7,
        alternates: { languages: languagesFor(path) },
      });
    }
  }

  return entries;
}

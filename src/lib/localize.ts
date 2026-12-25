import type { StoreCollection, StoreProduct } from "./store";

export function productName(product: Pick<StoreProduct, "name" | "nameAr">, locale: string) {
  return locale === "ar" && product.nameAr ? product.nameAr : product.name;
}

export function productDescription(
  product: Pick<StoreProduct, "description" | "descriptionAr">,
  locale: string,
) {
  return locale === "ar" && product.descriptionAr
    ? product.descriptionAr
    : product.description;
}

export function collectionTitle(
  collection: Pick<StoreCollection, "title" | "titleAr">,
  locale: string,
) {
  return locale === "ar" && collection.titleAr ? collection.titleAr : collection.title;
}

export function collectionDescription(
  collection: Pick<StoreCollection, "description" | "descriptionAr">,
  locale: string,
) {
  return locale === "ar" && collection.descriptionAr
    ? collection.descriptionAr
    : collection.description;
}

export const CATEGORY_LABELS_AR: Record<string, string> = {
  "T-shirts": "تي شيرتات",
  Tshirts: "تي شيرتات",
  Hoodies: "هوديز",
  "Hoodies zippés": "هوديز بسحاب",
  "Zipper Hoodies": "هوديز بسحاب",
  Sweats: "سويت شيرت",
  Pantalons: "بناطيل",
  Shorts: "شورت",
  Vestes: "سترات",
  Accessoires: "إكسسوارات",
  Casquettes: "قبعات",
  Bonnets: "قبعات صوف",
};

export function categoryLabel(category: string, locale: string) {
  return locale === "ar" ? (CATEGORY_LABELS_AR[category] ?? category) : category;
}

export const STANDARD_CATEGORIES = [
  "T-shirts",
  "Hoodies",
  "Hoodies zippés",
  "Sweats",
  "Pantalons",
  "Shorts",
  "Vestes",
  "Accessoires",
  "Casquettes",
];

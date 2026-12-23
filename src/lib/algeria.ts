import algeriaData from "./data/algeria.json";

export type Commune = {
  code: string;
  name: string;
  nameAr: string;
};

export type Wilaya = {
  code: number;
  name: string;
  nameAr: string;
  communes: Commune[];
};

export const wilayas = algeriaData as Wilaya[];

const byCode = new Map(wilayas.map((w) => [w.code, w]));

export function getWilaya(code: number | string | null | undefined): Wilaya | undefined {
  const parsed = typeof code === "string" ? Number(code) : code;
  if (!parsed || Number.isNaN(parsed)) return undefined;
  return byCode.get(parsed);
}

export function getWilayaName(code: number | string, locale = "fr") {
  const wilaya = getWilaya(code);
  if (!wilaya) return "";
  return locale === "ar" ? wilaya.nameAr : wilaya.name;
}

export function getCommunes(code: number | string | null | undefined) {
  return getWilaya(code)?.communes ?? [];
}

export function isValidCommune(wilayaCode: number, communeCode: string) {
  return getCommunes(wilayaCode).some((commune) => commune.code === communeCode);
}

export function communeName(wilayaCode: number, communeCode: string, locale = "fr") {
  const commune = getCommunes(wilayaCode).find((c) => c.code === communeCode);
  if (!commune) return "";
  return locale === "ar" ? commune.nameAr : commune.name;
}

export const ALGERIA_PHONE_REGEX = /^0(5|6|7)\d{8}$/;

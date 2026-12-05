import Image from "next/image";
import Link from "next/link";
import { Edit3, Eye, EyeOff, Plus, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatPrice, parseJsonArray } from "@/lib/utils";
import { AdminPageHeader, AdminEmpty } from "@/components/admin/ui";
import { toggleProduct } from "../actions";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ q?: string; success?: string }>;
};

export default async function AdminProductsPage({ searchParams }: Props) {
  const { q, success } = await searchParams;
  const products = await prisma.product.findMany({
    where: q ? { name: { contains: q } } : undefined,
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <AdminPageHeader
        eyebrow="Catalogue"
        title="Produits"
        description="Ajoutez, modifiez et gérez la visibilité de vos pièces."
        action={{ href: "/admin/produits/nouveau", label: "Nouveau produit" }}
      />

      {success && (
        <div className="mb-5 border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          {success === "cree"
            ? "Produit créé avec succès."
            : success === "modifie"
              ? "Produit mis à jour."
              : "Produit supprimé."}
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <form className="flex w-full max-w-sm items-center border border-line bg-white">
          <Search className="ms-3 size-4 text-muted" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Rechercher un produit…"
            className="w-full bg-transparent px-3 py-2.5 text-xs outline-none"
          />
          <button type="submit" className="px-3 text-[10px] uppercase tracking-[0.1em] text-muted">
            OK
          </button>
        </form>
        <p className="text-[10px] uppercase tracking-[0.12em] text-muted">
          {products.length} produit(s)
        </p>
      </div>

      {products.length === 0 ? (
        <AdminEmpty
          title={q ? "Aucun résultat" : "Aucun produit pour le moment"}
          description={
            q
              ? "Essayez un autre terme de recherche."
              : "La boutique est vide. Ajoutez votre première pièce pour commencer à vendre."
          }
          action={
            q
              ? undefined
              : { href: "/admin/produits/nouveau", label: "Ajouter le premier produit" }
          }
        />
      ) : (
        <div className="admin-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-[11px]">
              <thead className="border-b border-line bg-cream-deep/30 text-[9px] uppercase tracking-[0.1em] text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Produit</th>
                  <th className="px-4 py-3 font-medium">Catégorie</th>
                  <th className="px-4 py-3 font-medium">Prix</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="px-4 py-3 font-medium">Visibilité</th>
                  <th className="px-4 py-3 text-end font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {products.map((product) => {
                  const image = parseJsonArray(product.images)[0];
                  return (
                    <tr key={product.id} className="hover:bg-cream-deep/15">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative size-12 shrink-0 overflow-hidden bg-cream-deep">
                            {image ? (
                              <Image
                                src={image}
                                alt=""
                                fill
                                sizes="48px"
                                className="object-cover"
                              />
                            ) : (
                              <span className="grid h-full place-items-center font-display text-[8px] text-muted">
                                TW
                              </span>
                            )}
                          </div>
                          <div>
                            <p className="font-medium">{product.name}</p>
                            <p className="mt-0.5 text-[9px] text-muted">/{product.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted">{product.category}</td>
                      <td className="px-4 py-3 font-medium">
                        {formatPrice(product.price)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            product.stock === 0
                              ? "font-medium text-red-600"
                              : product.stock <= 3
                                ? "font-medium text-amber-700"
                                : ""
                          }
                        >
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <form action={toggleProduct}>
                          <input type="hidden" name="id" value={product.id} />
                          <button
                            type="submit"
                            className={`inline-flex items-center gap-1 border px-2 py-1 text-[9px] uppercase tracking-[0.06em] transition-colors ${
                              product.visible
                                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                                : "border-line bg-cream text-muted"
                            }`}
                          >
                            {product.visible ? (
                              <Eye className="size-2.5" />
                            ) : (
                              <EyeOff className="size-2.5" />
                            )}
                            {product.visible ? "Visible" : "Masqué"}
                          </button>
                        </form>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1.5">
                          <Link
                            href={`/admin/produits/${product.id}`}
                            className="inline-flex items-center gap-1 border border-line px-2 py-1.5 text-[9px] uppercase tracking-[0.06em] hover:border-ink"
                          >
                            <Edit3 className="size-2.5" />
                            Modifier
                          </Link>
                          <Link
                            href={`/fr/produit/${product.slug}`}
                            target="_blank"
                            className="inline-flex items-center border border-line px-2 py-1.5 text-[9px] uppercase tracking-[0.06em] hover:border-ink"
                          >
                            Voir
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {products.length > 0 && (
        <div className="mt-5 flex justify-end">
          <Link href="/admin/produits/nouveau" className="btn btn-outline !min-h-10 !py-2.5">
            <Plus className="size-3.5" />
            Ajouter un produit
          </Link>
        </div>
      )}
    </div>
  );
}

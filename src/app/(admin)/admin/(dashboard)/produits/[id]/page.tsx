import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/store";
import { getSettings } from "@/lib/settings";
import { ProductForm } from "@/components/admin/product-form";
import { DeleteForm } from "@/components/admin/delete-form";
import { AdminPageHeader } from "@/components/admin/ui";
import { deleteProduct } from "../../actions";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditProductPage({ params }: Props) {
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) notFound();

  const serialized = serializeProduct(product);
  const settings = await getSettings();

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/produits"
          className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-3" />
          Retour aux produits
        </Link>
        <Link
          href={`/fr/produit/${serialized.slug}`}
          target="_blank"
          className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
        >
          Voir en boutique
          <ExternalLink className="size-3" />
        </Link>
      </div>

      <AdminPageHeader
        eyebrow="Catalogue"
        title={serialized.name}
        description={`Dernière mise à jour : ${serialized.updatedAt.toLocaleDateString("fr-FR")}`}
      />

      <ProductForm
        globalDtfFee={settings.dtfFee}
        product={{
          id: serialized.id,
          name: serialized.name,
          nameAr: serialized.nameAr,
          slug: serialized.slug,
          description: serialized.description,
          descriptionAr: serialized.descriptionAr,
          category: serialized.category,
          price: serialized.price,
          compareAtPrice: serialized.compareAtPrice,
          dtfEnabled: serialized.dtfEnabled,
          dtfFee: serialized.dtfFee,
          stock: serialized.stock,
          visible: serialized.visible,
          featured: serialized.featured,
          imagesList: serialized.imagesList,
          sizesList: serialized.sizesList,
          colorsList: serialized.colorsList,
        }}
      />

      <section className="mt-8 border border-red-200 bg-white p-5">
        <h2 className="font-display text-sm uppercase tracking-tight text-red-700">
          Zone sensible
        </h2>
        <p className="mt-1 max-w-xl text-[11px] text-muted">
          La suppression est définitive. Les commandes passées conserveront le nom
          et le prix du produit.
        </p>
        <div className="mt-4">
          <DeleteForm
            action={deleteProduct}
            id={serialized.id}
            label="Supprimer ce produit"
            confirmMessage={`Supprimer définitivement « ${serialized.name} » ?`}
          />
        </div>
      </section>
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { parseJsonArray } from "@/lib/utils";
import { CollectionForm } from "@/components/admin/collection-form";
import { DeleteForm } from "@/components/admin/delete-form";
import { AdminPageHeader } from "@/components/admin/ui";
import { deleteCollection } from "../../actions";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditCollectionPage({ params }: Props) {
  const { id } = await params;
  const [collection, products] = await Promise.all([
    prisma.collection.findUnique({ where: { id } }),
    prisma.product.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!collection) notFound();

  return (
    <div>
      <Link
        href="/admin/collections"
        className="mb-4 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-3" />
        Retour aux collections
      </Link>

      <AdminPageHeader
        eyebrow="Contenu"
        title={collection.title}
        description={`Dernière mise à jour : ${collection.updatedAt.toLocaleDateString("fr-FR")}`}
      />

      <CollectionForm
        collection={{
          id: collection.id,
          title: collection.title,
          titleAr: collection.titleAr,
          slug: collection.slug,
          description: collection.description,
          descriptionAr: collection.descriptionAr,
          position: collection.position,
          visible: collection.visible,
          featuredProductId: collection.featuredProductId,
          imagesList: parseJsonArray(collection.images),
        }}
        products={products}
      />

      <section className="mt-8 border border-red-200 bg-white p-5">
        <h2 className="font-display text-sm uppercase tracking-tight text-red-700">
          Zone sensible
        </h2>
        <p className="mt-1 max-w-xl text-[11px] text-muted">
          Supprimer une collection ne supprime pas les produits associés.
        </p>
        <div className="mt-4">
          <DeleteForm
            action={deleteCollection}
            id={collection.id}
            label="Supprimer cette collection"
            confirmMessage={`Supprimer définitivement la collection « ${collection.title} » ?`}
          />
        </div>
      </section>
    </div>
  );
}
